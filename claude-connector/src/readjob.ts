/**
 * GET /read-job?url=<job link>  — reads one public job posting for the Applyo web app.
 *
 * Privacy: only the job link comes in. No résumé or profile data is ever sent here.
 * Nothing is stored or logged; the answer goes straight back to the browser that asked.
 *
 * Safety (so this can't be used as an open proxy):
 *  - only https links on ordinary public host names (no IP addresses, no localhost or internal names, no custom ports)
 *  - only browser calls from Applyo's own pages (CORS allow-list); other origins get 403
 *    (opening the address directly in a tab also works, so anyone can check what it returns)
 *  - robots.txt is respected for the honest user agent below
 *  - redirects are followed by hand (at most 4), and every hop is checked again
 *  - 8 second time limit, 2 MB size limit, HTML pages only
 *  - a small per-visitor rate limit kept only in memory
 *  - only the job's details come back (title, company, place, salary, description text), never the raw page
 */

export const READER_UA = "ApplyoJobReader/1.0 (+https://praveenmnair.github.io/applyo/)";
const UA_TOKEN = "applyojobreader";
const MAX_BYTES = 2 * 1024 * 1024;
const TIMEOUT_MS = 8000;
const MAX_REDIRECTS = 4;
const DESC_MAX = 12000;

const ORIGIN_OK = [
  /^https:\/\/praveenmnair\.github\.io$/,
  /^https:\/\/([a-z0-9-]+\.)*claudeusercontent\.com$/,
  /^https:\/\/([a-z0-9-]+\.)?claude\.ai$/,
  /^https:\/\/([a-z0-9-]+\.)?claude\.site$/,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
];
export const originAllowed = (o: string | null) => !!o && ORIGIN_OK.some((re) => re.test(o));

/** Sites that only show jobs after a sign-in: answered at once, without fetching. */
const SIGN_IN_ONLY = [/(^|\.)linkedin\.com$/, /(^|\.)lnkd\.in$/, /(^|\.)glassdoor\.[a-z.]+$/];

export interface ReadJob {
  title: string;
  company: string;
  location: string;
  remote: boolean;
  salary: string;
  posted: string;
  closes: string;
  type: string;
  experience: string;
  skills: string;
  description: string;
  url: string;
}
export type ReadResult =
  | { ok: true; source: "jsonld" | "page"; job: ReadJob }
  | { ok: false; reason: "bad_url" | "signin" | "robots" | "blocked" | "not_found" | "not_html" | "too_big" | "timeout" | "empty" | "rate" | "error"; site?: string };

/* ---------------- link checks ---------------- */

export function checkUrl(raw: string): URL | null {
  let u: URL;
  try { u = new URL(String(raw).trim()); } catch { return null; }
  if (u.protocol !== "https:") return null;
  if (u.username || u.password) return null;
  if (u.port && u.port !== "443") return null;
  const h = u.hostname.toLowerCase().replace(/\.$/, "");
  if (!h.includes(".")) return null; // single-label names
  if (/^[\d.]+$/.test(h) || h.includes(":") || h.startsWith("[")) return null; // IP literals
  if (/(^|\.)(localhost|local|internal|intranet|lan|home|corp|localdomain|arpa|test|invalid|example)$/.test(h)) return null;
  if (/(^|\.)workers\.dev$/.test(h)) return null; // never call workers, ourselves included
  if (!/^[a-z0-9.-]+$/.test(h)) return null; // punycode is fine, raw unicode is turned into it by URL()
  u.hash = "";
  return u;
}

/* ---------------- robots.txt (RFC 9309) ---------------- */

const robotsCache = new Map<string, { at: number; rules: Rule[] | "all" | "none" }>();
interface Rule { allow: boolean; path: string }

export function parseRobots(txt: string): Rule[] {
  const groups: { agents: string[]; rules: Rule[] }[] = [];
  let cur: { agents: string[]; rules: Rule[] } | null = null;
  let lastWasAgent = false;
  for (const line of txt.split(/\r?\n/)) {
    const l = line.replace(/#.*/, "").trim();
    const m = l.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const key = m[1].toLowerCase(), val = m[2].trim();
    if (key === "user-agent") {
      if (!cur || !lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else if ((key === "allow" || key === "disallow") && cur) {
      lastWasAgent = false;
      if (val) cur.rules.push({ allow: key === "allow", path: val });
    } else lastWasAgent = false;
  }
  const mine = groups.filter((g) => g.agents.some((a) => a !== "*" && UA_TOKEN.includes(a.replace(/\/.*/, ""))));
  const use = mine.length ? mine : groups.filter((g) => g.agents.includes("*"));
  return use.flatMap((g) => g.rules);
}

function ruleMatches(path: string, target: string): number {
  const end = path.endsWith("$");
  const p = end ? path.slice(0, -1) : path;
  const re = new RegExp("^" + p.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + (end ? "$" : ""));
  return re.test(target) ? p.length : -1;
}
export function robotsAllows(rules: Rule[], target: string): boolean {
  let best = -1, allow = true;
  for (const r of rules) {
    const len = ruleMatches(r.path, target);
    if (len > best || (len === best && r.allow)) { if (len >= 0) { best = len; allow = r.allow; } }
  }
  return allow;
}

async function robotsOk(u: URL): Promise<boolean> {
  const key = u.origin;
  let entry = robotsCache.get(key);
  if (!entry || Date.now() - entry.at > 30 * 60 * 1000) {
    let rules: Rule[] | "all" | "none" = "all";
    try {
      const r = await fetch(`${u.origin}/robots.txt`, { headers: { "User-Agent": READER_UA }, redirect: "follow", signal: AbortSignal.timeout(4000) });
      if (r.ok) rules = parseRobots((await r.text()).slice(0, 500_000));
      else if (r.status >= 500) rules = "none"; // RFC 9309: server error means assume disallow
      else rules = "all"; // 4xx: no rules
    } catch { rules = "all"; }
    if (robotsCache.size > 500) robotsCache.clear();
    entry = { at: Date.now(), rules };
    robotsCache.set(key, entry);
  }
  if (entry.rules === "all") return true;
  if (entry.rules === "none") return false;
  return robotsAllows(entry.rules, u.pathname + u.search);
}

/* ---------------- rate limit (memory only, per server copy) ---------------- */

const hits = new Map<string, { n: number; reset: number }>();
export function rateOk(ip: string, limit = 30, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip);
  if (!h || now > h.reset) { hits.set(ip, { n: 1, reset: now + windowMs }); return true; }
  h.n++;
  return h.n <= limit;
}

/* ---------------- HTML helpers ---------------- */

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", bull: "•", middot: "·", rupee: "₹", euro: "€", pound: "£", copy: "©", reg: "®", trade: "™", laquo: "«", raquo: "»" };
export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : "";
    }
    return ENT[e.toLowerCase()] ?? m;
  });
}

/** HTML to plain text that keeps paragraphs and bullet points. */
export function htmlToText(html: string): string {
  let s = String(html);
  // descriptions inside JSON-LD are sometimes HTML that was escaped once more
  if (!/<[a-z]/i.test(s) && /&lt;[a-z]/i.test(s)) s = decodeEntities(s);
  s = s
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|template|iframe|form|button|select)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<li\b[^>]*>/gi, "\n• ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?(p|div|section|article|ul|ol|li|h[1-6]|tr|table|header|footer|blockquote|dd|dt|dl)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  s = decodeEntities(s)
    .replace(/\u00a0/g, " ")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n• *\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n");
  return s.trim();
}

const clip = (s: unknown, n: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);

/* ---------------- JSON-LD JobPosting ---------------- */

function findPosting(node: unknown, depth = 0): Record<string, unknown> | null {
  if (!node || depth > 6) return null;
  if (Array.isArray(node)) { for (const x of node) { const f = findPosting(x, depth + 1); if (f) return f; } return null; }
  if (typeof node !== "object") return null;
  const o = node as Record<string, unknown>;
  const t = o["@type"];
  if ((Array.isArray(t) ? t : [t]).some((x) => String(x).toLowerCase() === "jobposting")) return o;
  for (const k of ["@graph", "mainEntity", "itemListElement", "item"]) { const f = findPosting(o[k], depth + 1); if (f) return f; }
  return null;
}

function nameOf(v: unknown): string {
  if (!v) return "";
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return nameOf(v[0]);
  const o = v as Record<string, unknown>;
  return String(o.name ?? o.legalName ?? "");
}

function placeOf(p: Record<string, unknown>): { location: string; remote: boolean } {
  const remote = /telecommute|remote/i.test(String(p.jobLocationType ?? "")) || /remote/i.test(JSON.stringify(p.applicantLocationRequirements ?? ""));
  const locs = Array.isArray(p.jobLocation) ? p.jobLocation : p.jobLocation ? [p.jobLocation] : [];
  const names: string[] = [];
  for (const l of locs as Record<string, unknown>[]) {
    const a = (l && (l.address as Record<string, unknown>)) || l;
    if (!a) continue;
    if (typeof a === "string") { names.push(a); continue; }
    const parts = [a.addressLocality, a.addressRegion, nameOf(a.addressCountry)].map((x) => clip(x, 60)).filter(Boolean);
    const uniq = parts.filter((x, i) => parts.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);
    if (uniq.length) names.push(uniq.join(", "));
  }
  const dedup = names.filter((x, i) => names.indexOf(x) === i).slice(0, 4);
  return { location: dedup.join("; ") || (remote ? "Remote" : ""), remote };
}

function salaryOf(p: Record<string, unknown>): string {
  const b = (p.baseSalary ?? p.estimatedSalary) as Record<string, unknown> | Record<string, unknown>[] | undefined;
  const s = Array.isArray(b) ? b[0] : b;
  if (!s) return "";
  if (typeof s === "string" || typeof s === "number") return clip(s, 80);
  const cur = String(s.currency ?? "");
  const v = (s.value ?? s) as Record<string, unknown> | number | string;
  if (typeof v === "number" || typeof v === "string") return clip(`${cur} ${v}`, 80);
  const min = v.minValue, max = v.maxValue, one = v.value;
  const unit = String(v.unitText ?? s.unitText ?? "").toLowerCase();
  const fmt = (n: unknown) => (typeof n === "number" ? n.toLocaleString("en-IN") : String(n ?? ""));
  const amt = min != null && max != null && min !== max ? `${fmt(min)} – ${fmt(max)}` : fmt(one ?? min ?? max);
  if (!amt || amt === "0") return "";
  const per = unit ? ` a ${unit === "year" ? "year" : unit === "month" ? "month" : unit === "hour" ? "hour" : unit}` : "";
  return clip(`${cur} ${amt}${per}`, 80);
}

function experienceOf(p: Record<string, unknown>): string {
  const e = p.experienceRequirements;
  if (!e) return "";
  if (typeof e === "string") return clip(htmlToText(e), 200);
  const m = (e as Record<string, unknown>).monthsOfExperience;
  if (typeof m === "number" && m > 0) return `${Math.round((m / 12) * 10) / 10} years`;
  return clip(htmlToText(String((e as Record<string, unknown>).description ?? "")), 200);
}

export function fromJsonLd(html: string, url: string): ReadJob | null {
  const re = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
  for (const m of html.matchAll(re)) {
    let raw = m[1].trim().replace(/^<!\[CDATA\[|\]\]>$/g, "").replace(/^<!--|-->$/g, "");
    let data: unknown;
    try { data = JSON.parse(raw); } catch {
      try { raw = raw.replace(/[\u0000-\u001f]+/g, " "); data = JSON.parse(raw); } catch { continue; }
    }
    const p = findPosting(data);
    if (!p) continue;
    const description = htmlToText(String(p.description ?? "")).slice(0, DESC_MAX);
    const { location, remote } = placeOf(p);
    const job: ReadJob = {
      title: clip(decodeEntities(String(p.title ?? p.name ?? "")), 140),
      company: clip(decodeEntities(nameOf(p.hiringOrganization)), 100),
      location,
      remote,
      salary: salaryOf(p),
      posted: clip(p.datePosted, 30),
      closes: clip(p.validThrough, 30),
      type: clip(Array.isArray(p.employmentType) ? p.employmentType.join(", ") : p.employmentType, 60),
      experience: experienceOf(p),
      skills: clip(Array.isArray(p.skills) ? p.skills.join(", ") : htmlToText(String(p.skills ?? "")), 400),
      description,
      url
    };
    if (job.title || description.length > 60) return job;
  }
  return null;
}

/** Company name from the page's own words or, on hosted job boards, from the board's path. */
const ATS = /(^|\.)(greenhouse\.io|lever\.co|ashbyhq\.com|workable\.com|smartrecruiters\.com|recruitee\.com|breezy\.hr|bamboohr\.com|teamtailor\.com|keka\.com|darwinbox\.in|freshteam\.com|zohorecruit\.(com|in))$/;
export function companyGuess(html: string, url: string): string {
  const t = decodeEntities((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ""])[1] || "").replace(/\s+/g, " ").trim();
  const m = t.match(/\bat\s+([^|–—-]{2,60}?)\s*(?:[|–—-]|$)/i);
  if (m) return m[1].trim();
  try {
    const u = new URL(url);
    if (ATS.test(u.hostname)) {
      const sub = u.hostname.split(".")[0];
      const seg = u.pathname.split("/").filter(Boolean)[0] || "";
      const name = /^(jobs|boards|job-boards|apply|careers|www)$/i.test(sub) ? seg : sub;
      if (name && !/^(jobs?|o|embed|careers?)$/i.test(name)) return name.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 80);
    }
  } catch { /* ignore */ }
  return "";
}

/* ---------------- readable page text (no JSON-LD) ---------------- */

const meta = (html: string, key: string) => {
  const a = html.match(new RegExp(`<meta[^>]+(?:property|name)\\s*=\\s*["']${key}["'][^>]*content\\s*=\\s*["']([^"']*)["']`, "i"));
  const b = a || html.match(new RegExp(`<meta[^>]+content\\s*=\\s*["']([^"']*)["'][^>]*(?:property|name)\\s*=\\s*["']${key}["']`, "i"));
  return b ? decodeEntities(b[1]).trim() : "";
};

const WALL = /\b(sign in to (view|continue|see)|log ?in to (view|continue|apply|see)|please enable javascript|verify you are (a )?human|access denied|are you a robot|captcha|request blocked|unusual traffic)\b/i;

export function fromPage(html: string, url: string): ReadJob | null {
  const title = meta(html, "og:title") || decodeEntities((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ""])[1] || "").trim();
  const site = meta(html, "og:site_name");
  let body = html;
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i) || html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  if (main && main[1].length > 1500) body = main[1];
  else {
    const b = html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i);
    if (b) body = b[1];
    body = body.replace(/<(nav|header|footer|aside)\b[\s\S]*?<\/\1>/gi, " ");
  }
  const text = htmlToText(body).slice(0, DESC_MAX);
  const words = text.split(/\s+/).length;
  if (words < 80) return null;
  if (WALL.test(text.slice(0, 1500)) && words < 400) return null;
  return {
    title: clip(title.replace(/\s*[|–-]\s*[^|–-]*$/, "") || title, 140),
    company: clip(site || companyGuess(html, url), 100),
    location: "",
    remote: false,
    salary: "",
    posted: "",
    closes: "",
    type: "",
    experience: "",
    skills: "",
    description: text,
    url
  };
}

/* ---------------- fetch with checks ---------------- */

async function readBody(r: Response): Promise<string | "too_big"> {
  const len = Number(r.headers.get("content-length") || 0);
  if (len > MAX_BYTES) return "too_big";
  if (!r.body) return "";
  const reader = r.body.getReader();
  const chunks: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    got += value.byteLength;
    if (got > MAX_BYTES) { try { await reader.cancel(); } catch { /* ignore */ } return "too_big"; }
    chunks.push(value);
  }
  const all = new Uint8Array(got);
  let off = 0;
  for (const c of chunks) { all.set(c, off); off += c.byteLength; }
  const ct = r.headers.get("content-type") || "";
  const cs = (ct.match(/charset=([\w-]+)/i) || [, "utf-8"])[1]!;
  try { return new TextDecoder(cs).decode(all); } catch { return new TextDecoder().decode(all); }
}

export async function readJob(rawUrl: string): Promise<ReadResult> {
  let u = checkUrl(rawUrl);
  if (!u) return { ok: false, reason: "bad_url" };
  const deadline = Date.now() + TIMEOUT_MS;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const host = u.hostname.toLowerCase();
    if (SIGN_IN_ONLY.some((re) => re.test(host))) return { ok: false, reason: "signin", site: host };
    if (!(await robotsOk(u))) return { ok: false, reason: "robots", site: host };
    const left = deadline - Date.now();
    if (left < 500) return { ok: false, reason: "timeout", site: host };
    let r: Response;
    try {
      r = await fetch(u.toString(), {
        method: "GET",
        redirect: "manual",
        headers: { "User-Agent": READER_UA, Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1", "Accept-Language": "en-IN,en;q=0.9" },
        signal: AbortSignal.timeout(left)
      });
    } catch (e) {
      return { ok: false, reason: (e as Error)?.name === "TimeoutError" ? "timeout" : "error", site: host };
    }
    if (r.status >= 300 && r.status < 400) {
      const loc = r.headers.get("location");
      try { await r.body?.cancel(); } catch { /* ignore */ }
      if (!loc) return { ok: false, reason: "error", site: host };
      const next = checkUrl(new URL(loc, u).toString());
      if (!next) return { ok: false, reason: "blocked", site: host };
      u = next;
      continue;
    }
    if (r.status === 404 || r.status === 410) return { ok: false, reason: "not_found", site: host };
    if (r.status === 401 || r.status === 403 || r.status === 429 || r.status === 999) { try { await r.body?.cancel(); } catch { /* */ } return { ok: false, reason: "blocked", site: host }; }
    if (!r.ok) { try { await r.body?.cancel(); } catch { /* */ } return { ok: false, reason: "error", site: host }; }
    const ct = (r.headers.get("content-type") || "").toLowerCase();
    if (ct && !/text\/html|application\/xhtml/.test(ct)) { try { await r.body?.cancel(); } catch { /* */ } return { ok: false, reason: "not_html", site: host }; }
    const html = await readBody(r);
    if (html === "too_big") return { ok: false, reason: "too_big", site: host };
    const finalUrl = u.toString();
    const ld = fromJsonLd(html, finalUrl);
    if (ld) {
      if (!ld.company) ld.company = clip(meta(html, "og:site_name") || companyGuess(html, finalUrl), 100);
      if (ld.description.length < 60) { const pg = fromPage(html, finalUrl); if (pg) ld.description = pg.description; }
      return { ok: true, source: "jsonld", job: ld };
    }
    const pg = fromPage(html, finalUrl);
    if (pg) return { ok: true, source: "page", job: pg };
    return { ok: false, reason: WALL.test(htmlToText(html).slice(0, 3000)) ? "blocked" : "empty", site: host };
  }
  return { ok: false, reason: "blocked" };
}

/* ---------------- HTTP face ---------------- */

const BASE_HEADERS: Record<string, string> = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer"
};

export async function handleReadJob(req: Request): Promise<Response> {
  const origin = req.headers.get("Origin");
  const okOrigin = originAllowed(origin);
  const cors: Record<string, string> = okOrigin
    ? { "Access-Control-Allow-Origin": origin!, "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "600", Vary: "Origin" }
    : { Vary: "Origin" };
  const json = (body: ReadResult | { ok: false; reason: string }, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...BASE_HEADERS, ...cors } });
  if (req.method === "OPTIONS") return new Response(null, { status: okOrigin ? 204 : 403, headers: { ...cors, "Cache-Control": "no-store" } });
  if (req.method !== "GET") return json({ ok: false, reason: "error" }, 405);
  // Other web pages can't use this (no CORS for them). Opening the address directly in a browser tab
  // shows the same JSON, which is handy for checking a link and gives nothing a script couldn't fake anyway.
  const directVisit = !origin && req.headers.get("Sec-Fetch-Mode") === "navigate";
  if (!okOrigin && !directVisit) return json({ ok: false, reason: "origin" }, 403);
  const ip = req.headers.get("CF-Connecting-IP") || "local";
  if (!rateOk(ip)) return json({ ok: false, reason: "rate" }, 429);
  const target = new URL(req.url).searchParams.get("url") || "";
  if (target.length > 2048) return json({ ok: false, reason: "bad_url" }, 400);
  try {
    return json(await readJob(target));
  } catch {
    return json({ ok: false, reason: "error" });
  }
}
