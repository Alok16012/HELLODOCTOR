"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowRight, Building2 } from "lucide-react";

export interface CollegeItem {
  name: string;
  href: string;
  group: string;
  city?: string;
  facts: { label: string; value: string }[];
}

const GROUP_TONE: Record<string, string> = {
  Government: "bg-green-100 text-green-800",
  Private: "bg-orange-100 text-orange-800",
  "DNB Hospital": "bg-violet-100 text-violet-800",
  AIIMS: "bg-blue-100 text-blue-800",
  Deemed: "bg-orange-100 text-orange-800",
};

export default function StateColleges({ items, groups }: { items: CollegeItem[]; groups: string[] }) {
  const [tab, setTab] = useState("All");
  const [q, setQ] = useState("");
  const tabs = ["All", ...groups];
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return items.filter((c) => (tab === "All" || c.group === tab) && (!t || c.name.toLowerCase().includes(t)));
  }, [items, tab, q]);

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-5">
        <div className="flex flex-wrap gap-2">
          {tabs.map((g) => {
            const n = g === "All" ? items.length : items.filter((c) => c.group === g).length;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setTab(g)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 active:scale-95 ${
                  tab === g ? "bg-blue-600 text-white shadow-md shadow-blue-600/30" : "bg-white border border-gray-200 text-gray-700 hover:border-blue-300"
                }`}
              >
                {g} <span className={`ml-1 text-xs ${tab === g ? "text-blue-100" : "text-gray-400"}`}>{n}</span>
              </button>
            );
          })}
        </div>
        <label className="relative md:ml-auto md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search college…" className="w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 py-2 text-sm outline-none focus:border-blue-500" />
        </label>
      </div>

      <div key={tab} className="grid sm:grid-cols-2 gap-3">
        {shown.map((c, i) => (
          <Link
            key={c.href}
            href={c.href}
            style={{ animationDelay: `${Math.min(i, 16) * 30}ms` }}
            className="rise group flex gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg"
          >
            <span className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 font-black text-sm flex items-center justify-center shrink-0 transition-colors group-hover:bg-blue-600 group-hover:text-white">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="flex-1 min-w-0">
              <span className="flex items-start gap-2">
                <span className="font-bold text-gray-900 leading-snug group-hover:text-blue-700 transition-colors">{c.name}</span>
              </span>
              <span className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${GROUP_TONE[c.group] ?? "bg-gray-100 text-gray-700"}`}>{c.group}</span>
                {c.city && <span className="text-xs text-gray-500">{c.city}</span>}
              </span>
              {c.facts.length > 0 && (
                <span className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
                  {c.facts.map((f) => (
                    <span key={f.label} className="text-xs">
                      <span className="block text-gray-400">{f.label}</span>
                      <span className="block font-bold text-gray-800 truncate">{f.value}</span>
                    </span>
                  ))}
                </span>
              )}
            </span>
            <ArrowRight className="w-5 h-5 self-center text-gray-300 transition-all group-hover:text-blue-600 group-hover:translate-x-1 shrink-0" />
          </Link>
        ))}
      </div>
      {!shown.length && (
        <p className="flex items-center justify-center gap-2 text-gray-500 py-10"><Building2 className="w-5 h-5" /> No colleges match.</p>
      )}
    </div>
  );
}
