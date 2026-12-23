/**
 * Text helpers shared by every Applyo tool.
 * All of it is pure computation on the text the caller sends: nothing is stored or fetched.
 */

const BULLET = /^\s*(?:[-*•●▪◦‣–—>]|\d{1,2}[.)])\s+/;
const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
const DATE_LINE = new RegExp(`(?:${MONTH}\\s*\\d{2,4}|\\b(?:19|20)\\d{2}\\b|present|current|till date|to date)`, "i");

/** Normalises line endings, odd spaces and smart quotes so regexes behave. */
export function clean(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[\u00a0\u2007\u202f\t]/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .replace(/ {2,}/g, " ");
}

export function isHeading(line: string): boolean {
  const t = line.trim();
  if (!t || t.length > 60) return false;
  if (/[.!?;,]$/.test(t)) return false;
  const words = t.split(/\s+/).length;
  if (words > 7) return false;
  // ALL CAPS lines, or Title Case lines ending with a colon, or common section names
  if (/^[A-Z0-9 &/,'()+-]{3,}:?$/.test(t) && /[A-Z]{3}/.test(t)) return true;
  if (/:$/.test(t)) return true;
  return SECTION_WORDS.test(t);
}

const SECTION_WORDS =
  /^(?:professional |career |work )?(?:summary|profile|objective|experience|work history|employment(?: history)?|education|skills|core skills|key skills|technical skills|certifications?|projects?|achievements|key achievements|awards|languages|interests|responsibilities|requirements|qualifications|about (?:us|the (?:role|company|team))|benefits|perks|what you'?ll do|what we offer|who you are|nice to have|preferred qualifications|minimum qualifications|basic qualifications)\b/i;

/**
 * Rebuilds résumé bullets that a PDF split across lines.
 * A line joins the one above when it doesn't start a bullet, a heading or a date line,
 * and the line above doesn't end a sentence.
 */
export function joinBrokenLines(text: string): { lines: string[]; joined: number } {
  const raw = clean(text).split("\n").map(l => l.trim());
  const out: string[] = [];
  let joined = 0;
  for (const line of raw) {
    if (!line) {
      out.push("");
      continue;
    }
    const prev = out.length ? out[out.length - 1] : "";
    const startsNew =
      BULLET.test(line) ||
      isHeading(line) ||
      (DATE_LINE.test(line) && line.length < 90) ||
      /^[A-Z][A-Za-z]+(?: [A-Z][A-Za-z]+)* [|–-] /.test(line);
    const prevEnds = !prev || /[.!?:;]$/.test(prev) || isHeading(prev) || (DATE_LINE.test(prev) && prev.length < 90);
    const continuesLowercase = /^[a-z(&,]/.test(line);
    if (prev && !startsNew && (!prevEnds || continuesLowercase) && !isHeading(prev)) {
      out[out.length - 1] = `${prev} ${line}`;
      joined++;
    } else {
      out.push(line);
    }
  }
  return { lines: out.filter((l, i, a) => l !== "" || (i > 0 && a[i - 1] !== "")), joined };
}

/** Strips a leading bullet mark. */
export function stripBullet(line: string): string {
  return line.replace(BULLET, "").trim();
}

export type JobPart = "intro" | "role" | "nice" | "benefits" | "legal";

export interface JobSection {
  part: JobPart;
  heading: string;
  lines: string[];
}

const INTRO_H = /\b(about (?:us|the company|[a-z0-9 &.]+)|who we are|our (?:mission|story|company|values|culture)|company overview|the company|life at)\b/i;
const NICE_H = /\b(nice[- ]to[- ]have|preferred|bonus|good to have|desirable|plus(?:es)?|added advantage)\b/i;
const ROLE_H =
  /\b(responsibilit|what you'?ll do|what you will do|the role|role overview|about the (?:role|job|position)|job description|key (?:duties|tasks|result)|duties|requirements|qualifications|what we'?re looking for|who you are|skills|must[- ]have|experience|you have|you bring|you will|your impact|day[- ]to[- ]day|job summary|position summary|essential)/i;
const BENEFIT_H = /\b(benefits|perks|what we offer|why join|why you'?ll love|compensation|rewards|we offer)\b/i;
const LEGAL_H = /\b(equal (?:opportunity|employment)|eeo|diversity|accommodation|privacy notice|disclaimer|e-?verify)\b/i;
const LEGAL_LINE =
  /\b(equal opportunity employer|without regard to|race, colou?r|sexual orientation|gender identity|veteran status|reasonable accommodation|e-?verify|we do not discriminate)\b/i;

/**
 * Splits a job post into its parts. Only "role" and "nice" lines count for skills;
 * company introduction, benefits and legal text never become keywords or gaps.
 */
export function splitJobPost(text: string): JobSection[] {
  const lines = clean(text).split("\n").map(l => l.trim()).filter(Boolean);
  const sections: JobSection[] = [];
  let current: JobSection = { part: "intro", heading: "", lines: [] };
  let sawRoleHeading = false;
  for (const line of lines) {
    if (isHeading(line) || (line.length < 70 && /:$/.test(line))) {
      let part: JobPart | null = null;
      if (LEGAL_H.test(line)) part = "legal";
      else if (BENEFIT_H.test(line)) part = "benefits";
      else if (NICE_H.test(line)) part = "nice";
      else if (ROLE_H.test(line)) part = "role";
      else if (INTRO_H.test(line)) part = "intro";
      if (part) {
        if (current.lines.length || current.heading) sections.push(current);
        current = { part, heading: line.replace(/:$/, ""), lines: [] };
        if (part === "role" || part === "nice") sawRoleHeading = true;
        continue;
      }
    }
    current.lines.push(line);
  }
  if (current.lines.length || current.heading) sections.push(current);

  // A post with no recognisable role heading: treat everything as role text, minus legal lines.
  if (!sawRoleHeading) {
    return [
      { part: "role" as JobPart, heading: "", lines: lines.filter(l => !LEGAL_LINE.test(l)) },
      { part: "legal" as JobPart, heading: "", lines: lines.filter(l => LEGAL_LINE.test(l)) }
    ].filter(s => s.lines.length);
  }
  // Legal sentences sometimes sit inside other sections
  for (const s of sections) {
    if (s.part === "role" || s.part === "nice") s.lines = s.lines.filter(l => !LEGAL_LINE.test(l));
  }
  return sections;
}

export function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Whole-word, case-insensitive test. Works for terms with symbols (C++, C#, .NET, Power BI)
 * because the boundaries are "not a letter or digit" rather than \b.
 */
export function termRegex(term: string): RegExp {
  const body = escapeRegex(term.toLowerCase()).replace(/\\ |\s+/g, "[\\s\\-/]+");
  // Allow a plural ("rollout" matches "rollouts"), never a longer word ("Java" never matches "JavaScript")
  const plural = /[a-z]$/.test(term) && !/s$/.test(term) ? "(?:e?s)?" : "";
  return new RegExp(`(?<![a-z0-9+#])${body}${plural}(?![a-z0-9+#]|\\.[a-z0-9])`, "i");
}

export function hasTerm(text: string, term: string): boolean {
  return termRegex(term).test(text);
}

export function shorten(s: string, max = 170): string {
  const t = s.trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

export function words(text: string): number {
  return (text.match(/[A-Za-z0-9][A-Za-z0-9'’+#.-]*/g) ?? []).length;
}

const MONTHS: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };

/** Finds date ranges such as "Jun 2022 – Present", "2014 - 2022" or "06/2016 to 05/2022". */
export function findDateRanges(text: string, now = new Date()): { start: Date; end: Date; raw: string }[] {
  const d = "(?:(?:(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?|(\\d{1,2})[/.-])\\s*)?((?:19|20)\\d{2})";
  const re = new RegExp(`${d}\\s*(?:-|–|—|to|till|until)\\s*(?:${d}|(present|current|now|till date|to date|date))`, "gi");
  const out: { start: Date; end: Date; raw: string }[] = [];
  for (const m of clean(text).matchAll(re)) {
    const start = toDate(m[1], m[2], m[3], 0);
    let end = m[7] ? now : toDate(m[4], m[5], m[6], 11);
    if (end && end > now) end = now;
    if (start && end && end >= start && start <= now) out.push({ start, end, raw: m[0] });
  }
  return out;
}

function toDate(mon: string | undefined, num: string | undefined, year: string | undefined, fallbackMonth: number): Date | null {
  if (!year) return null;
  let month = fallbackMonth;
  if (mon) month = MONTHS[mon.slice(0, 3).toLowerCase()] ?? fallbackMonth;
  else if (num && Number(num) >= 1 && Number(num) <= 12) month = Number(num) - 1;
  return new Date(Number(year), month, 1);
}

/** Date ranges from work sections only: education, projects, certifications and achievements are left out. */
export function workDateRanges(text: string, now = new Date()): { start: Date; end: Date; raw: string }[] {
  const lines = clean(text).split("\n");
  const out: { start: Date; end: Date; raw: string }[] = [];
  let skip = false;
  let buf: string[] = [];
  const flush = () => {
    if (!skip && buf.length) out.push(...findDateRanges(buf.join("\n"), now));
    buf = [];
  };
  for (const line of lines) {
    const t = line.trim();
    if (isHeading(t)) {
      const h = t.replace(/[:\s]+$/, "").toLowerCase();
      if (/(education|academic|qualification|certific|course|training|project|achievement|award|accomplishment|interest|publication|volunteer)/.test(h)) {
        flush();
        skip = true;
        continue;
      }
      if (/(experience|employment|work history|career history|professional)/.test(h)) {
        flush();
        skip = false;
        continue;
      }
    }
    // Ranges inside long prose ("from June 2020 to June 2021") describe results, not jobs
    if (t.length <= 140) buf.push(t);
  }
  flush();
  return out;
}

/** Total years covered by the date ranges, counting overlapping roles once. */
export function totalYears(ranges: { start: Date; end: Date }[]): number {
  if (!ranges.length) return 0;
  const sorted = [...ranges].sort((a, b) => a.start.getTime() - b.start.getTime());
  let months = 0;
  let curStart = sorted[0].start;
  let curEnd = sorted[0].end;
  const span = (a: Date, b: Date) => (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()) + 1;
  for (const r of sorted.slice(1)) {
    if (r.start <= curEnd) {
      if (r.end > curEnd) curEnd = r.end;
    } else {
      months += span(curStart, curEnd);
      curStart = r.start;
      curEnd = r.end;
    }
  }
  months += span(curStart, curEnd);
  return Math.round((months / 12) * 10) / 10;
}
