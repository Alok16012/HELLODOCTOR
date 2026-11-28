"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { GraduationCap, ChevronRight, ChevronLeft, Sparkles, PhoneCall } from "lucide-react";
import EnquiryModal from "@/components/EnquiryModal";

export interface HeroSlide {
  image: string;
  imagePosition: string;
  badge: string;
  title: string;
  highlight: string;
  /** Tailwind gradient classes for the highlighted line */
  highlightClass: string;
  tickerLabel: string;
  ticker: string[];
  text: string;
}

// The client wants the hero to keep changing, roughly every second.
const SLIDE_MS = 1200;

const paths = [
  {
    label: "NEET UG",
    href: "/neet-ug",
    className: "from-lime-500 via-green-600 to-green-700 shadow-green-600/30 hover:shadow-green-600/50",
  },
  {
    label: "NEET PG",
    href: "/neet-pg",
    className: "from-blue-500 via-blue-600 to-blue-800 shadow-blue-600/30 hover:shadow-blue-600/50",
  },
];

function Plus({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`absolute pointer-events-none ${className}`} fill="currentColor" aria-hidden>
      <path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z" />
    </svg>
  );
}

/** One name per slide visit, so each cycle shows a different college. */
function Featured({ items, start }: { items: string[]; start: number }) {
  return <span className="rise block truncate [animation-delay:120ms]">{items[start % items.length]}</span>;
}

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [enquiry, setEnquiry] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = slides.length;

  const go = useCallback((to: number) => {
    setActive(((to % n) + n) % n);
    setCycle((c) => c + 1);
  }, [n]);

  useEffect(() => {
    const t = setTimeout(() => go(active + 1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [active, cycle, go]);

  const s = slides[active];

  return (
    <section
      className="relative overflow-hidden bg-sky-50 min-h-[600px] lg:min-h-[clamp(600px,46vw,740px)]"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
      aria-roledescription="carousel"
    >
      {/* Background slides: cross-fade + slow zoom */}
      <div className="absolute inset-y-0 right-0 w-full lg:w-[68%]">
        {slides.map((sl, idx) => (
          <div
            key={sl.image}
            className={`absolute inset-0 overflow-hidden transition-opacity duration-500 ease-out ${idx === active ? "opacity-100" : "opacity-0"}`}
            aria-hidden={idx !== active}
          >
            <Image
              key={idx === active ? `on-${active}` : `off-${idx}`}
              src={sl.image}
              alt=""
              fill
              priority={idx === 0}
              sizes="(max-width: 1024px) 100vw, 68vw"
              className={`object-cover ${sl.imagePosition} ${idx === active ? "ken-burns" : ""}`}
            />
          </div>
        ))}
        <div className="hidden lg:block absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-white to-transparent" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 via-40% to-white/10 lg:from-white lg:via-white/80 lg:via-35% lg:to-transparent lg:to-65%" />
      <div className="absolute inset-0 bg-gradient-to-b from-sky-100/40 via-transparent to-transparent" />

      {/* Floating decorations */}
      <Plus className="floaty top-6 left-6 w-14 h-14 text-sky-200/70" />
      <Plus className="floaty hidden lg:block top-[22%] right-[20%] w-16 h-16 text-sky-300/50 [animation-delay:-1.5s]" />
      <Plus className="floaty hidden lg:block top-[50%] left-[58%] w-12 h-12 text-sky-300/50 [animation-delay:-3s]" />

      {/* Swinging "free counselling" tag */}
      <button
        type="button"
        onClick={() => setEnquiry(true)}
        className="swing hidden md:flex absolute top-0 right-10 lg:right-16 z-20 flex-col items-center"
      >
        <span className="w-px h-10 bg-red-400" />
        <span className="pulse-ring rounded-xl bg-red-600 text-white text-xs font-black uppercase tracking-wide px-4 py-2 shadow-lg flex items-center gap-1.5">
          <PhoneCall className="w-3.5 h-3.5" /> Free Counselling
        </span>
      </button>

      {/* Content — keyed by slide so every child re-runs its entry animation */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-44 sm:pt-16 lg:pt-20 lg:pb-56">
        <div key={cycle} aria-live="polite" className="[&_.rise]:[animation-duration:450ms]">
          <div className="rise inline-flex items-center gap-2 rounded-full border-2 border-green-400/70 bg-white/85 backdrop-blur px-4 py-1.5 shadow-sm text-sm sm:text-base font-bold text-blue-900">
            <Sparkles className="w-4 h-4 text-green-600" /> {s.badge}
          </div>

          <h1 className="mt-4 font-black tracking-tight leading-[0.95]">
            <span className="rise block text-4xl sm:text-6xl lg:text-7xl text-blue-950 [animation-delay:30ms]">{s.title}</span>
            <span className={`rise block text-5xl sm:text-7xl lg:text-[5.5rem] bg-gradient-to-r ${s.highlightClass} bg-clip-text text-transparent pb-2 [animation-delay:60ms]`}>
              {s.highlight}
            </span>
          </h1>
          <div className="rise mt-2 h-1.5 w-40 rounded-full bg-gradient-to-r from-green-600 to-blue-700 [animation-delay:90ms]" />

          <div className="rise mt-6 max-w-xl rounded-2xl border border-blue-100 bg-white/85 backdrop-blur px-5 py-3 shadow-sm [animation-delay:110ms]">
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-600">{s.tickerLabel}</p>
            <p className="text-lg sm:text-xl font-extrabold text-blue-950 min-h-[1.75rem] truncate">
              <Featured items={s.ticker} start={Math.floor(cycle / n)} />
            </p>
          </div>

          <p className="rise mt-5 text-lg sm:text-xl text-gray-700 leading-snug max-w-xl [animation-delay:140ms]">{s.text}</p>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-4 sm:gap-5">
          {paths.map((p) => (
            <Link
              key={p.label}
              href={p.href}
              className={`group inline-flex items-center justify-between sm:justify-start gap-5 rounded-2xl bg-gradient-to-r ${p.className} px-6 sm:px-8 py-4 sm:py-5 text-white shadow-xl ring-1 ring-white/30 transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] active:scale-95 sm:min-w-[19rem]`}
            >
              <GraduationCap className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 transition-transform group-hover:rotate-[-8deg]" />
              <span className="h-10 w-px bg-white/40" />
              <span className="flex-1 text-2xl sm:text-3xl font-extrabold tracking-tight">{p.label}</span>
              <ChevronRight className="w-7 h-7 transition-transform group-hover:translate-x-1.5" />
            </Link>
          ))}
        </div>

        {/* Controls */}
        <div className="mt-8 flex items-center gap-3">
          <button
            type="button"
            onClick={() => go(active - 1)}
            className="w-10 h-10 rounded-full bg-white/90 border border-blue-100 shadow flex items-center justify-center text-blue-800 hover:bg-blue-600 hover:text-white transition-colors"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            {slides.map((sl, idx) => (
              <button
                key={sl.image}
                type="button"
                onClick={() => go(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`relative h-2.5 rounded-full overflow-hidden transition-all duration-300 ${idx === active ? "w-12 bg-blue-200" : "w-2.5 bg-blue-300/70 hover:bg-blue-400"}`}
              >
                {idx === active && (
                  <span
                    key={cycle}
                    className="absolute inset-0 origin-left bg-gradient-to-r from-green-500 to-blue-600"
                    style={{ animation: `progress ${SLIDE_MS}ms linear both` }}
                  />
                )}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(active + 1)}
            className="w-10 h-10 rounded-full bg-white/90 border border-blue-100 shadow flex items-center justify-center text-blue-800 hover:bg-blue-600 hover:text-white transition-colors"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Bottom waves */}
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-32 sm:h-40 lg:h-48 pointer-events-none"
        aria-hidden
      >
        <defs>
          <linearGradient id="hero-wave-green" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#8ccf4d" />
            <stop offset="1" stopColor="#3d8f2f" />
          </linearGradient>
          <linearGradient id="hero-wave-blue" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#0a2e3b" />
            <stop offset="0.6" stopColor="#0f7690" />
            <stop offset="1" stopColor="#2a9db3" />
          </linearGradient>
        </defs>
        <path d="M0 40 C 260 120, 520 200, 820 210 C 1080 218, 1280 170, 1440 110 L1440 260 L0 260 Z" fill="url(#hero-wave-green)" opacity="0.9" />
        <path d="M0 90 C 280 170, 560 230, 860 232 C 1100 234, 1300 190, 1440 150 L1440 260 L0 260 Z" fill="url(#hero-wave-blue)" />
        <path d="M0 170 C 320 220, 640 250, 940 248 C 1160 246, 1320 222, 1440 200 L1440 260 L0 260 Z" fill="url(#hero-wave-green)" opacity="0.85" />
        <path d="M0 215 C 360 250, 720 262, 1040 256 C 1220 252, 1360 240, 1440 232 L1440 260 L0 260 Z" fill="#0a2e3b" />
      </svg>

      {enquiry && <EnquiryModal onClose={() => setEnquiry(false)} />}
    </section>
  );
}
