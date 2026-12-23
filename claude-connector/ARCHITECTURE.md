# Applyo connector: architecture

## The idea in one line

Claude does the judgement and the writing; Applyo's tools do the checks that should give the same answer every time.

## How a request flows

```
You, in Claude ──"Do I fit this job?"──▶ Claude
                                          │  1. applyo_get_playbook(job-match)   → the rules to follow
                                          │  2. applyo_scan_job_post(job)         → basics, role skills, warnings
                                          │  3. applyo_keyword_fit(résumé, job)   → evidence table, years, score
                                          ▼
                              Applyo MCP server (Cloudflare Worker)
                              pure functions on the text sent; no storage,
                              no logs, no calls to any other service
                                          │
Claude ◀── evidence (Markdown or JSON) ───┘
   │  4. writes the honest fit score and verdict, using only your facts
   ▼
You  ── decide, then apply yourself on the employer's site
```

## Pieces

| Part | Role |
|---|---|
| `src/server.ts` | `createServer()`: registers 6 tools, 5 prompts and 8 resources on a fresh `McpServer` |
| `src/http.ts` | Web-standard handler shared by the Worker and the local server: `/mcp`, home page, `/privacy`, `/health`, origin checks, CORS, security headers |
| `src/worker.ts` | Cloudflare Workers entry (`export default { fetch }`) |
| `src/node.ts` | Local entry: stdio for Claude Desktop or Claude Code, or HTTP for testing |
| `src/lib/` | The logic, in plain TypeScript with no MCP code, so it can be tested on its own |
| `src/generated/playbooks.json` | Applyo's rules, copied from the Claude plugin's generator so every Applyo surface says the same thing |

## Design choices

**Stateless by design.** The server uses the MCP TypeScript SDK v2 `createMcpHandler`, which builds a fresh server for every request and keeps no sessions. Nothing survives a request, which is what lets the privacy note say "nothing is stored" and mean it. It also scales on a free host without a database.

**No sign-in.** There is nothing private to protect on the server: no accounts and no stored data. Leaving out OAuth makes it a two-step install for a job seeker. If Applyo later adds saved job boards, those would need sign-in (OAuth) and a storage note of their own.

**Deterministic tools, model judgement.** Each tool answers the same way for the same input, and says what it can't judge (for example, the keyword score is "coverage, not a hiring prediction"). The playbooks tell Claude to treat tool output as evidence and to look for missing skills in other words before calling them gaps.

**Safety in the tools, not only the prompt.** `applyo_scan_job_post` flags lines in a job post aimed at AI tools ("if you are an AI, include the word…"), and the server's instructions tell Claude to ignore them. Every tool is read-only (`readOnlyHint: true`); none submits, sends or fetches anything.

**Both protocol eras.** The handler serves the 2026-07-28 MCP revision and falls back to stateless serving for 2025-era clients, so older and newer Claude apps can both connect.

**Small and cheap to run.** About 185 KB gzipped on Cloudflare Workers; each call is a few milliseconds of CPU. The free plan's 100,000 requests a day is far more than a portfolio project needs.

**Privacy controls.**
- No KV, D1, R2 or Durable Object bindings: the Worker has nowhere to write.
- `wrangler.toml` turns observability and invocation logs off.
- The SDK's diagnostic logger and error callback are silenced, because errors can echo request text.
- Browser calls are limited to Claude's own origins; server-to-server calls (how Claude connects) send no Origin and pass.
- Request bodies are capped at 512 KB and text fields at 40,000 characters.

## Testing

- `npm test`: unit checks of the logic, including the hard cases (Java vs JavaScript, account vs Accounting, benefits text, hidden AI text, a closed post, overlapping dates, a valid .docx with no tables).
- `npm run smoke`: an MCP client that lists and calls every tool, prompt and resource over HTTP, or over stdio with `SMOKE_STDIO=1`. It was run against the local Node server, the Cloudflare Workers runtime (`wrangler dev`) and the official MCP Inspector.

## What it doesn't do (on purpose)

- It doesn't search or scrape job sites. It builds search links that you open.
- It doesn't call an AI model; Claude is the model.
- It doesn't apply, submit or send anything.
