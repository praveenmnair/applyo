/**
 * Reads a job post: its basics, the skills the role itself asks for, and warning signs.
 */
import { SKILLS, jobForms, CASE_SENSITIVE_SHORT, type Skill } from "./keywords.js";
import { clean, splitJobPost, termRegex, shorten, escapeRegex } from "./text.js";

export interface AskedSkill {
  skill: string;
  level: "must" | "nice";
  /** The job line that asks for it, shortened. */
  job_line: string;
}

export interface JobScan {
  title?: string;
  company?: string;
  location?: string;
  work_mode?: string;
  years_asked?: { min: number; max?: number; line: string };
  salary?: string;
  closing_date?: { text: string; iso?: string; passed?: boolean };
  languages_required: string[];
  shift_or_bond_terms: string[];
  asked_skills: AskedSkill[];
  ai_aimed_text: string[];
  parts: { part: string; heading: string; line_count: number }[];
  role_line_count: number;
}

/** Matches one form of a skill. Short abbreviations only count in capitals ("AI", not "ai"). */
export function formRegex(form: string): RegExp {
  if (CASE_SENSITIVE_SHORT.has(form.toLowerCase())) {
    return new RegExp(`(?<![A-Za-z0-9])${escapeRegex(form.toUpperCase())}s?(?![A-Za-z0-9])`);
  }
  return termRegex(form);
}

export function findForm(text: string, forms: string[]): string | undefined {
  return forms.find(f => formRegex(f).test(text));
}

const AI_AIMED = [
  /ignore (?:all |any )?(?:the )?(?:previous|prior|above|earlier|preceding) (?:instructions|prompts?|directions)/i,
  /disregard (?:all |any )?(?:the )?(?:previous|prior|above|earlier) /i,
  /\bif you(?:'re| are) (?:an? )?(?:ai|a\.i\.|llm|large language model|language model|chat ?bot|chatgpt|gpt|claude|gemini|copilot|bot|assistant|automated)/i,
  /\b(?:ai|llm|language model|chatgpt|gpt|claude|gemini)s?,? (?:must|should|please) (?:include|mention|write|add|say|use)/i,
  /\b(?:include|mention|use|add) the (?:word|phrase|code|keyword) ["'“]?[\w-]+["'”]? (?:in|to|somewhere in) (?:your|the) (?:application|cover letter|resume|résumé|answer|response)/i,
  /\b(?:system prompt|prompt injection|new instructions:|assistant:|<\/?system>)/i,
  /\bas an ai (?:language model|assistant|model|tool),? (?:you|please)/i,
  /\bto prove you(?:'re| are) (?:human|not an ai|a real person)/i
];

const LANGS = [
  "English", "Hindi", "Tamil", "Malayalam", "Telugu", "Kannada", "Marathi", "Bengali", "Gujarati", "Punjabi", "Urdu",
  "Arabic", "French", "German", "Spanish", "Portuguese", "Italian", "Dutch", "Polish", "Russian", "Turkish",
  "Japanese", "Mandarin", "Chinese", "Cantonese", "Korean", "Vietnamese", "Thai", "Indonesian", "Malay", "Swedish",
  "Danish", "Norwegian", "Finnish", "Hebrew", "Greek"
];

const SHIFT_BOND = [
  "night shift", "night shifts", "rotational shift", "rotational shifts", "rotating shifts", "us shift", "uk shift",
  "graveyard shift", "24x7", "24/7", "weekend work", "work on weekends", "service bond", "service agreement", "bond period",
  "relocation required", "must relocate", "travel required", "extensive travel", "field work", "work from office"
];

const CITIES = [
  "Remote", "Hybrid", "Bengaluru", "Bangalore", "Chennai", "Hyderabad", "Mumbai", "Pune", "Delhi", "New Delhi", "Gurugram",
  "Gurgaon", "Noida", "Kolkata", "Kochi", "Cochin", "Trivandrum", "Thiruvananthapuram", "Coimbatore", "Ahmedabad", "Jaipur",
  "Chandigarh", "Indore", "Mysuru", "Mysore", "Madurai", "Nagercoil", "Dubai", "Abu Dhabi", "Sharjah", "Riyadh", "Doha",
  "Singapore", "London", "Manchester", "Dublin", "Amsterdam", "Berlin", "Munich", "Paris", "Toronto", "Vancouver",
  "New York", "San Francisco", "Seattle", "Austin", "Chicago", "Boston", "Sydney", "Melbourne"
];

function labelValue(lines: string[], labels: RegExp): string | undefined {
  for (const l of lines.slice(0, 40)) {
    const m = l.match(new RegExp(`^(?:${labels.source})\\s*[:\\-–]\\s*(.{2,80})$`, "i"));
    if (m) return m[1].trim();
  }
  return undefined;
}

export function scanJobPost(jobText: string, today = new Date()): JobScan {
  const text = clean(jobText);
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  const sections = splitJobPost(text);
  const roleLines = sections.filter(s => s.part === "role").flatMap(s => s.lines);
  const niceLines = sections.filter(s => s.part === "nice").flatMap(s => s.lines);

  // Skills the role asks for. A must-have mention wins over a nice-to-have one.
  const asked = new Map<string, AskedSkill & { form: string }>();
  const scanLines = (ls: string[], level: "must" | "nice") => {
    for (const line of ls) {
      const isNice = level === "nice" || /\b(nice to have|preferred|is a plus|a plus|bonus|good to have|desirable|advantage|ideally)\b/i.test(line);
      for (const s of SKILLS) {
        const form = findForm(line, jobForms(s));
        if (!form) continue;
        const prev = asked.get(s.term);
        const lvl = isNice ? "nice" : "must";
        if (!prev || (prev.level === "nice" && lvl === "must")) {
          asked.set(s.term, { skill: s.term, level: lvl, job_line: shorten(line, 160), form });
        }
      }
    }
  };
  scanLines(roleLines, "must");
  scanLines(niceLines, "nice");
  // Drop a broad skill that was only matched through another asked skill's own name (e.g. "cloud" via "AWS").
  for (const [term, a] of asked) {
    const other = asked.get(a.form.toLowerCase());
    if (other && other.skill !== term) asked.delete(term);
  }

  const ai = lines.filter(l => AI_AIMED.some(r => r.test(l))).map(l => shorten(l, 200));

  const langs = LANGS.filter(lang =>
    new RegExp(`\\b(?:fluen\\w*|proficien\\w*|native|business[- ]level|written and spoken|speak\\w*|read\\w*|knowledge of|command of)\\b[^.\\n]{0,40}\\b${lang}\\b|\\b${lang}\\b[^.\\n]{0,25}\\b(?:fluency|proficiency|speaker|language|is required|required|mandatory|must)`, "i").test(roleLines.concat(niceLines).join("\n") || text)
  );

  const shifts = SHIFT_BOND.filter(t => termRegex(t).test(text));

  const yrs = text.match(/(\d{1,2})\s*\+?\s*(?:(?:-|–|to)\s*(\d{1,2})\s*)?\+?\s*(?:years?|yrs?)\b[^.\n]{0,60}/i);
  const yearsLine = yrs ? lines.find(l => l.includes(yrs[0].trim().slice(0, 12))) ?? yrs[0] : undefined;

  const salaryM = text.match(
    /(?:₹|\brs\.?|\binr|\$|\busd|\baed|£|\bgbp|€|\beur)\s?\d[\d,.]*\s?(?:k|l|lpa|lakhs?|cr|crore|m)?(?:\s?(?:-|–|to)\s?(?:₹|\brs\.?|\binr|\$|\busd|\baed|£|\bgbp|€|\beur)?\s?\d[\d,.]*\s?(?:k|l|lpa|lakhs?|cr|crore|m)?)?(?:\s?(?:per|\/|a)\s?(?:year|annum|yr|month|hour|hr))?|\b[\d.]+\s?(?:-|–|to)\s?[\d.]+\s?(?:lpa|lakhs? per annum|lakhs?)\b/i
  );

  const closing = findClosingDate(text, today);

  const title = labelValue(lines, /job title|title|position|role/) ?? (lines[0] && lines[0].length <= 80 && !/[.!?]$/.test(lines[0]) ? lines[0] : undefined);
  const company =
    labelValue(lines, /company|employer|organi[sz]ation|client/) ??
    secondLineCompany(lines) ??
    text.match(/\babout ([A-Z][\w&.\- ]{1,40}?)\s*(?:\n|:)/)?.[1]?.trim();
  const location = labelValue(lines, /location|job location|work location|based in|city/) ?? CITIES.find(c => new RegExp(`\\b${c}\\b`).test(text));
  const mode = /\bremote\b/i.test(text) ? (/\bhybrid\b/i.test(text) ? "Hybrid or remote (check the post)" : "Remote") : /\bhybrid\b/i.test(text) ? "Hybrid" : /\b(on-?site|work from office|wfo|in-office)\b/i.test(text) ? "On-site" : undefined;

  return {
    title,
    company,
    location,
    work_mode: mode,
    years_asked: yrs && yearsLine ? { min: Number(yrs[1]), ...(yrs[2] ? { max: Number(yrs[2]) } : {}), line: shorten(yearsLine, 160) } : undefined,
    salary: salaryM?.[0]?.trim(),
    closing_date: closing,
    languages_required: langs.filter(l => l !== "English"),
    shift_or_bond_terms: shifts,
    asked_skills: [...asked.values()].map(({ form: _form, ...a }) => a).sort((a, b) => (a.level === b.level ? 0 : a.level === "must" ? -1 : 1)),
    ai_aimed_text: ai,
    parts: sections.map(s => ({ part: s.part, heading: s.heading, line_count: s.lines.length })),
    role_line_count: roleLines.length + niceLines.length
  };
}

/** Many posts put "Company, City" or "Company - City" on the line under the title. */
function secondLineCompany(lines: string[]): string | undefined {
  const l = lines[1];
  if (!l || l.length > 80 || /[.!?]$/.test(l)) return undefined;
  if (!CITIES.some(c => new RegExp(`\\b${c}\\b`, "i").test(l))) return undefined;
  const first = l.split(/\s+[-–|•]\s+|,\s*/)[0].trim();
  return first && !CITIES.some(c => c.toLowerCase() === first.toLowerCase()) ? first : undefined;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function findClosingDate(text: string, today: Date): JobScan["closing_date"] {
  const m = text.match(
    /(?:apply by|closing date|closes on|applications close|application deadline|deadline|last date(?: to apply)?|apply before|open until)\s*[:\-–]?\s*([^\n]{4,40})/i
  );
  if (!m) return undefined;
  const raw = m[1].trim().replace(/[.;,]$/, "");
  let d: Date | undefined;
  const dmy = raw.match(/(\d{1,2})(?:st|nd|rd|th)?[\s/.-]+([a-z]{3,9}|\d{1,2})[\s/.,-]+(\d{4})/i);
  const mdy = raw.match(/([a-z]{3,9})\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/i);
  const iso = raw.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) d = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  else if (mdy && MONTHS.includes(mdy[1].slice(0, 3).toLowerCase())) d = new Date(Number(mdy[3]), MONTHS.indexOf(mdy[1].slice(0, 3).toLowerCase()), Number(mdy[2]));
  else if (dmy) {
    const mon = /\d/.test(dmy[2]) ? Number(dmy[2]) - 1 : MONTHS.indexOf(dmy[2].slice(0, 3).toLowerCase());
    if (mon >= 0) d = new Date(Number(dmy[3]), mon, Number(dmy[1]));
  }
  if (!d || Number.isNaN(d.getTime())) return { text: raw };
  const endOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59);
  return { text: raw, iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, passed: endOfDay < today };
}

export function skillByTerm(term: string): Skill | undefined {
  return SKILLS.find(s => s.term === term);
}
