<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="logos/final/applyo-logo-dark.svg"><img src="logos/final/applyo-logo-light.svg" alt="Applyo logo" width="320"></picture></p>

# Applyo

**Find it. Fit it. Land it.** A free job-search helper that works in any browser, on a phone too. No sign-up, no server, no tracking cookies.

[![Try Applyo free](https://img.shields.io/badge/Try_Applyo-free,_no_sign--up-F26B1D?style=for-the-badge)](https://praveenmnair.github.io/applyo/)
[![Add to Claude](https://img.shields.io/badge/Add_to-Claude-D97757?style=for-the-badge&logo=claude&logoColor=white)](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Applyo&connectorUrl=https%3A%2F%2Fapplyo-mcp.praveenmnair.workers.dev%2Fmcp)

<sub>Claude shows a warning for any connector that isn't in its directory yet. Applyo is open source, read-only and stores nothing.</sub>

<p align="center"><a href="docs/applyo-demo.mp4"><img src="docs/applyo-demo.gif" alt="Applyo in under 30 seconds on a phone: résumé first, live job searches, a pasted job, fit, résumé, letter and apply tabs" width="360"></a><br><sub>27-second phone demo with a made-up sample candidate. Tap it for the full-quality video.</sub></p>

### What it does

1. **You:** upload your résumé (or build one). Applyo fills in your name, phone, email, city, roles, experience and education, and you check one short card.
2. **Jobs:** pick how recent, tap a role and a city, and open live searches on that country's job sites: LinkedIn, Indeed, Naukri in India, ZipRecruiter and USAJOBS in the US, Reed in the UK, Bayt in the Gulf, national boards for about 110 countries and remote boards. Found one? Paste its link or text, or upload screenshots, a PDF or a Word file.
3. **Fit, Résumé, Letter, Apply, Interview:** each job opens in tabs, one part at a time: an honest fit score with the résumé line behind each match, a résumé shaped for the job from your own lines, a cover letter that sounds like you, then the employer's own page to apply yourself.

On a phone, tabs at the bottom (Me, Jobs, Fit, Apply, More) keep scrolling short. Works for job seekers anywhere: the country you pick sets job sites, currency, paper size (US Letter or A4) and résumé customs.

Your résumé stays in your browser. Applyo never applies for you, and it's free and open source (MIT).

### Applyo 1.0 (January 2027)

Everything built so far is version 1.0:

- Résumé-first setup from a PDF, Word or text résumé, or a step-by-step résumé builder with designs, checks and PDF or Word export.
- Live job searches on your country's trusted job sites, with state and city dropdowns for about 70 countries and national boards for about 110, plus remote boards (Remotive, Remote.co, Working Nomads and more).
- Add a job by pasting its link or text, or by uploading screenshots (read on your phone), a PDF or a Word file.
- Roles companies are hiring for, picked from your experience, the roles you chose and your past titles (or a wide entry-level list for freshers).
- For each job: an honest fit score, a résumé and cover letter shaped from your own lines, the employer's page to apply yourself, follow-up reminders, reach-out messages and interview practice.
- Six built-in languages (English, Hindi, Tamil, Malayalam, Kannada, Spanish), a documents checklist, Indian government and bank exams, and an optional AI boost with your own Claude key.

Found a bug or have an idea? [Open an issue](https://github.com/praveenmnair/applyo/issues) or use **Share feedback** inside the app.

## Everything Applyo does

- Pick the jobs and places you want, from long searchable lists.
- Add your résumé (PDF, Word or text) and, if you like, your LinkedIn PDF. The file is read inside the browser.
- Open ready-made searches on the main job sites for each place, not only LinkedIn:
  - Everywhere: LinkedIn, Indeed (local site per country), Glassdoor, HiringCafe, Himalayas (remote), Google Jobs and company career pages. Work at a Startup (YC) for the US, Canada, UK, India and remote searches, and AIJobs.ai for AI and data roles.
  - India: Naukri, foundit, Instahyre, iimjobs, Cutshort, Wellfound, Shine and Apna, plus hirist for tech roles and Internshala and Unstop for freshers.
  - Gulf: Bayt, GulfTalent and Naukrigulf.
  - USA: ZipRecruiter, USAJOBS, Monster, SimplyHired, Adzuna, Dice (tech roles), Wellfound and Built In, and Handshake for students and new grads. Canada: Job Bank, Workopolis, Eluta and Adzuna.
  - UK: Reed, Totaljobs, CV-Library and GOV.UK Find a job. Ireland: IrishJobs and Jobs.ie. Germany: StepStone. Europe: EURES. Gulf: Dubizzle jobs too.
  - Australia: Seek. Singapore and Southeast Asia: MyCareersFuture and JobStreet. Mexico and Latin America: OCC Mundial and Computrabajo.
  - Remote: We Work Remotely, Remote OK, Remotive, Remote.co and Working Nomads.
  - About 110 countries also get their own national boards and government job services, for example Guardian Jobs (UK), XING and the Bundesagentur (Germany), jobs.ch (Switzerland), France Travail and APEC (France), InfoJobs (Spain, Italy), Pracuj.pl (Poland), JobsDB (Hong Kong, Thailand), GaijinPot and Daijob (Japan), Rozee.pk, Bdjobs, topjobs.lk, Wuzzuf, PNet, Jobberman, BrighterMonday, Catho, Bumeran and Computrabajo across Latin America.
  - Boards marked "(via Google)" open a Google search limited to that site, because their own search addresses change without notice.
- **Found a job? Paste it here:** paste a job's link, or the whole job page (select all, copy, paste), and Applyo fills in the role, company, place, salary, skills and description. Job sites like LinkedIn don't let other web pages read their jobs, so without AI the paste step stays; with AI boost and the visitor's own API key, Applyo tries to read the link itself.
- **Upload job:** on the same card, upload the job as screenshots (several at once, like a long LinkedIn job), a PDF, a Word file or a text file. Screenshots are read on the phone itself with an open-source text reader (Tesseract.js, downloaded once from the jsDelivr CDN), so the pictures never leave the device. Applyo removes the phone's status bar and app buttons, joins the screenshots, then fills in the same fields as a paste; give the role, company and place a quick check. A screenshot has no link, so the job's Apply tab offers searches on LinkedIn, the company's careers page and the web to find the original posting, plus a box to save its link.
- Places: every Indian district and major town (Kanyakumari, Nagercoil and so on), all 50 US states with their main job cities, and states, provinces or main cities for about 70 more countries, about 3,500 in all. Pick a country and a "state or city" dropdown appears (United States: California, North Carolina and so on), and visitors can still type any place.
- Country is a dropdown on the Me page and in My details too, and the Current city box suggests cities in your country as you tap it.
- If your country and your saved job places don't match (say, country United Arab Emirates but places in India), Me and Jobs offer to switch to places in your country (Dubai, Abu Dhabi, Sharjah) or add them alongside. Each city on the Jobs screen opens the job sites of its own country, and Remote follows your country.
- **Student or fresher** mode (called "student or new grad" outside India): simpler questions (degree, college, projects, internships), a starter résumé built from those answers, entry-level and internship searches (including Internshala), first-job tips and interview basics.
- **Dashboard:** tiles for saved, approved, applied, interviews, offers, not selected, follow-ups due and skipped jobs. Tap a tile to see the jobs behind it, plus an 8-week chart of jobs saved and applications sent.
- With AI boost and the visitor's own API key, **Search with AI** looks across all these sites and company career pages, and removes duplicate postings.
- Paste any job description to get a fit score, the job words you already have, the ones you're missing, and a requirement-by-requirement table.
- Get a résumé shaped for that job (your own lines, most relevant first) and a cover letter to edit, then copy them or download them as Word files.
- Add your current and expected salary (CTC), in the currency of your chosen country, per year, per month or in lakhs per year (LPA) for India. Each Apply step shows ready-to-copy answers for experience, notice period and salary.
- Track every application, and save a backup file.
- See free courses picked for your gaps.
- Swipe through saved jobs (right to apply, left to skip), with an animated fit-score ring, a progress bar and small celebrations at each milestone.
- **Reach out to someone** (on each job's Apply tab): ready messages, filled from your own résumé and the job, for an email to the recruiter or hiring manager, a referral ask to someone who works there, and a LinkedIn connection note under 300 characters. Paste an address you found yourself on the job post or the company's site; Applyo never looks up, lists or stores anyone's email.
- Job-site links honour **Past 24 hours / week / month** where the site has its own date filter (LinkedIn, Naukri, Indeed, Glassdoor, ZipRecruiter, Dice, Seek, OCC, and Google's site searches), and the Jobs screen names the ones that have none.
- Follow-up reminders a week after you apply (with a calendar reminder and a ready follow-up message) and interview practice questions.
- A **Share feedback** button on every screen: visitors type or paste their message, attach screenshots, then send it by email or as a GitHub issue.
- Languages: English first, plus Hindi, Tamil, Malayalam, Kannada and Spanish, offered by the places the visitor picks (for example Bengaluru offers Hindi and Kannada; Tamil Nadu offers Tamil; Kerala offers Hindi and Malayalam; Mexico offers Spanish).
- Optional **AI boost**: each visitor can paste their own Claude API key for a deeper fit check and a full rewrite. When the page is opened inside Claude, it uses the visitor's Claude account instead.

### Smart apply, not spam apply

Applyo never submits applications by itself, on purpose. It does the heavy lifting, and you tap Submit on the employer's own site:

- You see exactly what you're applying for, and to whom.
- Your résumé and personal details stay with you, for your privacy and security.
- Mass auto-apply bots get accounts flagged, and recruiters ignore generic applications.
- Applications shaped for the job and checked by you stand out more than a pile of copies.

This note appears on the first screen, in How it works and at every Apply step.

### Check before you apply
Tell Applyo your deal-breakers (night shift, service bond and so on) and the languages you work in. Each job then shows warnings for deal-breakers, a language you don't have, a closing date that has passed, work-authorization or visa-sponsorship lines, and hidden text aimed at AI tools. Jobs with a deal-breaker drop to the end of your swipe deck, and the rest are sorted by fit.

### Résumé check, saving and interview practice
- A quick résumé check: contact details at the top, clear headings, length and how many of the job's key words you cover.
- Save your tailored résumé or cover letter as PDF, Word or Text, email it to yourself, or on iPhone tap Save to Files. In a normal browser, files go to the Downloads folder (on iPhone: Files app, Downloads).
- Interview practice by stage (HR, hiring manager, technical, final) with an answer check, plus a thank-you note once you reach the interview.

### Documents
A checklist of the documents each stage asks for (application, interview and background check, offer and joining), for India, the Gulf, the UK, the US and other countries. Mark each one Need to get, Ready or Submitted and add notes. Indian users get a link to DigiLocker, the government's free app for Aadhaar, PAN and marksheets.
You can keep copies of certificates, payslips and offer letters in your browser on your own device. Nothing is uploaded. ID documents (Aadhaar, PAN, passport, bank details) are saved only if you turn on a passcode lock, which encrypts them in your browser. Delete my data removes the files too.

### Watch it run
How it works has a Play the walkthrough button. It runs the real app with a sample candidate, Panda Rajendran, in 13 steps and about three minutes: choosing a language, profile, roles in demand, college and degree, the résumé builder, job search links, pasting a job, fit and flags, tailoring and saving, marking it applied (with the congratulations screen), interview practice, dashboard and documents. Each step has an English subtitle (plus a second line in the chosen language) and a voice-over read by the browser's own speech, which prefers a female English voice where the device has one. The exact voice depends on the phone or browser; Mute turns it off and the subtitles still play. Pause, restart and stop are there too. Your own data is set aside and comes back when it ends.

### Your country
A Country button sits next to Language (172 countries, suggested from the device's time zone, never from location). The choice drives job sites, the order of cities, colleges and degrees, currency and salary wording (CTC and LPA only for India), résumé tips for that country (CV or résumé, photo and date-of-birth customs), the documents checklist and the fresher role names. Without a country, Applyo goes by the places you pick, as before.

### Government and bank exams (India)
With India chosen, Find jobs has a general guide to central exams (UPSC, SSC, railways) and bank exams (IBPS, SBI, RBI); with Tamil Nadu chosen (or Tamil Nadu cities), it adds TNPSC Group 4, 2/2A and 1, TNUSRB and TN TRB. Each has who it suits, broad eligibility, stages, what to prepare, how to apply step by step and a link to the official site only. Details are in English and Tamil. Rules, ages and dates change with every notice, so it says to confirm on the official notification. A status line per exam ("open now, last date, checked on") comes from the EXAM_STATUS block in src/core.html, meant to be refreshed weekly; until it's filled it says "not checked yet".

### After you apply
Marking a job as applied shows a congratulations screen with the follow-up date and next steps. Each application gets a follow-up date, a calendar (.ics) reminder and a follow-up message. "Got a reply?" lets you paste a recruiter's email or message: Applyo reads it on the device, suggests the new status (interview, offer, not selected), drafts a reply, warns if the message asks for money, and lists replies still to send on My applications and the dashboard. Applyo never reads your mailbox.

### College and university search
The college field (in About you, and in the fresher section) suggests names as you type: 38,835 Indian colleges and universities from the government's AISHE list (via the MIT-licensed indian-colleges package) plus 145 engineering and management colleges from Anna University's district-wise affiliated list, with state and district, plus about 10,000 universities worldwide (Hipo's university-domains-list, MIT). Ones in the districts and states you picked come first. Search forgives spelling (Krishnasamy finds Krishnaswamy) and matches short names like KCET or PSNCET. Anything you type that isn't listed is kept. The list is packed into the page and unpacked only when you open the field (needs a 2023 or newer browser; older ones just get the plain text box).

### Suggestions while typing
Every free-text field that has common answers now suggests them, and anything typed is still kept: degree or course (about 300, with courses common at the chosen kind of college first), graduation year, languages known, certifications, and the role, company and place when adding a job. Deal-breakers have tap-to-add chips. Roles, places, industries and skills already had searchable lists; experience and notice period are pick lists.

### Résumé builder, styles and design studio
- Build my résumé, step by step (on the Résumé step): contact, summary, education, skills, projects and work, activities, with tap-to-add example lines. Seven single-column styles with small previews: Classic, Fresher starter, Skills first, Technical, Executive, Creative and Compact one-page. Each changes the section order, type, accent and headings, and the same style is used when a tailored résumé is saved as PDF or Word.
- Design, preview and check: a live page preview of your own résumé, with accent colour, sans or serif type, A4 or US Letter, compact/normal/roomy spacing and "fit to one page" for PDFs; line-by-line checks pinned to the exact line (placeholders, long lines, weak openings like "responsible for", I/me/my, missing numbers, repeated verbs, missing email or phone, length); a "what job-site scanners read" view (name, email, phone, sections and skills found, plus the plain text); and saved versions you can restore.
- Roles companies are hiring for: suggestions from your degree, skills and experience, each with "Add to my roles" and a live job search link. The built-in list is dated (December 2026); AI boost can check for newer roles.

### Undo, redo, reset and refresh

A bar at the bottom of every screen has **Undo** and **Redo** (also Ctrl+Z and Ctrl+Shift+Z) for every change: typed fields, picks, an uploaded résumé, approvals, skips and deletes. **Reset** clears everything after a second tap, and Undo brings it back. **Refresh** re-checks fit scores and search links without losing anything. **Delete my data** is different: it erases everything, including the undo history, and can't be undone.

Everything is saved only in the visitor's own browser. Nothing is sent anywhere unless they turn on AI boost, and then only to Anthropic, for the request they asked for.

## Use Applyo inside Claude

Applyo also comes as a Claude plugin with five skills: job match, tailor résumé, cover letter, Easy Apply answer kit and interview prep. They follow the same rules as Applyo: only your own facts, honest fit scores, and you always apply yourself.

- **Claude app (web or desktop):** download a skill file from the [plugin's zips folder](claude-plugin/zips), then in Claude open **Customize > Skills**, tap **+**, **Create skill**, **Upload a skill**.
- **Claude Code:** run `/plugin marketplace add praveenmnair/applyo`, then `/plugin install applyo@applyo`.

Full details are in the [plugin's README](claude-plugin/README.md).

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app in one file |
| `README.md` | This guide |
| `LICENSE` | MIT licence: anyone may use, copy and change it |
| `logos/final/` | The Applyo logo: icon, light and dark versions as SVG files |
| `logos/` | The earlier logo options (Landfit, Applyo, Kaamyab) |

## Before you publish: three settings

Open `index.html` in any text editor (on GitHub: tap the file, then the pencil icon) and find the block that starts with `const CONFIG=` near the top of the script. Fill in:

1. `appName`: already set to `"Applyo"`. Change it only if you rename the tool.
2. `feedbackEmail`: the address that should receive feedback. Create a Gmail account for Applyo (for example `applyo.feedback@gmail.com`), then put that address between the quotes on the line marked `>>> FEEDBACK EMAIL`. Visitors then tap **Send by email**, their email app opens with the message ready, and they attach any screenshots before sending.
3. `githubRepo`: your repository, for example `"your-username/applyo"`, so feedback can open a GitHub issue.

Leave any of them as `""` to turn that option off. With neither email nor repository set, visitors can still copy their feedback.

## Languages
The language button lists 116 languages, searchable by name in English or in the language itself, including all 22 scheduled languages of India. Arabic, Urdu, Persian, Hebrew and the other right-to-left languages switch the page direction.
- Built in: English, Hindi, Tamil, Malayalam, Kannada and Spanish.
- Every other language is translated the first time someone picks it, using the browser's own on-device translator where it has one (recent Chrome on a computer) or AI boost (inside Claude, or with a visitor's own API key). Only the app's own words are sent. The result is saved on that device.
- With neither, the page stays in English and suggests the browser's Translate option.
Applyo picks up the browser's language automatically when it's built in or already translated, and offers to switch otherwise. Languages for the places someone picks are suggested first, after English.

## Host your own copy for free with GitHub Pages

You need about 10 minutes and no coding. You can do it from a computer or a phone browser.

### On a computer

1. Download the three files (`index.html`, `README.md`, `LICENSE`), plus the `logos` folder if you like, to your computer.
2. Go to **github.com** and sign up for a free account, or sign in.
3. Click **+** at the top right, then **New repository**.
4. Name it `applyo`, choose **Public**, and click **Create repository**. (Public is needed for free GitHub Pages. Anyone can see the code, but never anyone's résumé: that stays in each visitor's own browser.)
5. On the new page, click **uploading an existing file**.
6. Drag the three files into the box, then click **Commit changes**.
7. Click **Settings** (top of the repository), then **Pages** in the left menu.
8. Under **Build and deployment**, set **Source** to **Deploy from a branch**. Set **Branch** to **main** and the folder to **/ (root)**, then click **Save**.
9. Wait one or two minutes and refresh the page. A link appears at the top: `https://YOUR-USERNAME.github.io/applyo/`
10. Open the link and try **Try with a sample person**. Share the link with anyone.

### On a phone

1. Save the three files to your phone (iPhone: **Files** app; Android: **Downloads**).
2. Open **github.com** in Safari or Chrome and sign in. If you see a cut-down mobile page, open the browser menu and choose **Request desktop site**.
3. Tap **+**, then **New repository**. Name it `applyo`, choose **Public**, and tap **Create repository**.
4. Tap **uploading an existing file**, then **choose your files**, pick the three files, and tap **Commit changes**.
5. Tap **Settings**, then **Pages**. Set **Source** to **Deploy from a branch**, **Branch** to **main**, folder **/ (root)**, and tap **Save**.
6. Wait one or two minutes, refresh, and open the link shown: `https://YOUR-USERNAME.github.io/applyo/`
7. Tip: in Safari, tap **Share**, then **Add to Home Screen** to open it like an app.

### Updating it later

Open the repository, tap `index.html`, then the pencil icon to edit, or upload a new `index.html` with the same name. Click **Commit changes**. The live page updates within a couple of minutes.

## How AI boost works (for visitors)

1. Create an account at console.anthropic.com and add a little credit.
2. Create an API key.
3. In Applyo, tap **AI boost**, paste the key and tap **Save and test**.

The key goes only to `api.anthropic.com`, straight from the visitor's browser. It is forgotten when the tab closes, unless they tick **Remember the key on this device**. **Delete my data** removes it too. The visitor picks the model: Claude Opus 5.6 (default), Claude Sonnet 5.6 or Claude Haiku 5.5. A fit check costs about 5 US cents on Opus and a full rewrite about 11 cents; Sonnet costs about half and Haiku under 1 cent. **Search with AI** uses web search on the key: 1 cent per search plus AI time, usually 20 to 60 cents a run on Opus and much less on Haiku. Web search has to be turned on for the key's Claude Console organization. Every number in an AI-written résumé or letter is checked against the visitor's own résumé, and anything new is flagged.

Because the key sits in the visitor's browser, visitors should use their own key on their own device, and never paste it on a shared computer. As the site owner, don't put your own key in the code.

## Visit counts

The GitHub Pages site counts visits with Cloudflare Web Analytics, which sets no cookies and collects nothing personal. It never runs inside Claude or in a copy opened from your own computer. To turn it off in your own copy, set `cfAnalyticsToken` to `""` in `index.html`.

## What the free version does and doesn't do

- The fit score is word matching: it weighs known skills (Excel, SQL, Zendesk…) and repeated words in the job against your résumé. It can miss things written in unusual ways. It's a guide, not a promise.
- The shaped résumé only reorders your own bullet points and adds a skills line built from words already in your résumé. It never adds a skill you didn't list.
- Without AI, the page doesn't list jobs itself. Job sites don't allow other pages to copy their listings, so the buttons open each site's own live search.

## Technical notes

- One HTML file with inline CSS and JavaScript. Libraries load from public CDNs only when needed: pdf.js (reading PDFs), mammoth (reading Word files) and docx (making Word files).
- Data is stored in the browser's `localStorage` under `ojs-v1`. Fonts: Inter and Noto Sans (Devanagari, Tamil, Malayalam, Kannada) from Google Fonts. The API key, if remembered, is under `ojs-key`.
- AI calls use the Claude Messages API directly from the browser, with the `anthropic-dangerous-direct-browser-access` header, structured JSON output and, for Opus and Sonnet, Anthropic's server-side fallback.

## Licence

MIT. See `LICENSE`.

## Layout (Command)

Applyo uses the Command layout: a top bar with a tab for every page, a search box (Ctrl K on a computer) and a settings button. On a computer, a side panel shows your four steps, the next step, undo and redo. On a phone, the tabs scroll and a progress card sits above each page.

The search understands jobs and places. Type "operations manager, Kochi" and pick the first result: Applyo sets that job and place as your main ones, sets your country and state, and opens Find jobs with ready-made searches on the job sites. Applyo has no search engine of its own, so live listings always open on the job sites.

## My details

Settings has a My details sheet: full name, phone, email, current city, a LinkedIn or portfolio link and an optional passport-size photo. Fill it once and Applyo uses it on your résumé, cover letters and quick answers. The photo is cropped in your browser and only appears on résumé styles that use a photo.

## Résumé styles

There are 23 styles in three groups:
- Simple (7): single column and plain, best for online application forms.
- Designer (3): Meridian (two columns), Timeline and Gutter (headings in the margin).
- With your photo (13): Harbor, Ledger, Banner, Passport, Profile, Charcoal, Mist, Corner, Column, Trail, Margin, Studio and Heritage, with round, square or passport-size photos.

Every style saves as PDF and Word with the same layout. Styles with columns or a photo are best for printing and emailing; many online systems in India and the US read single-column résumés without a photo more reliably.
