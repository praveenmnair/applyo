/**
 * The web-standard HTTP face shared by the Cloudflare Worker and the local Node server.
 *   GET  /         a short page explaining the connector and its address
 *   GET  /privacy  the privacy note
 *   POST /mcp      the MCP endpoint (Streamable HTTP, stateless)
 *   GET  /read-job the Applyo web app's job-link reader (job link only; see readjob.ts)
 * Privacy: request bodies are never logged, and SDK diagnostics are switched off.
 */
import { createMcpHandler, originValidationResponse } from "@modelcontextprotocol/server";
import { createServer, VERSION } from "./server.js";
import { PRIVACY_MD } from "./privacy.js";
import { handleReadJob } from "./readjob.js";

/** Browser origins allowed to call /mcp. Server-to-server clients such as Claude send no Origin and always pass. */
const ALLOWED_ORIGINS = ["claude.ai", "claude.com", "www.claude.ai", "localhost", "127.0.0.1", "[::1]"];
const MAX_BODY = 512 * 1024;

const handler = createMcpHandler(createServer, {
  responseMode: "json",
  maxRequestBodySize: MAX_BODY,
  logger: {}, // discard SDK diagnostics: they could echo request content
  onerror: () => {} // never log errors either; they can carry the user's text
});

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "no-store"
};

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin");
  if (!origin || originValidationResponse(req, ALLOWED_ORIGINS)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
    "Access-Control-Expose-Headers": "Mcp-Protocol-Version, Mcp-Session-Id",
    Vary: "Origin"
  };
}

function withHeaders(res: Response, extra: Record<string, string>): Response {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries({ ...SECURITY_HEADERS, ...extra })) out.headers.set(k, v);
  return out;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function page(title: string, bodyHtml: string): Response {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>body{font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:680px;margin:0 auto;padding:24px 18px;color:#1d1d1f;background:#fff}h1{font-size:26px;margin:.2em 0}h2{font-size:19px;margin-top:1.6em}code{background:#f2f2f5;padding:2px 6px;border-radius:6px;word-break:break-all}.addr{display:block;padding:12px;margin:8px 0;font-size:15px}a{color:#0a58ca}li{margin:.3em 0}.muted{color:#666;font-size:14px}@media(prefers-color-scheme:dark){body{background:#111;color:#eee}code{background:#222}a{color:#7ab7ff}.muted{color:#aaa}}</style></head><body>${bodyHtml}</body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", ...SECURITY_HEADERS } }
  );
}

function landing(origin: string): Response {
  const addr = `${origin}/mcp`;
  return page(
    "Applyo for Claude",
    `<h1>Applyo for Claude</h1><p><b>Find it. Fit it. Land it.</b> A free, open-source connector that gives Claude Applyo's job-search helpers.</p>
<h2>Connector address</h2><code class="addr">${esc(addr)}</code>
<h2>Add it to Claude</h2><ol><li>On claude.ai or the Claude desktop app, open <b>Customize &gt; Connectors</b>.</li><li>Choose <b>Add custom connector</b>.</li><li>Name it <b>Applyo</b> and paste the address above. If asked how people sign in, choose <b>No sign-in</b>. Then choose <b>Add</b>.</li><li>In a chat, tap <b>+</b>, then <b>Connectors</b>, and make sure Applyo is on. Then ask: “Do I fit this job?”</li></ol><p class="muted">The Free plan allows one custom connector. On Team and Enterprise plans, an Owner adds it for the organisation.</p>
<h2>What it can do</h2><ul><li>Read a job post: basics, the skills it really asks for, and hidden text aimed at AI</li><li>Keyword fit: each requirement with the résumé line that proves it</li><li>ATS check of your résumé, with fixes</li><li>An ATS-friendly Word file of your résumé or cover letter</li><li>LinkedIn Easy Apply, Naukri and Indeed search links</li><li>Applyo's playbooks for fit, tailoring, cover letters, Easy Apply answers and interview prep</li></ul>
<h2>Your data</h2><p>Nothing is stored or logged, and Applyo never applies for you. <a href="/privacy">Read the privacy note</a>.</p>
<p class="muted">Version ${VERSION} · <a href="https://praveenmnair.github.io/applyo/">Applyo web app</a> · <a href="https://github.com/praveenmnair/applyo">Source code (MIT)</a></p>`
  );
}

function privacyPage(): Response {
  const html = esc(PRIVACY_MD)
    .replace(/^# (.*)$/m, "<h1>$1</h1>")
    .replace(/^## (.*)$/gm, "<h2>$1</h2>")
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/(https:\/\/[^\s<]+)/g, '<a href="$1">$1</a>')
    .replace(/^- (.*)$/gm, "<li>$1</li>")
    .replace(/(<li>[\s\S]*?<\/li>)(?!\s*<li>)/g, "<ul>$1</ul>")
    .replace(/^(?!<)(.+)$/gm, "<p>$1</p>");
  return page("Applyo connector privacy note", html);
}

export async function handleRequest(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (path === "/mcp") {
    const cors = corsHeaders(req);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...cors, ...SECURITY_HEADERS } });
    const rejected = originValidationResponse(req, ALLOWED_ORIGINS);
    if (rejected) return rejected;
    if (req.method === "GET" && (req.headers.get("Accept") ?? "").includes("text/html")) return landing(url.origin);
    return withHeaders(await handler.fetch(req), cors);
  }
  if (path === "/read-job") return handleReadJob(req);
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: SECURITY_HEADERS });
  if (path === "/") return landing(url.origin);
  if (path === "/privacy") return privacyPage();
  if (path === "/health") return new Response(JSON.stringify({ ok: true, version: VERSION }), { headers: { "Content-Type": "application/json", ...SECURITY_HEADERS } });
  return new Response("Not found. The MCP endpoint is /mcp.", { status: 404, headers: SECURITY_HEADERS });
}
