# Applyo connector for Claude

**Find it. Fit it. Land it.** Applyo's job-search helpers as a Claude connector (a remote MCP server).

**Connector address:** `https://applyo-mcp.praveenmnair.workers.dev/mcp`

[Applyo](https://praveenmnair.github.io/applyo/) is a free job-search helper. The [Claude plugin](../claude-plugin) gives Claude Applyo's rules as skills. This connector adds **tools**: repeatable checks that run the same way every time, so Claude's answers rest on evidence, not guesswork.

- **No sign-in, no account, nothing stored.** See the [privacy note](PRIVACY.md).
- **Never applies for you.** You always tap Submit on the employer's site.
- **Open source**, MIT licence.

## What it gives Claude

| Tool | What it does |
|---|---|
| `applyo_scan_job_post` | Reads a job post: title, company, location, work mode, years asked, salary, closing date, the skills the **role** asks for (must-have or nice-to-have), required languages, shift or bond terms, and hidden text aimed at AI tools |
| `applyo_keyword_fit` | Résumé against job: every skill the role asks for, with the résumé line that proves it, a keyword score out of 10, years of experience from the dates, and warnings |
| `applyo_check_resume` | ATS readiness check with a fix for each finding: headings, contact line, results in bullets, weak openings, long bullets, date styles, table layouts, icons |
| `applyo_build_word_file` | Builds a plain, single-column, ATS-friendly Word file of a résumé or cover letter |
| `applyo_job_search_links` | LinkedIn (Easy Apply only, if you like), Naukri and Indeed search links for each role and city, filtered to recent posts |
| `applyo_get_playbook` | Applyo's step-by-step rules for a fit check, tailored résumé, cover letter, Easy Apply answers or interview prep |

It also offers five **prompts** (shortcuts such as "Do I fit this job?") and **resources** (the playbooks, the truth rules and the privacy note).

### Why tools as well as skills?

A language model is good at judgement and writing, and less reliable at the dull parts: checking every requirement against every bullet, counting years across overlapping roles, or noticing that "account management" is not "Accounting". Applyo does those parts in code and gives Claude the evidence. Claude then writes the honest verdict, the tailored résumé or the letter, following Applyo's playbook.

How the matching avoids common mistakes:

- Only the role's responsibilities and requirements count. Company introductions, product names, benefits and equal-opportunity text are never treated as skills.
- Whole words and known synonyms only: "Java" never matches "JavaScript", and an "ROI evaluation" or "business case" counts for an ROI requirement.
- Résumé bullets that a PDF split across lines are rejoined first.
- Experience counts only work sections, and overlapping roles are counted once.

### Job-link reader for the web app

The same server also gives the [Applyo web app](https://praveenmnair.github.io/applyo/) one small extra: `GET /read-job?url=<job link>`. Paste a job link in Applyo and it fills in the role, company, place, salary and description for you.

- Only the job link is sent, never your résumé or profile, and nothing is stored or logged.
- It answers only Applyo's own pages, reads only ordinary public `https` addresses, follows each site's robots.txt as `ApplyoJobReader`, and has time, size and rate limits, so it can't be used as an open proxy.
- It reads the job's structured data (schema.org `JobPosting`) when the page has it, and the page's readable text otherwise. Jobs behind a sign-in, such as LinkedIn, are not read: Applyo asks you to paste the job text instead.

## Add it to Claude

You need the connector's address: `https://applyo-mcp.praveenmnair.workers.dev/mcp`

1. On claude.ai or the Claude desktop app, open **Customize > Connectors**.
2. Choose **Add custom connector**.
3. Name it **Applyo** and paste the address. If asked how people sign in, choose **No sign-in**. Choose **Add**.
4. In a chat, tap **+**, then **Connectors**, and make sure Applyo is on. Then share your résumé and a job post and ask "Do I fit this job?"

The Free plan allows one custom connector. On Team and Enterprise plans, an Owner adds it for the organisation.

**Claude Code:** `claude mcp add --transport http applyo https://applyo-mcp.praveenmnair.workers.dev/mcp`

**On your own computer (no internet server):** build it (below), then add `node /path/to/dist/node.js` as a stdio server in Claude Desktop or Claude Code.

## Run it yourself

You need Node.js 20 or newer.

```bash
npm install
npm run build
npm test            # unit checks of the matching logic
npm run start:http  # serves http://127.0.0.1:8787/mcp
npm run smoke       # in a second terminal: calls every tool like Claude would
```

To try it in the official MCP Inspector:

```bash
npx @modelcontextprotocol/inspector --cli http://127.0.0.1:8787/mcp --transport http --method tools/list
```

### Put it online (free)

It runs on [Cloudflare Workers](https://workers.cloudflare.com/), whose free plan covers 100,000 requests a day.

```bash
npx wrangler login     # opens Cloudflare in your browser
npm run deploy         # prints the address, like https://applyo-mcp.<your-name>.workers.dev
```

Your connector address is that address plus `/mcp`. `wrangler.toml` turns request logs off and adds no storage.

### Keep the rules in step with the plugin

The playbooks come from the plugin's generator, so the web app, plugin and connector follow the same rules:

```bash
npm run sync -- /path/to/claude-plugin-build/gen.py
```

## Project layout

```
src/
  server.ts        tools, prompts and resources (createServer)
  http.ts          web endpoint: /mcp, home page, /privacy, origin checks
  readjob.ts       /read-job: the web app's job-link reader (job link only)
  worker.ts        Cloudflare Workers entry
  node.ts          local entry (stdio, or HTTP for testing)
  privacy.ts       the privacy note served by the connector
  lib/             the logic: text, keywords, jobpost, fit, resumecheck, docx, searchlinks
  generated/       playbooks.json, copied from the plugin
scripts/           unit checks, smoke test, playbook sync
test/fixtures/     a made-up person and two made-up jobs
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for how it fits together and the design choices.

## Licence

MIT. Applyo is not connected to any job site or employer named in its answers; always check a listing on its own site.
