"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, Loader2, Landmark } from "lucide-react";
import type { ExamSlug } from "@/lib/neet/meta";
import type { StateCard } from "@/lib/neet/states";

// Pastel card colours, cycled across states.
const TONES = [
  "bg-sky-50 border-sky-200 text-sky-900 hover:border-sky-400 [--tone:var(--color-sky-600)]",
  "bg-amber-50 border-amber-200 text-amber-900 hover:border-amber-400 [--tone:var(--color-amber-600)]",
  "bg-green-50 border-green-200 text-green-900 hover:border-green-400 [--tone:var(--color-green-600)]",
  "bg-violet-50 border-violet-200 text-violet-900 hover:border-violet-400 [--tone:var(--color-violet-600)]",
  "bg-rose-50 border-rose-200 text-rose-900 hover:border-rose-400 [--tone:var(--color-rose-600)]",
  "bg-teal-50 border-teal-200 text-teal-900 hover:border-teal-400 [--tone:var(--color-teal-600)]",
  "bg-orange-50 border-orange-200 text-orange-900 hover:border-orange-400 [--tone:var(--color-orange-600)]",
  "bg-lime-50 border-lime-200 text-lime-900 hover:border-lime-400 [--tone:var(--color-lime-700)]",
];

export default function StatePicker({ slug, states }: { slug: ExamSlug; states: StateCard[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? states.filter((s) => s.name.toLowerCase().includes(t) || s.code.toLowerCase() === t) : states;
  }, [q, states]);
  const unit = (n: number) => (slug === "neet-ug" ? (n === 1 ? "college" : "colleges") : n === 1 ? "institute" : "institutes");

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
        <label className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search your state…"
            className="w-full rounded-xl border-2 border-gray-200 bg-white pl-11 pr-4 py-3 text-base font-medium outline-none transition-colors focus:border-blue-500"
            onKeyDown={(e) => {
              if (e.key === "Enter" && list[0]) {
                setPicked(list[0].slug);
                router.push(`/${slug}/states/${list[0].slug}`);
              }
            }}
          />
        </label>
        <span className="inline-flex items-center gap-2 self-start rounded-full bg-blue-600 text-white text-sm font-bold px-4 py-2">
          <Landmark className="w-4 h-4" /> {states.length} states & UTs
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {list.map((s, i) => {
          const tone = TONES[states.indexOf(s) % TONES.length];
          const loading = picked === s.slug;
          return (
            <Link
              key={s.slug}
              href={`/${slug}/states/${s.slug}`}
              onClick={() => setPicked(s.slug)}
              style={{ animationDelay: `${Math.min(i, 24) * 35}ms` }}
              className={`rise group relative overflow-hidden rounded-2xl border-2 p-4 sm:p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl active:scale-[0.97] ${tone} ${
                loading ? "ring-4 ring-blue-300 scale-[0.98]" : ""
              }`}
            >
              <span className="absolute -right-3 -top-4 text-6xl font-black opacity-10 select-none transition-transform duration-500 group-hover:scale-125">{s.code}</span>
              <span className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-full bg-white/80 border border-black/5 flex items-center justify-center text-xs font-black shrink-0">{s.code}</span>
                <span className="font-extrabold text-base sm:text-lg leading-tight">{s.name}</span>
              </span>
              <span className="mt-3 flex items-end justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold opacity-75">
                  {s.colleges} {unit(s.colleges)}
                  {s.government > 0 && <span className="block text-[11px] font-medium opacity-80">{s.government} govt · {s.private} private</span>}
                </span>
                <span className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center transition-all duration-300 group-hover:bg-[var(--tone)] group-hover:text-white group-hover:translate-x-0.5">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
      {!list.length && <p className="text-center text-gray-500 py-10">No state matches “{q}”.</p>}
    </div>
  );
}
