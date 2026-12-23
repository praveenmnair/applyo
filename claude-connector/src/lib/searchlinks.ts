/**
 * Builds job-board search links for roles and places. The links open live results on each site;
 * Applyo never fetches, scrapes or applies on these sites.
 */
export type Board = "linkedin" | "naukri" | "indeed";
export type Posted = "24h" | "3d" | "week" | "month" | "any";

const LINKEDIN_TPR: Record<Posted, string | undefined> = { "24h": "r86400", "3d": "r259200", week: "r604800", month: "r2592000", any: undefined };
const NAUKRI_AGE: Record<Posted, string | undefined> = { "24h": "1", "3d": "3", week: "7", month: "30", any: undefined };
const INDEED_AGE: Record<Posted, string | undefined> = { "24h": "1", "3d": "3", week: "7", month: "14", any: undefined };

const INDEED_HOSTS: Record<string, string> = {
  in: "in.indeed.com", us: "www.indeed.com", uk: "uk.indeed.com", ae: "ae.indeed.com", ca: "ca.indeed.com",
  au: "au.indeed.com", sg: "sg.indeed.com", de: "de.indeed.com", ie: "ie.indeed.com"
};

export interface SearchLink {
  board: Board;
  role: string;
  place: string;
  label: string;
  url: string;
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function buildSearchLinks(opts: {
  roles: string[];
  places: string[];
  boards: Board[];
  easy_apply_only: boolean;
  posted: Posted;
  indeed_country: string;
}): SearchLink[] {
  const out: SearchLink[] = [];
  for (const role of opts.roles) {
    for (const place of opts.places) {
      const isRemote = /^remote$/i.test(place.trim());
      for (const board of opts.boards) {
        let url: URL;
        if (board === "linkedin") {
          url = new URL("https://www.linkedin.com/jobs/search/");
          url.searchParams.set("keywords", role);
          if (isRemote) url.searchParams.set("f_WT", "2");
          else url.searchParams.set("location", place);
          if (opts.easy_apply_only) url.searchParams.set("f_AL", "true");
          const tpr = LINKEDIN_TPR[opts.posted];
          if (tpr) url.searchParams.set("f_TPR", tpr);
        } else if (board === "naukri") {
          url = new URL(`https://www.naukri.com/${slug(role)}-jobs${isRemote ? "" : `-in-${slug(place)}`}`);
          if (isRemote) url.searchParams.set("wfhType", "2");
          const age = NAUKRI_AGE[opts.posted];
          if (age) url.searchParams.set("jobAge", age);
        } else {
          url = new URL(`https://${INDEED_HOSTS[opts.indeed_country] ?? INDEED_HOSTS.in}/jobs`);
          url.searchParams.set("q", role);
          url.searchParams.set("l", place);
          const age = INDEED_AGE[opts.posted];
          if (age) url.searchParams.set("fromage", age);
        }
        const name = board === "linkedin" ? `LinkedIn${opts.easy_apply_only ? " Easy Apply" : ""}` : board === "naukri" ? "Naukri" : "Indeed";
        out.push({ board, role, place, label: `${name}: ${role}, ${place}`, url: url.toString() });
      }
    }
  }
  return out;
}
