/**
 * Self-check: talks to the server the way Claude does, over Streamable HTTP (default) or stdio.
 *   npm run build && npm run start:http   (in one terminal)
 *   npm run smoke                         (in another)  or  SMOKE_URL=https://…/mcp npm run smoke
 *   SMOKE_STDIO=1 npm run smoke           (starts dist/node.js over stdio itself)
 */
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/client";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { StdioClientTransport, getDefaultEnvironment } from "@modelcontextprotocol/client/stdio";

const fx = (f: string) => readFileSync(new URL(`../test/fixtures/${f}`, import.meta.url), "utf8");
const client = new Client({ name: "applyo-smoke", version: "1.0.0" });
const url = process.env.SMOKE_URL ?? "http://127.0.0.1:8787/mcp";
await client.connect(
  process.env.SMOKE_STDIO
    ? new StdioClientTransport({ command: "node", args: ["dist/node.js"], env: getDefaultEnvironment() })
    : new StreamableHTTPClientTransport(new URL(url))
);
console.error(`connected to ${process.env.SMOKE_STDIO ? "stdio" : url}`);

const { tools } = await client.listTools();
assert.deepEqual(tools.map(t => t.name).sort(), [
  "applyo_build_word_file", "applyo_check_resume", "applyo_get_playbook", "applyo_job_search_links", "applyo_keyword_fit", "applyo_scan_job_post"
]);
for (const t of tools) assert.equal(t.annotations?.readOnlyHint, true, `${t.name} should be read-only`);

const text = (r: { content?: unknown }) => ((r.content as { type: string; text?: string }[]) ?? []).filter(c => c.type === "text").map(c => c.text).join("\n");

const scan = await client.callTool({ name: "applyo_scan_job_post", arguments: { job_text: fx("tricky-job.txt") } });
assert.ok(!scan.isError, text(scan));
assert.match(text(scan), /text aimed at AI/);

const fit = await client.callTool({ name: "applyo_keyword_fit", arguments: { resume_text: fx("sample-resume.txt"), job_text: fx("sample-job.txt"), response_format: "json" } });
assert.ok(!fit.isError, text(fit));
const sc = fit.structuredContent as { keyword_score: number; rows: unknown[] };
assert.ok(sc.keyword_score > 0 && sc.rows.length > 5);
console.error(`keyword fit on the sample: ${sc.keyword_score}/10`);

const ats = await client.callTool({ name: "applyo_check_resume", arguments: { resume_text: fx("sample-resume.txt") } });
assert.match(text(ats), /ATS readiness: \d/);

const doc = await client.callTool({
  name: "applyo_build_word_file",
  arguments: { kind: "resume", resume: { name: "Meera Joseph", contact: ["Kochi", "meera.joseph@example.com"], headline: "Customer Support Team Lead", summary: ["Customer support lead with 8 years in e-commerce support operations."], skills: ["Zendesk", "SLA management"], experience: [{ title: "Team Lead – Customer Support", employer: "Harbourline Retail Services", location: "Kochi", start: "Apr 2021", end: "Present", bullets: ["Lead 14 agents handling about 2,500 email and chat contacts a week."] }], education: [{ degree: "B.Com", school: "Mahatma Gandhi University", year: "2016" }] } }
});
assert.ok(!doc.isError, text(doc));
const res = (doc.content as { type: string; resource?: { blob?: string; mimeType?: string } }[]).find(c => c.type === "resource");
assert.ok(res?.resource?.blob, "the .docx should come back as an embedded file");
writeFileSync("test/out-smoke.docx", Buffer.from(res.resource.blob, "base64"));

const links = await client.callTool({ name: "applyo_job_search_links", arguments: { roles: ["Operations Manager"], places: ["Chennai"] } });
assert.match(text(links), /linkedin\.com\/jobs\/search/);

const pb = await client.callTool({ name: "applyo_get_playbook", arguments: { task: "cover-letter" } });
assert.match(text(pb), /220 to 300 words/);

const bad = await client.callTool({ name: "applyo_keyword_fit", arguments: { resume_text: "short", job_text: fx("sample-job.txt") } });
assert.equal(bad.isError, true, "a too-short résumé should be refused with a readable error");

const { prompts } = await client.listPrompts();
assert.equal(prompts.length, 5);
const p = await client.getPrompt({ name: "applyo_job_match", arguments: { job: "Ops manager job" } });
assert.match(JSON.stringify(p.messages), /Truth rules/);

const { resources } = await client.listResources();
assert.ok(resources.some(r => r.uri === "applyo://privacy"));
const priv = await client.readResource({ uri: "applyo://privacy" });
assert.match(JSON.stringify(priv.contents), /Nothing is stored/);

await client.close();
console.error("Smoke test passed");
