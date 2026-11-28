import Link from "next/link";
import { Building2, ChevronRight } from "lucide-react";
import HeroCarousel, { type HeroSlide } from "@/components/HeroCarousel";
import { getDirectory } from "@/lib/neet/server";
import { STATE_AUTHORITIES } from "@/lib/neet/schedule";
import type { UgCollege } from "@/lib/neet/meta";

function topColleges(exam: "ug" | "pg", count: number) {
  return getDirectory(exam)
    .filter((d) => d.headline && d.college.state && (exam === "pg" || ["Government", "AIIMS", "JIPMER"].includes((d.college as UgCollege).type)))
    .sort((a, b) => a.headline!.rank - b.headline!.rank)
    .slice(0, count)
    .map((d) => d.college);
}

export default function HeroSection() {
  const ug = topColleges("ug", 30);
  const pg = topColleges("pg", 12);

  const slides: HeroSlide[] = [
    {
      image: "/hero.png",
      imagePosition: "object-[75%_30%]",
      badge: "NEET UG 2026 · MBBS & BDS",
      title: "Get Admission on the",
      highlight: "Medical Path",
      highlightClass: "from-green-600 via-green-600 to-emerald-700",
      tickerLabel: "Top government colleges",
      ticker: ug.slice(0, 10).map((c) => c.name),
      text: "Expert guidance for NEET UG & NEET PG admission in top medical colleges across India.",
    },
    {
      image: "/hero/pg.jpg",
      imagePosition: "object-center",
      badge: "NEET PG 2026 · MD / MS / DNB",
      title: "Your PG Seat,",
      highlight: "Planned Right",
      highlightClass: "from-blue-600 via-blue-700 to-indigo-800",
      tickerLabel: "Featured PG institutes",
      ticker: pg.map((c) => c.name),
      text: "Branch + college strategy for AIQ, state quota, deemed and DNB seats — round by round.",
    },
    {
      image: "/hero-bg.png",
      imagePosition: "object-[70%_40%]",
      badge: `State Counselling · ${Object.keys(STATE_AUTHORITIES).length}+ states`,
      title: "Every State's",
      highlight: "Counselling",
      highlightClass: "from-green-600 via-teal-600 to-blue-700",
      tickerLabel: "Pick your state",
      ticker: Object.keys(STATE_AUTHORITIES),
      text: "Process, colleges, fees and cut-offs for your state — all on one page.",
    },
    {
      image: "/hero/doctor.jpg",
      imagePosition: "object-[70%_30%]",
      badge: "1-to-1 Expert Guidance",
      title: "From Rank to",
      highlight: "Reporting Day",
      highlightClass: "from-red-600 via-rose-600 to-orange-600",
      tickerLabel: "We handle",
      ticker: ["Choice filling for every round", "AIQ + state quota strategy", "Document verification", "Fee, bond & stipend planning", "Reporting at the college"],
      text: "A dedicated counsellor with you at every step, from result day to joining the college.",
    },
  ];

  return (
    <>
      <HeroCarousel slides={slides} />
      {/* Scrolling college ticker */}
      <div className="bg-blue-950 border-t border-white/5 overflow-hidden py-2.5">
        <div className="marquee flex w-max gap-3">
          {[...ug, ...ug].map((c, i) => (
            <Link
              key={`${c.id}-${i}`}
              href={`/neet-ug/colleges/${c.slug}`}
              className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs sm:text-sm text-white/80 hover:bg-white/15 hover:text-white transition-colors whitespace-nowrap"
              tabIndex={i >= ug.length ? -1 : undefined}
            >
              <Building2 className="w-3.5 h-3.5 text-green-400" />
              <span className="text-white/50">{c.state} ·</span>
              <span className="font-semibold">{c.name}</span>
              <ChevronRight className="w-3.5 h-3.5 text-white/40" />
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
