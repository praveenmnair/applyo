/** Unit checks for the Applyo logic. Run: npm test */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { scanJobPost } from "../src/lib/jobpost.js";
import { keywordFit } from "../src/lib/fit.js";
import { checkResume } from "../src/lib/resumecheck.js";
import { joinBrokenLines, findDateRanges, totalYears } from "../src/lib/text.js";
import { buildDocx, resumeXml } from "../src/lib/docx.js";
import { buildSearchLinks } from "../src/lib/searchlinks.js";
import { unzipSync, strFromU8 } from "fflate";

const fx = (f: string) => readFileSync(new URL(`../test/fixtures/${f}`, import.meta.url), "utf8");
const today = new Date(2026, 11, 23);
const resume = fx("sample-resume.txt");
const job = fx("sample-job.txt");
const tricky = fx("tricky-job.txt");
let n = 0;
const ok = (name: string, fn: () => void) => { fn(); n++; console.log(`ok - ${name}`); };

ok("rejoins bullets a PDF split", () => {
  const { lines, joined } = joinBrokenLines("EXPERIENCE\n• Led a team of 14 agents handling about 2,500\ncontacts a week for an online\nmarketplace.\n• Built a dashboard.");
  assert.equal(joined, 2);
  assert.ok(lines.includes("• Led a team of 14 agents handling about 2,500 contacts a week for an online marketplace."));
});

ok("works out years, counting overlaps once", () => {
  const r = findDateRanges("Apr 2021 – Present\nJun 2018 – Mar 2021\nJul 2016 – May 2018\nJan 2019 - Dec 2019", today);
  assert.equal(r.length, 4);
  assert.equal(totalYears(r), 10.5);
});

ok("sample job: basics and skills from the role only", () => {
  const s = scanJobPost(job, today);
  assert.equal(s.title, "Operations Manager – Customer Experience");
  assert.equal(s.location, "Bengaluru");
  assert.equal(s.years_asked?.min, 7);
  const skills = s.asked_skills.map(a => a.skill);
  for (const k of ["sla management", "csat", "zendesk", "root cause analysis", "excel"]) assert.ok(skills.includes(k), `missing ${k}`);
  assert.equal(s.asked_skills.find(a => a.skill === "six sigma")?.level, "nice");
});

ok("tricky job: intro, benefits and legal text ignored; Java≠JavaScript; account≠Accounting", () => {
  const s = scanJobPost(tricky, today);
  const skills = s.asked_skills.map(a => a.skill);
  assert.ok(skills.includes("client relationship management"));
  assert.ok(!skills.includes("accounting"), "Accounting came from the benefits section");
  assert.ok(!skills.includes("cloud"), "cloud came from the benefits section");
  assert.ok(!skills.includes("java"), "Java matched inside JavaScript");
  assert.ok(skills.includes("javascript"));
  assert.ok(skills.includes("power bi") && skills.includes("sql"));
  assert.deepEqual(s.languages_required, ["German"]);
  assert.ok(s.shift_or_bond_terms.includes("night shifts"));
  assert.equal(s.ai_aimed_text.length, 1);
  assert.equal(s.closing_date?.passed, true);
  assert.equal(s.years_asked?.min, 5);
  assert.equal(s.years_asked?.max, 8);
});

ok("keyword fit on the sample: evidence lines and score", () => {
  const f = keywordFit(resume, job, {}, today);
  const row = (k: string) => f.rows.find(r => r.skill === k);
  assert.equal(row("zendesk")?.status, "covered");
  assert.equal(row("csat")?.status, "missing");
  assert.match(row("first contact resolution")?.resume_line ?? "", /first-contact resolution from 71% to 82%/);
  assert.equal(row("six sigma")?.status, "missing");
  assert.ok(f.experience.resume_years >= 10 && f.experience.resume_years <= 11);
  assert.ok(f.keyword_score > 4 && f.keyword_score < 9, `score ${f.keyword_score}`);
  assert.ok(!f.capped_reason);
});

ok("keyword fit warns on deal-breakers, language, AI text and closed post, and caps", () => {
  const f = keywordFit(resume, tricky, { deal_breakers: ["night shift"], languages: ["English", "Malayalam"] }, today);
  const w = f.warnings.join(" | ");
  assert.match(w, /night shift/);
  assert.match(w, /German/);
  assert.match(w, /aimed at AI/);
  assert.match(w, /closing date/);
  assert.ok(f.keyword_score <= 6);
  // account management in the résumé must not count as Accounting, and vice versa
  assert.ok(!f.rows.some(r => r.skill === "accounting"));
});

ok("ATS check finds the right things", () => {
  const c = checkResume(resume, today);
  const byId = Object.fromEntries(c.checks.map(k => [k.id, k]));
  assert.equal(byId.contact.status, "fail"); // the sample has an email but no phone
  assert.equal(byId.sections.status, "pass");
  assert.ok(c.sections_found.includes("Experience"));
  const weak = checkResume("Jane Doe\njane@x.com +91 98765 43210\nEXPERIENCE\nAnalyst, Foo | Jan 2020 – Present\n• Responsible for reports\n• I helped with audits\nEDUCATION\nB.Sc, Bar, 2019\nSKILLS\nExcel", today);
  assert.ok(weak.checks.some(k => k.id === "weak_openings" && k.status === "warn"));
  assert.ok(weak.checks.some(k => k.id === "first_person"));
});

ok("Word file is a valid .docx with the person's text", () => {
  const bytes = buildDocx(resumeXml({ name: "Meera Joseph", contact: ["Kochi", "meera@example.com"], summary: ["Support lead & coach <8 years>"], experience: [{ title: "Team Lead", employer: "Harbourline", start: "Apr 2021", end: "Present", bullets: ["Lead 14 agents"] }] }), "Meera");
  const files = unzipSync(bytes);
  for (const p of ["[Content_Types].xml", "_rels/.rels", "word/document.xml", "word/styles.xml", "word/_rels/document.xml.rels"]) assert.ok(files[p], p);
  const doc = strFromU8(files["word/document.xml"]);
  assert.match(doc, /Support lead &amp; coach &lt;8 years&gt;/);
  assert.match(doc, /Lead 14 agents/);
  assert.ok(!/<w:tbl>/.test(doc), "no tables");
});

ok("search links", () => {
  const l = buildSearchLinks({ roles: ["Operations Manager"], places: ["Chennai", "Remote"], boards: ["linkedin", "naukri", "indeed"], easy_apply_only: true, posted: "24h", indeed_country: "in" });
  assert.equal(l.length, 6);
  assert.equal(l[0].url, "https://www.linkedin.com/jobs/search/?keywords=Operations+Manager&location=Chennai&f_AL=true&f_TPR=r86400");
  assert.equal(l[1].url, "https://www.naukri.com/operations-manager-jobs-in-chennai?jobAge=1");
  assert.match(l[3].url, /f_WT=2/);
});

console.log(`\n${n} checks passed`);
