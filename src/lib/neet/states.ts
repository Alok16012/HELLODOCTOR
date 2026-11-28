// Server-only helpers behind the NEET state picker → state page → college page flow.
//
//   UG: MCC college list (src/data/neet/ug-colleges.json) + MCC closing ranks.
//   PG: the institutions dataset (public/data/neet/institutions), which carries AIQ
//       and state-quota rows with fees and round-wise closing ranks per college.
import fs from "node:fs";
import path from "node:path";
import { getDirectory } from "./server";
import { STATE_AUTHORITIES } from "./schedule";
import type { Exam, UgCollege } from "./meta";
import type { InstitutionIndex, InstitutionYear } from "./institutions";

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const STATE_CODE: Record<string, string> = {
  "Andaman And Nicobar Islands": "AN", "Andhra Pradesh": "AP", "Arunachal Pradesh": "AR", Assam: "AS", Bihar: "BR",
  Chandigarh: "CH", Chhattisgarh: "CG", "Dadra And Nagar Haveli": "DN", Delhi: "DL", Goa: "GA", Gujarat: "GJ",
  Haryana: "HR", "Himachal Pradesh": "HP", "Jammu And Kashmir": "JK", Jharkhand: "JH", Karnataka: "KA", Kerala: "KL",
  Ladakh: "LA", "Madhya Pradesh": "MP", Maharashtra: "MH", Manipur: "MN", Meghalaya: "ML", Mizoram: "MZ",
  Nagaland: "NL", Odisha: "OD", Puducherry: "PY", Punjab: "PB", Rajasthan: "RJ", Sikkim: "SK", "Tamil Nadu": "TN",
  Telangana: "TS", Tripura: "TR", "Uttar Pradesh": "UP", Uttarakhand: "UK", "West Bengal": "WB",
};

/** The institutions data lists two cities as if they were states. */
const STATE_ALIAS: Record<string, string> = { Bengaluru: "Karnataka", Chennai: "Tamil Nadu" };
const canonicalState = (s: string) => STATE_ALIAS[s] ?? s;

// ── PG institutions data ─────────────────────────────────────────────────────

export interface PgRow {
  year: number;
  course: string;
  category: string;
  quota: string;
  route: "AIQ" | "STATE";
  fee: number | string | null;
  /** closing rank per round label, e.g. { R1: 1234 } */
  ranks: Record<string, number | null>;
}

export type PgCollegeType = "Government" | "Private" | "DNB Hospital";

export interface PgInstitute {
  name: string;
  slug: string;
  state: string;
  city: string;
  type: PgCollegeType;
  courses: string[];
  quotas: string[];
  rows: PgRow[];
}

let pgCache: { years: number[]; rounds: Record<number, string[]>; colleges: PgInstitute[] } | null = null;

function loadPg() {
  if (pgCache) return pgCache;
  const dir = path.join(process.cwd(), "public/data/neet/institutions");
  const index = JSON.parse(fs.readFileSync(path.join(dir, "pg.json"), "utf8")) as InstitutionIndex;
  const byKey = new Map<string, PgInstitute>();
  const rounds: Record<number, string[]> = {};
  for (const { year } of index.years) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, `pg-${year}.json`), "utf8")) as InstitutionYear;
    rounds[year] = data.rounds;
    for (const row of data.rows) {
      const name = data.d.college[row[0]];
      const state = canonicalState(data.d.state[row[1]]);
      const key = `${state}|${name}`;
      let c = byKey.get(key);
      if (!c) {
        const parts = name.split(",").map((p) => p.trim());
        const city = parts.length > 2 ? parts[parts.length - 2] : parts.length === 2 && parts[1] !== state ? parts[1] : "";
        c = { name, slug: slugify(name), state, city, type: "DNB Hospital", courses: [], quotas: [], rows: [] };
        byKey.set(key, c);
      }
      c.rows.push({
        year,
        course: data.d.course[row[2]],
        category: data.d.category[row[3]],
        quota: data.d.quota[row[4]],
        route: index.counselling[row[5]] === "STATE" ? "STATE" : "AIQ",
        fee: row[7],
        ranks: Object.fromEntries(data.rounds.map((r, i) => [r, (row[8 + i] as number | null) ?? null])),
      });
    }
  }
  for (const c of byKey.values()) {
    c.courses = [...new Set(c.rows.map((r) => r.course))].sort();
    c.quotas = [...new Set(c.rows.map((r) => r.quota))].sort();
    c.type = c.quotas.some((q) => /priv/i.test(q))
      ? "Private"
      : c.quotas.some((q) => q === "AIQ" || /govt/i.test(q))
        ? "Government"
        : "DNB Hospital";
  }
  // Two colleges in one state can slugify the same way — suffix the later ones.
  const seen = new Map<string, number>();
  for (const c of byKey.values()) {
    const k = `${c.state}|${c.slug}`;
    const n = seen.get(k) ?? 0;
    seen.set(k, n + 1);
    if (n) c.slug = `${c.slug}-${n + 1}`;
  }
  pgCache = { years: index.years.map((y) => y.year).sort((a, b) => b - a), rounds, colleges: [...byKey.values()] };
  return pgCache;
}

export const pgYears = () => loadPg().years;
export const pgRounds = () => loadPg().rounds;

const isUR = (cat: string) => /^(UR|GN|GEN|OPEN|GENERAL|OC)\b/i.test(cat) || /^UR-/i.test(cat);
const closing = (r: PgRow) => {
  const v = Object.values(r.ranks).filter((x): x is number => typeof x === "number");
  return v.length ? Math.max(...v) : null;
};

/** Fee range (numbers only) across a college's rows, optionally for one quota family. */
function feeRange(rows: PgRow[], match?: (q: string) => boolean) {
  const fees = rows.filter((r) => typeof r.fee === "number" && (!match || match(r.quota))).map((r) => r.fee as number);
  return fees.length ? { min: Math.min(...fees), max: Math.max(...fees) } : null;
}

export interface PgCollegeSummary {
  name: string;
  slug: string;
  city: string;
  type: PgCollegeType;
  courses: number;
  fee: { min: number; max: number } | null;
  feeGovt: { min: number; max: number } | null;
  feeOpen: { min: number; max: number } | null;
  feeNri: { min: number; max: number } | null;
  feeMinority: { min: number; max: number } | null;
  /** lowest UR closing rank in the latest year — the most competitive branch */
  topClosing: number | null;
  routes: ("AIQ" | "STATE")[];
}

function summarise(c: PgInstitute, latest: number): PgCollegeSummary {
  const rows = c.rows.filter((r) => r.year === latest);
  const use = rows.length ? rows : c.rows;
  const ur = use.filter((r) => isUR(r.category)).map(closing).filter((x): x is number => x !== null);
  return {
    name: c.name, slug: c.slug, city: c.city, type: c.type, courses: c.courses.length,
    fee: feeRange(use),
    feeGovt: feeRange(use, (q) => q === "AIQ" || /govt/i.test(q)),
    feeOpen: feeRange(use, (q) => /priv-open/i.test(q)),
    feeNri: feeRange(use, (q) => /nri/i.test(q)),
    feeMinority: feeRange(use, (q) => /minority/i.test(q)),
    topClosing: ur.length ? Math.min(...ur) : null,
    routes: [...new Set(use.map((r) => r.route))].sort() as ("AIQ" | "STATE")[],
  };
}

export function getPgInstitute(stateSlug: string, collegeSlug: string) {
  return loadPg().colleges.find((c) => slugify(c.state) === stateSlug && c.slug === collegeSlug) ?? null;
}

// ── State lists ──────────────────────────────────────────────────────────────

export interface StateCard {
  name: string;
  slug: string;
  code: string;
  colleges: number;
  government: number;
  private: number;
  authority: string | null;
}

export function getStates(exam: Exam): StateCard[] {
  const out = new Map<string, StateCard>();
  const add = (state: string, kind: "gov" | "pvt" | "other") => {
    let s = out.get(state);
    if (!s) {
      s = { name: state, slug: slugify(state), code: STATE_CODE[state] ?? state.slice(0, 2).toUpperCase(), colleges: 0, government: 0, private: 0, authority: STATE_AUTHORITIES[state]?.[exam] ?? null };
      out.set(state, s);
    }
    s.colleges++;
    if (kind === "gov") s.government++;
    if (kind === "pvt") s.private++;
  };
  if (exam === "ug") {
    for (const { college } of getDirectory("ug")) {
      if (!college.state) continue;
      const t = (college as UgCollege).type;
      add(college.state, t === "Deemed" ? "pvt" : "gov");
    }
  } else {
    for (const c of loadPg().colleges) add(c.state, c.type === "Government" ? "gov" : c.type === "Private" ? "pvt" : "other");
  }
  return [...out.values()].sort((a, b) => a.name.localeCompare(b.name));
}

// ── One state's page ─────────────────────────────────────────────────────────

export interface UgStateCollege {
  name: string;
  slug: string;
  type: string;
  seats: Record<string, number>;
  closing: number | null;
  closingLabel: string | null;
}

export interface BranchRange {
  course: string;
  toughest: { college: string; slug: string; rank: number };
  easiest: { college: string; slug: string; rank: number };
}

export type StatePage =
  | { exam: "ug"; card: StateCard; colleges: UgStateCollege[] }
  | { exam: "pg"; card: StateCard; latestYear: number; colleges: PgCollegeSummary[]; branches: BranchRange[] };

export function getStatePage(exam: Exam, stateSlug: string): StatePage | null {
  const card = getStates(exam).find((s) => s.slug === stateSlug);
  if (!card) return null;

  if (exam === "ug") {
    const colleges = getDirectory("ug")
      .filter((d) => d.college.state === card.name)
      .map(({ college, headline }) => {
        const c = college as UgCollege;
        return { name: c.name, slug: c.slug, type: c.type, seats: c.seats, closing: headline?.rank ?? null, closingLabel: headline?.label ?? null };
      })
      .sort((a, b) => (a.closing ?? 1e9) - (b.closing ?? 1e9));
    return { exam, card, colleges };
  }

  const { years, colleges: all } = loadPg();
  const latest = years[0];
  const inState = all.filter((c) => c.state === card.name);
  const colleges = inState.map((c) => summarise(c, latest)).sort((a, b) => (a.topClosing ?? 1e9) - (b.topClosing ?? 1e9));

  // Branch-wise: most and least competitive state-quota UR closing rank across the state.
  const byCourse = new Map<string, { college: string; slug: string; rank: number }[]>();
  for (const c of inState) {
    for (const r of c.rows) {
      if (r.year !== latest || r.route !== "STATE" || !isUR(r.category)) continue;
      const rank = closing(r);
      if (rank === null) continue;
      if (!byCourse.has(r.course)) byCourse.set(r.course, []);
      byCourse.get(r.course)!.push({ college: c.name, slug: c.slug, rank });
    }
  }
  const branches: BranchRange[] = [...byCourse.entries()]
    .map(([course, list]) => {
      const sorted = list.sort((a, b) => a.rank - b.rank);
      return { course, toughest: sorted[0], easiest: sorted[sorted.length - 1] };
    })
    .sort((a, b) => a.toughest.rank - b.toughest.rank);

  return { exam, card, latestYear: latest, colleges, branches };
}

export function getPgStateSiblings(state: string, except: string) {
  const latest = loadPg().years[0];
  return loadPg().colleges
    .filter((c) => c.state === state && c.slug !== except)
    .map((c) => summarise(c, latest))
    .sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
}
