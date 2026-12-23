/**
 * Builds a plain, single-column, ATS-friendly Word file (.docx) from structured text.
 * No tables, text boxes, columns, images or icons: standard headings and plain bullets only.
 * The file is built in memory and returned; nothing is written to disk or kept.
 */
import { zipSync, strToU8 } from "fflate";

export interface Role {
  title: string;
  employer: string;
  location?: string;
  start?: string;
  end?: string;
  bullets?: string[];
}
export interface Education {
  degree: string;
  school: string;
  year?: string;
  detail?: string;
}
export interface Project {
  name: string;
  dates?: string;
  bullets?: string[];
}
export interface ExtraSection {
  heading: string;
  items: string[];
}
export interface ResumeDoc {
  name: string;
  contact?: string[];
  headline?: string;
  summary?: string[];
  skills?: string[];
  experience?: Role[];
  projects?: Project[];
  education?: Education[];
  certifications?: string[];
  extra_sections?: ExtraSection[];
}
export interface LetterDoc {
  name: string;
  contact?: string[];
  date?: string;
  paragraphs: string[];
  sign_off?: string;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");

function run(text: string, opts: { bold?: boolean; size?: number } = {}): string {
  const rpr = [opts.bold ? "<w:b/>" : "", opts.size ? `<w:sz w:val="${opts.size}"/><w:szCs w:val="${opts.size}"/>` : ""].join("");
  return `<w:r>${rpr ? `<w:rPr>${rpr}</w:rPr>` : ""}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
}

function para(runs: string, opts: { style?: string; align?: "center"; spaceAfter?: number; tabRight?: boolean; bullet?: boolean } = {}): string {
  const ppr = [
    opts.style ? `<w:pStyle w:val="${opts.style}"/>` : "",
    opts.tabRight ? `<w:tabs><w:tab w:val="right" w:pos="10080"/></w:tabs>` : "",
    opts.spaceAfter !== undefined ? `<w:spacing w:after="${opts.spaceAfter}"/>` : "",
    opts.bullet ? `<w:ind w:left="360" w:hanging="270"/>` : "",
    opts.align ? `<w:jc w:val="${opts.align}"/>` : ""
  ].join("");
  return `<w:p>${ppr ? `<w:pPr>${ppr}</w:pPr>` : ""}${runs}</w:p>`;
}

const heading = (t: string) => para(run(t.toUpperCase()), { style: "Heading1" });
const bullet = (t: string) => para(run(`•\u00a0${t.replace(/^\s*[-*•●▪]\s*/, "")}`), { bullet: true, spaceAfter: 40 });
const roleLine = (left: string, right?: string) =>
  para(run(left, { bold: true }) + (right ? `<w:r><w:tab/></w:r>${run(right)}` : ""), { tabRight: true, spaceAfter: 40 });

export function resumeXml(d: ResumeDoc): string {
  const b: string[] = [];
  b.push(para(run(d.name, { bold: true, size: 36 }), { spaceAfter: 40 }));
  if (d.headline) b.push(para(run(d.headline, { size: 22 }), { spaceAfter: 40 }));
  if (d.contact?.length) b.push(para(run(d.contact.join(" | "), { size: 20 }), { spaceAfter: 120 }));
  if (d.summary?.length) {
    b.push(heading("Profile summary"));
    d.summary.length === 1 ? b.push(para(run(d.summary[0]))) : d.summary.forEach(s => b.push(bullet(s)));
  }
  if (d.skills?.length) {
    b.push(heading("Core skills"));
    b.push(para(run(d.skills.join(" • "))));
  }
  if (d.experience?.length) {
    b.push(heading("Professional experience"));
    for (const r of d.experience) {
      const dates = [r.start, r.end].filter(Boolean).join(" – ");
      b.push(roleLine(`${r.title}, ${r.employer}${r.location ? `, ${r.location}` : ""}`, dates || undefined));
      (r.bullets ?? []).forEach(x => b.push(bullet(x)));
    }
  }
  if (d.projects?.length) {
    b.push(heading("Projects"));
    for (const p of d.projects) {
      b.push(roleLine(p.name, p.dates));
      (p.bullets ?? []).forEach(x => b.push(bullet(x)));
    }
  }
  if (d.education?.length) {
    b.push(heading("Education"));
    for (const e of d.education) {
      b.push(roleLine(`${e.degree}, ${e.school}`, e.year));
      if (e.detail) b.push(para(run(e.detail)));
    }
  }
  if (d.certifications?.length) {
    b.push(heading("Certifications"));
    d.certifications.forEach(c => b.push(bullet(c)));
  }
  for (const s of d.extra_sections ?? []) {
    b.push(heading(s.heading));
    s.items.forEach(i => b.push(bullet(i)));
  }
  return wrapBody(b.join(""));
}

export function letterXml(d: LetterDoc): string {
  const b: string[] = [];
  b.push(para(run(d.name, { bold: true, size: 28 }), { spaceAfter: 40 }));
  if (d.contact?.length) b.push(para(run(d.contact.join(" | "), { size: 20 }), { spaceAfter: 240 }));
  if (d.date) b.push(para(run(d.date), { spaceAfter: 240 }));
  d.paragraphs.forEach(p => b.push(para(run(p), { spaceAfter: 200 })));
  b.push(para(run(d.sign_off ?? "Yours sincerely,"), { spaceAfter: 0 }));
  b.push(para(run(d.name)));
  return wrapBody(b.join(""));
}

function wrapBody(body: string): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="259" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="808080"/></w:pBdr><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr></w:style>
</w:styles>`;

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;

const RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`;

const DOC_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;

function core(title: string): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${esc(title)}</dc:title><dc:creator>Applyo</dc:creator></cp:coreProperties>`;
}

/** Zips the parts into a .docx. Fixed timestamps keep the output byte-for-byte repeatable. */
export function buildDocx(documentXml: string, title: string): Uint8Array {
  const mtime = new Date("2026-01-01T00:00:00Z");
  return zipSync(
    {
      "[Content_Types].xml": [strToU8(CONTENT_TYPES), { mtime }],
      "_rels/.rels": [strToU8(RELS), { mtime }],
      "word/document.xml": [strToU8(documentXml), { mtime }],
      "word/styles.xml": [strToU8(STYLES), { mtime }],
      "word/_rels/document.xml.rels": [strToU8(DOC_RELS), { mtime }],
      "docProps/core.xml": [strToU8(core(title)), { mtime }]
    },
    { level: 9 }
  );
}

export function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** A plain-text version of the résumé, so the person can read or copy it in the chat. */
export function resumeText(d: ResumeDoc): string {
  const out: string[] = [d.name];
  if (d.headline) out.push(d.headline);
  if (d.contact?.length) out.push(d.contact.join(" | "));
  const sec = (h: string, items: string[]) => items.length && out.push("", h.toUpperCase(), ...items);
  sec("Profile summary", (d.summary ?? []).map(s => `• ${s}`));
  if (d.skills?.length) sec("Core skills", [d.skills.join(" • ")]);
  sec("Professional experience", (d.experience ?? []).flatMap(r => [`${r.title}, ${r.employer}${r.location ? `, ${r.location}` : ""}${r.start || r.end ? ` (${[r.start, r.end].filter(Boolean).join(" – ")})` : ""}`, ...(r.bullets ?? []).map(x => `• ${x}`)]));
  sec("Projects", (d.projects ?? []).flatMap(p => [`${p.name}${p.dates ? ` (${p.dates})` : ""}`, ...(p.bullets ?? []).map(x => `• ${x}`)]));
  sec("Education", (d.education ?? []).map(e => `${e.degree}, ${e.school}${e.year ? ` (${e.year})` : ""}${e.detail ? ` – ${e.detail}` : ""}`));
  sec("Certifications", (d.certifications ?? []).map(c => `• ${c}`));
  for (const s of d.extra_sections ?? []) sec(s.heading, s.items.map(i => `• ${i}`));
  return out.join("\n");
}

export function safeFileName(s: string): string {
  return s.replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, " ").trim().slice(0, 100) || "Resume";
}
