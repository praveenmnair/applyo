# Applyo for Claude

**Find it. Fit it. Land it.** Applyo's job-search helpers, inside your own Claude.

[Applyo](https://praveenmnair.github.io/applyo/) is a free job-search helper that runs in any browser. This plugin brings its résumé and job-matching rules into Claude, so you can use them in a normal chat.

## What it does

| Skill | Ask Claude something like | You get |
|---|---|---|
| **Job match** (`applyo-job-match`) | "Do I fit this job?" | A fit score out of 10, each requirement with the résumé line that proves it, missing skills and warnings |
| **Tailor résumé** (`applyo-tailor-resume`) | "Tailor my résumé for this job" | Your résumé with the most relevant lines first, in the job's words, plus notes on what changed |
| **Cover letter** (`applyo-cover-letter`) | "Write a cover letter for this job" | A 220 to 300 word letter built only from your facts |
| **Easy Apply kit** (`applyo-apply-kit`) | "Give me my Easy Apply answers" | Copy-ready answers for application forms and screening questions, plus LinkedIn Easy Apply searches |
| **Interview prep** (`applyo-interview-prep`) | "Prepare me for this interview" | 8 likely questions with talking points, and a check of any answer you write |

Share your résumé (attach the PDF or Word file, or paste it) and paste the job description. That's all it needs.

## The rules it follows

- **Only your facts.** It never invents employers, titles, dates, numbers, tools or certificates, and it flags any number that isn't in your résumé.
- **Honest scores.** 7 out of 10 or more means a strong, realistic applicant.
- **It reads carefully:** it joins résumé bullets that a PDF split across lines, ignores the company's introduction and benefits when looking for skills, matches words by meaning (a client "account" is not "Accounting"), and looks for synonyms before saying a requirement isn't met (an "ROI evaluation" counts for an ROI requirement).
- **Smart apply, not spam apply.** It never applies or submits anything. You check every answer and tap Submit on the employer's site.
- **Your data stays with you.** The plugin has no server and stores nothing.

## Install

### In the Claude app (web, desktop, and then your phone)

You need "Code execution and file creation" (or "Create and edit files") turned on in **Settings > Capabilities**.

1. Download the skill files: one zip per skill, in the [`zips` folder](zips) next to this page. Tap a file, then **Download** (or **View raw**).
2. In Claude on the web or the desktop app, open **Customize > Skills**.
3. Tap **+**, then **Create skill**, then **Upload a skill**, and choose one zip. Repeat for each skill you want.
4. Each skill shows in your list and can be turned on or off. Once added, just ask, for example "Do I fit this job?", and Claude uses it.

Skills you add are part of your Claude account. On a Team or Enterprise plan, your admin may need to allow custom skills.

### In Claude Code (on a computer)

```
/plugin marketplace add praveenmnair/applyo
/plugin install applyo@applyo
```

Then ask in plain words, or type `/applyo:applyo-job-match` and the other skill names.

## Try it

The `examples` folder has a made-up person (Meera) and a made-up job (Northwind Freight). Attach both and ask "Do I fit this job?".

## Licence

MIT. Free to use, change and share. Applyo is not connected to any job site, employer or course named in its answers; always check a listing on its own site.
