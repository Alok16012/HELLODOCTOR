"use client";
import { useEffect, useRef, useState } from "react";

/** Sticky in-page tab bar that follows the section you're reading. */
export default function SectionTabs({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  // Keep the active tab scrolled into view on small screens.
  useEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    el?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);

  return (
    <div className="sticky top-[92px] z-30 bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm">
      <div ref={bar} className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1.5 overflow-x-auto scrollbar-hide py-2">
        {sections.map((s) => (
          <a
            key={s.id}
            data-id={s.id}
            href={`#${s.id}`}
            onClick={() => setActive(s.id)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-bold transition-all duration-300 ${
              active === s.id ? "bg-blue-600 text-white shadow-md shadow-blue-600/30" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            {s.label}
          </a>
        ))}
      </div>
    </div>
  );
}
