/**
 * ATS readiness check for a résumé's text: things applicant tracking systems and recruiters trip on.
 * Every finding says how to fix it. It never rewrites the résumé or adds facts.
 */
import { joinBrokenLines, stripBullet, isHeading, words, findDateRanges, workDateRanges, totalYears, clean, shorten } from "./text.js";

export interface Check {
  id: string;
  status: "pass" | "warn" | "fail";
  finding: string;
  fix?: string;
  examples?: string[];
}

export interface ResumeCheck {
  score: number;
  word_count: number;
  bullet_count: number;
  bullets_with_numbers_percent: number;
  years_from_dates: number;
  sections_found: string[];
  checks: Check[];
}

const SECTIONS: [string, RegExp][] = [
  ["Summary", /^(?:professional |career )?(?:summary|profile|objective|about me)\b/i],
  ["Experience", /^(?:professional |work )?(?:experience|employment(?: history)?|work history|career history)\b/i],
  ["Education", /^(?:education|academic|qualifications)\b/i],
  ["Skills", /^(?:core |key |technical )?(?:skills|competencies|expertise|areas of expertise)\b/i],
  ["Certifications", /^(?:certifications?|licen[cs]es|courses|training)\b/i],
  ["Projects", /^(?:projects?|key projects)\b/i],
  ["Achievements", /^(?:key )?(?:achievements|accomplishments|awards)\b/i]
];

const WEAK = [
  "responsible for", "duties included", "worked on", "helped with", "helped to", "assisted in", "involved in",
  "tasked with", "in charge of", "participated in", "handled various"
];

const BUZZ = ["hard-working", "hardworking", "team player", "go-getter", "self-starter", "results-driven", "detail-oriented", "dynamic", "synergy", "think outside the box", "passionate"];

export function checkResume(resumeText: string, today = new Date()): ResumeCheck {
  const text = clean(resumeText);
  const { lines, joined } = joinBrokenLines(text);
  const nonEmpty = lines.filter(Boolean);
  const checks: Check[] = [];

  // Contact details
  const email = /[\w.+-]+@[\w-]+\.[\w.]+/.test(text);
  const phone = /(?:\+?\d[\d\s-]{8,}\d)/.test(text);
  const linkedin = /linkedin\.com\/in\//i.test(text);
  checks.push(
    email && phone
      ? { id: "contact", status: linkedin ? "pass" : "warn", finding: linkedin ? "Email, phone and LinkedIn are there." : "Email and phone are there; no LinkedIn link.", ...(linkedin ? {} : { fix: "Add your LinkedIn profile link to the contact line." }) }
      : { id: "contact", status: "fail", finding: `Missing ${[!email && "an email address", !phone && "a phone number"].filter(Boolean).join(" and ")}.`, fix: "Put your email and phone in plain text at the top, not in a header, footer or image." }
  );

  // Sections
  const found = SECTIONS.filter(([, re]) => nonEmpty.some(l => isHeading(l) && re.test(l.replace(/[:\s]+$/, "")))).map(([n]) => n);
  const missingCore = ["Experience", "Education", "Skills"].filter(s => !found.includes(s));
  checks.push(
    missingCore.length
      ? { id: "sections", status: missingCore.includes("Experience") ? "fail" : "warn", finding: `No clear ${missingCore.join(", ")} heading found.`, fix: "Use standard headings ATS systems look for: Summary, Experience, Education, Skills, Certifications." }
      : { id: "sections", status: "pass", finding: `Standard headings found: ${found.join(", ")}.` }
  );

  // Length
  const wc = words(text);
  checks.push(
    wc < 300
      ? { id: "length", status: "warn", finding: `About ${wc} words, which is short.`, fix: "Most experienced résumés run 450 to 1,000 words. Add results to your recent roles, if you have them." }
      : wc > 1300
        ? { id: "length", status: "warn", finding: `About ${wc} words, which is long.`, fix: "Aim for two pages: cut older roles to 2 or 3 lines and drop duties that don't show results." }
        : { id: "length", status: "pass", finding: `About ${wc} words, a good length.` }
  );

  // Bullets: numbers and weak openings
  const bullets = nonEmpty.filter(l => /^\s*(?:[-*•●▪◦‣–>]|\d{1,2}[.)])\s+/.test(l) || (l.length > 60 && !isHeading(l))).map(stripBullet);
  const withNumbers = bullets.filter(b => /\d/.test(b.replace(/\b(?:19|20)\d{2}\b/g, "")));
  const pct = bullets.length ? Math.round((withNumbers.length / bullets.length) * 100) : 0;
  checks.push(
    pct >= 35
      ? { id: "results", status: "pass", finding: `${pct}% of bullets show a number (team size, %, time, money).` }
      : { id: "results", status: "warn", finding: `Only ${pct}% of bullets show a number.`, fix: "Where it's true, add the size or result: how many people, clients, %, hours or money. Never guess a number." }
  );

  const weak = bullets.filter(b => WEAK.some(w => b.toLowerCase().startsWith(w) || b.toLowerCase().includes(` ${w} `)));
  if (weak.length)
    checks.push({ id: "weak_openings", status: "warn", finding: `${weak.length} bullet(s) start with duty words like "responsible for".`, fix: "Start with what you did: Led, Built, Cut, Launched, Trained, Improved.", examples: weak.slice(0, 3).map(b => shorten(b, 120)) });
  else checks.push({ id: "weak_openings", status: "pass", finding: "Bullets start with action words." });

  const longB = bullets.filter(b => words(b) > 40);
  if (longB.length) checks.push({ id: "long_bullets", status: "warn", finding: `${longB.length} bullet(s) run past 40 words.`, fix: "Split them or cut to one result per bullet; recruiters skim.", examples: longB.slice(0, 2).map(b => shorten(b, 120)) });

  // First person and buzzwords
  const firstPerson = bullets.filter(b => /\b(I|my|me)\b/.test(b));
  if (firstPerson.length) checks.push({ id: "first_person", status: "warn", finding: `${firstPerson.length} bullet(s) use "I" or "my".`, fix: "Drop the pronoun: \"Led a team of 12\", not \"I led a team of 12\"." });
  const buzz = BUZZ.filter(b => new RegExp(`\\b${b}\\b`, "i").test(text));
  if (buzz.length) checks.push({ id: "buzzwords", status: "warn", finding: `Generic words: ${buzz.join(", ")}.`, fix: "Replace each with a fact that shows it." });

  // Dates
  const ranges = findDateRanges(text, today);
  if (!ranges.length) checks.push({ id: "dates", status: "warn", finding: "No date ranges found.", fix: "Give each role a start and end, like \"Jun 2022 – Present\"." });
  else {
    const styles = new Set(ranges.map(r => (/[a-z]/i.test(r.raw.slice(0, 4)) ? "month-name" : /\d{1,2}[/.-]\d{4}/.test(r.raw) ? "numeric" : "year-only")));
    checks.push(styles.size > 1 ? { id: "dates", status: "warn", finding: "Dates are written in more than one style.", fix: "Pick one style for every role, such as \"Jun 2022 – Present\"." } : { id: "dates", status: "pass", finding: "Dates are written in one style." });
  }

  // Layout signals in the text that suggest tables or columns
  const pipes = nonEmpty.filter(l => (l.match(/\|/g) ?? []).length >= 3).length;
  const tabs = (resumeText.match(/\t/g) ?? []).length;
  if (pipes > 3 || tabs > 20)
    checks.push({ id: "layout", status: "warn", finding: "The text looks like it came from tables or columns.", fix: "ATS systems read one column best. Use a single-column layout with no tables, text boxes or images." });
  if (joined > 5)
    checks.push({ id: "broken_lines", status: "warn", finding: `${joined} lines looked split mid-sentence, which happens when a PDF is copied.`, fix: "Some ATS systems read PDFs the same way. A Word (.docx) copy avoids it." });

  // Special characters that ATS parsers often drop
  const odd = text.match(/[\u2605\u2606\u2713\u2714\u2716\u27a4\u25ba\u25b6\u2794\u{1F300}-\u{1FAFF}]/gu);
  if (odd?.length) checks.push({ id: "symbols", status: "warn", finding: "Uses icons or emoji, which ATS systems may drop or garble.", fix: "Use plain bullets (•) and text labels." });

  const weights = { pass: 1, warn: 0.5, fail: 0 } as const;
  const score = Math.round((checks.reduce((s, c) => s + weights[c.status], 0) / checks.length) * 100) / 10;

  return {
    score,
    word_count: wc,
    bullet_count: bullets.length,
    bullets_with_numbers_percent: pct,
    years_from_dates: totalYears(workDateRanges(text, today)),
    sections_found: found,
    checks
  };
}
