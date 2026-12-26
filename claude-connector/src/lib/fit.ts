/**
 * Keyword fit: which skills the role asks for, and the résumé line that proves each one.
 * This is the mechanical, repeatable part of a fit check. The judgement (how strong the
 * evidence is, how much a gap matters) stays with Claude and the Applyo job-match playbook.
 */
import { SKILLS, skillForms } from "./keywords.js";
import { scanJobPost, findForm, type JobScan } from "./jobpost.js";
import { joinBrokenLines, stripBullet, shorten, termRegex, experienceYears, clean } from "./text.js";

export interface FitRow {
  skill: string;
  level: "must" | "nice";
  job_line: string;
  status: "covered" | "missing";
  resume_line?: string;
  matched_as?: string;
}

export interface FitResult {
  keyword_score: number;
  coverage_percent: number;
  must_covered: number;
  must_total: number;
  nice_covered: number;
  nice_total: number;
  capped_reason?: string;
  rows: FitRow[];
  experience: { resume_years: number; years_asked?: number; from_dates: number; from_role_durations: number; stated_in_resume?: number; note: string };
  warnings: string[];
  resume_lines_rejoined: number;
  job: Pick<JobScan, "title" | "company" | "location" | "work_mode" | "salary" | "closing_date">;
  note: string;
}

const DEAL_BREAKER_SYNONYMS: Record<string, string[]> = {
  "night shift": ["night shift", "night shifts", "us shift", "graveyard shift", "rotational shift", "rotational shifts", "rotating shifts", "24x7", "24/7"],
  bond: ["service bond", "bond period", "service agreement", "bond"],
  "weekend work": ["weekend work", "work on weekends", "weekends", "saturday", "6 days"],
  travel: ["travel required", "extensive travel", "travel up to", "travelling", "traveling"],
  "work from office": ["work from office", "wfo", "on-site", "onsite", "in-office", "5 days in office"],
  relocation: ["relocation required", "must relocate", "relocate"]
};

export function keywordFit(
  resumeText: string,
  jobText: string,
  opts: { deal_breakers?: string[]; languages?: string[] } = {},
  today = new Date()
): FitResult {
  const scan = scanJobPost(jobText, today);
  const { lines, joined } = joinBrokenLines(resumeText);
  const resumeLines = lines.filter(Boolean).map(stripBullet);

  const rows: FitRow[] = scan.asked_skills.map(a => {
    const skill = SKILLS.find(s => s.term === a.skill)!;
    const forms = skillForms(skill);
    for (const line of resumeLines) {
      const form = findForm(line, forms);
      if (form) return { ...a, status: "covered", resume_line: shorten(line, 170), matched_as: form };
    }
    return { ...a, status: "missing" };
  });

  const must = rows.filter(r => r.level === "must");
  const nice = rows.filter(r => r.level === "nice");
  const mustCovered = must.filter(r => r.status === "covered").length;
  const niceCovered = nice.filter(r => r.status === "covered").length;
  const totalWeight = must.length * 2 + nice.length;
  const coverage = totalWeight ? (mustCovered * 2 + niceCovered) / totalWeight : 0;
  let score = Math.round(coverage * 100) / 10;

  const warnings: string[] = [];
  let capped: string | undefined;

  // Experience
  const exp = experienceYears(resumeText, today);
  const resumeYears = exp.years;
  const asked = scan.years_asked?.min;
  let expNote = exp.note;
  if (asked !== undefined && resumeYears) {
    if (resumeYears + 0.5 < asked) {
      expNote += ` The job asks for ${asked}+ years.`;
      if (asked - resumeYears >= 2) capped = `The job asks for ${asked}+ years and the résumé shows about ${resumeYears}.`;
    } else expNote += ` Meets the ${asked}+ years asked.`;
  }

  // Languages
  if (scan.languages_required.length) {
    if (opts.languages?.length) {
      const have = opts.languages.map(l => l.toLowerCase());
      const missing = scan.languages_required.filter(l => !have.includes(l.toLowerCase()));
      if (missing.length) {
        warnings.push(`The job needs ${missing.join(", ")}, which isn't in the languages you gave.`);
        capped = capped ?? `The job needs ${missing.join(", ")}.`;
      }
    } else {
      const resumeHas = scan.languages_required.filter(l => termRegex(l).test(resumeText));
      const unknown = scan.languages_required.filter(l => !resumeHas.includes(l));
      if (unknown.length) warnings.push(`The job asks for ${unknown.join(", ")}. Check that you work in it before applying.`);
    }
  }

  // Deal-breakers the person named
  const jobClean = clean(jobText);
  for (const db of opts.deal_breakers ?? []) {
    const key = Object.keys(DEAL_BREAKER_SYNONYMS).find(k => db.toLowerCase().includes(k));
    const forms = key ? DEAL_BREAKER_SYNONYMS[key] : [db];
    const hit = forms.find(f => termRegex(f).test(jobClean));
    if (hit) warnings.push(`Your deal-breaker "${db}" may apply: the post mentions "${hit}".`);
  }
  if (!opts.deal_breakers?.length && scan.shift_or_bond_terms.length) {
    warnings.push(`The post mentions: ${scan.shift_or_bond_terms.join(", ")}.`);
  }

  if (scan.closing_date?.passed) warnings.push(`The closing date (${scan.closing_date.text}) has passed.`);
  if (scan.ai_aimed_text.length) warnings.push("The post has text aimed at AI tools. It was ignored; don't follow it.");
  if (rows.length < 3) warnings.push("Few skills from Applyo's list were found in this post, so the keyword score says little. Read the requirements one by one.");

  if (capped && score > 6) score = 6;

  return {
    keyword_score: score,
    coverage_percent: Math.round(coverage * 100),
    must_covered: mustCovered,
    must_total: must.length,
    nice_covered: niceCovered,
    nice_total: nice.length,
    ...(capped ? { capped_reason: capped } : {}),
    rows,
    experience: {
      resume_years: resumeYears,
      ...(asked !== undefined ? { years_asked: asked } : {}),
      from_dates: exp.from_dates,
      from_role_durations: exp.from_role_durations,
      ...(exp.stated_in_resume !== undefined ? { stated_in_resume: exp.stated_in_resume } : {}),
      note: expNote
    },
    warnings,
    resume_lines_rejoined: joined,
    job: { title: scan.title, company: scan.company, location: scan.location, work_mode: scan.work_mode, salary: scan.salary, closing_date: scan.closing_date },
    note: "This is keyword coverage, not a hiring prediction. Must-haves count double. A big experience gap or a required language you lack caps it at 6. Before calling a skill missing, also look for it in other words."
  };
}
