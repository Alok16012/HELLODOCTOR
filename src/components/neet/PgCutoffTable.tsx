"use client";
import { useState } from "react";
import type { PgRow } from "@/lib/neet/states";
import { fmtRank } from "@/lib/neet/meta";

/** Round-wise closing ranks for one PG college, with year / route / category filters. */
export default function PgCutoffTable({ rows, years, rounds, stateName }: {
  rows: PgRow[];
  years: number[];
  rounds: Record<number, string[]>;
  stateName: string;
}) {
  const routes = (["STATE", "AIQ"] as const).filter((r) => rows.some((x) => x.route === r));
  const [year, setYear] = useState(years.find((y) => rows.some((r) => r.year === y)) ?? years[0]);
  const [route, setRoute] = useState<"STATE" | "AIQ">(routes[0] ?? "AIQ");
  const [cat, setCat] = useState("All");

  const scoped = rows.filter((r) => r.year === year && r.route === route);
  const cats = [...new Set(scoped.map((r) => r.category))].sort();
  const shown = scoped
    .filter((r) => cat === "All" || r.category === cat)
    .sort((a, b) => a.course.localeCompare(b.course) || a.category.localeCompare(b.category));
  const cols = (rounds[year] ?? []).filter((rd) => shown.some((r) => r.ranks[rd] != null));

  const pill = (on: boolean) =>
    `rounded-full px-4 py-1.5 text-sm font-bold transition-all duration-300 active:scale-95 ${on ? "bg-blue-600 text-white shadow-md shadow-blue-600/30" : "bg-white border border-gray-200 text-gray-700 hover:border-blue-300"}`;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {routes.map((r) => (
          <button key={r} type="button" className={pill(route === r)} onClick={() => { setRoute(r); setCat("All"); }}>
            {r === "STATE" ? `${stateName} State Quota` : "All India Quota"}
          </button>
        ))}
        <span className="w-px h-6 bg-gray-200 mx-1" />
        {years.filter((y) => rows.some((r) => r.year === y)).map((y) => (
          <button key={y} type="button" className={pill(year === y)} onClick={() => { setYear(y); setCat("All"); }}>{y}</button>
        ))}
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="ml-auto rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-blue-500">
          <option value="All">All categories</option>
          {cats.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {shown.length ? (
        <div key={`${year}-${route}-${cat}`} className="fade-enter overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm max-h-[620px]">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="bg-blue-950 text-white text-left">
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Quota</th>
                {cols.map((c) => <th key={c} className="px-4 py-3 text-right whitespace-nowrap">{c.replace(/^R/, "Round ")}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {shown.map((r, i) => (
                <tr key={i} className="hover:bg-blue-50/50 transition-colors">
                  <td className="px-4 py-2.5 font-semibold text-gray-900">{r.course}</td>
                  <td className="px-4 py-2.5">{r.category}</td>
                  <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap">{r.quota}</td>
                  {cols.map((c) => (
                    <td key={c} className="px-4 py-2.5 text-right font-bold tabular-nums">{r.ranks[c] != null ? fmtRank(r.ranks[c]!) : <span className="text-gray-300">—</span>}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-gray-500 py-6">No allotments recorded for this selection.</p>
      )}
      <p className="text-xs text-gray-500 mt-2">Closing rank = the last NEET PG rank allotted a seat in that round.</p>
    </div>
  );
}
