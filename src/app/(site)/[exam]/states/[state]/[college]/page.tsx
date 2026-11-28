import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin, Building2, BookOpen, IndianRupee, Route, ChevronRight, Phone, CheckCircle2, BarChart3, FileCheck2, HelpCircle, Scale, ArrowRight, GraduationCap,
} from "lucide-react";
import { examFromSlug, fmtRank } from "@/lib/neet/meta";
import { getPgInstitute, getPgStateSiblings, getStates, pgRounds, pgYears, type PgRow } from "@/lib/neet/states";
import { documents } from "@/lib/neet/stateGuide";
import PgCutoffTable from "@/components/neet/PgCutoffTable";
import SectionTabs from "@/components/neet/SectionTabs";
import EnquiryButton from "@/components/neet/EnquiryButton";
import Reveal from "@/components/Reveal";

type Props = { params: Promise<{ exam: string; state: string; college: string }> };

// Hundreds of institutes — render on first visit, then cache.
export const dynamicParams = true;
export const revalidate = 86400;
export function generateStaticParams() {
  return [];
}

function load(exam: string, state: string, college: string) {
  if (examFromSlug(exam) !== "pg") return null;
  return getPgInstitute(state, college);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { exam, state, college } = await params;
  const c = load(exam, state, college);
  if (!c) return {};
  return {
    title: `${c.name} — NEET PG Fees, Courses & Cut-off 2026 | Hello Doctor`,
    description: `${c.name} (${c.state}) NEET PG: courses offered, fee, AIQ and state quota round-wise closing ranks, documents and admission process.`,
  };
}

const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const lastRank = (r: PgRow) => {
  const v = Object.values(r.ranks).filter((x): x is number => typeof x === "number");
  return v.length ? Math.max(...v) : null;
};

function H2({ icon: Icon, children, sub }: { icon: typeof Building2; children: React.ReactNode; sub?: string }) {
  return (
    <div className="flex items-start gap-3 mb-4">
      <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-green-600 text-white flex items-center justify-center shrink-0 shadow"><Icon className="w-5 h-5" /></span>
      <div>
        <h2 className="text-xl md:text-2xl font-black text-gray-900">{children}</h2>
        {sub && <p className="text-sm text-gray-500">{sub}</p>}
      </div>
    </div>
  );
}

export default async function PgCollegePage({ params }: Props) {
  const { exam, state, college } = await params;
  const c = load(exam, state, college);
  if (!c) notFound();
  const stateCard = getStates("pg").find((s) => s.slug === state);
  const authority = stateCard?.authority ?? null;
  const years = pgYears();
  const latest = years.find((y) => c.rows.some((r) => r.year === y)) ?? years[0];
  const latestRows = c.rows.filter((r) => r.year === latest);
  const siblings = getPgStateSiblings(c.state, c.slug);

  // Course × fee table (latest year)
  const courses = [...new Set(latestRows.map((r) => r.course))].sort().map((course) => {
    const rs = latestRows.filter((r) => r.course === course);
    const fees = [...new Set(rs.map((r) => r.fee).filter((f) => f != null))];
    const ur = rs.filter((r) => /^(UR|GN|GEN|OPEN)/i.test(r.category)).map(lastRank).filter((x): x is number => x !== null);
    return {
      course,
      quotas: [...new Set(rs.map((r) => r.quota))],
      fee: fees.map((f) => (typeof f === "number" ? money(f) : String(f))).join(" / ") || "—",
      ur: ur.length ? Math.max(...ur) : null,
    };
  });
  const numericFees = latestRows.map((r) => r.fee).filter((f): f is number => typeof f === "number");
  const feeText = numericFees.length
    ? Math.min(...numericFees) === Math.max(...numericFees) ? money(numericFees[0]) : `${money(Math.min(...numericFees))} – ${money(Math.max(...numericFees))}`
    : "—";
  const routes = [...new Set(c.rows.map((r) => r.route))];

  const facts = [
    { icon: Building2, label: "Type", value: c.type },
    { icon: MapPin, label: "Location", value: [c.city, c.state].filter(Boolean).join(", ") },
    { icon: BookOpen, label: "Courses allotted", value: `${courses.length} in ${latest}` },
    { icon: IndianRupee, label: "Fee (as listed)", value: feeText },
    { icon: Route, label: "Counselling", value: routes.map((r) => (r === "STATE" ? `${c.state} State` : "MCC AIQ")).join(" + ") },
  ];

  const sections = [
    { id: "about", label: "Overview" },
    { id: "admission", label: "Admission" },
    { id: "courses", label: "Courses & Fees" },
    { id: "cutoff", label: "Cut-off" },
    { id: "documents", label: "Documents" },
    { id: "other", label: `Other ${c.state} colleges` },
    { id: "faqs", label: "FAQs" },
  ];

  const topCourse = courses.filter((x) => x.ur).sort((a, b) => a.ur! - b.ur!)[0];
  const qa = [
    { q: `What is the NEET PG fee at ${c.name}?`, a: numericFees.length ? `The listed fee in ${latest} allotment data is ${feeText}, depending on the quota. Confirm whether it is per year and any hostel or other charges with the college.` : "The fee is not listed in the allotment data. Our counsellors can share the latest fee notice." },
    { q: `Which PG courses are available at ${c.name}?`, a: `${courses.length} courses were allotted in ${latest}: ${courses.slice(0, 8).map((x) => x.course).join(", ")}${courses.length > 8 ? " and more" : ""}.` },
    { q: `How do I get admission to ${c.name}?`, a: routes.length > 1 ? `Through MCC All India Quota counselling and through ${c.state} state quota counselling${authority ? ` (${authority})` : ""}. Register for both to maximise your chances.` : routes[0] === "STATE" ? `Through ${c.state} state counselling${authority ? ` conducted by ${authority}` : ""}.` : "Through MCC counselling (All India Quota / DNB)." },
    ...(topCourse ? [{ q: `Which branch is most competitive at ${c.name}?`, a: `${topCourse.course} — the UR seat closed at rank ${fmtRank(topCourse.ur!)} in ${latest}.` }] : []),
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-800 to-green-700 text-white">
        <div className="absolute -right-24 -bottom-24 w-[26rem] h-[26rem] rounded-full bg-green-400/20 blur-3xl floaty" aria-hidden />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <nav className="rise flex items-center flex-wrap gap-1 text-xs text-blue-100 mb-3">
            <Link href="/" className="hover:text-white">Home</Link><ChevronRight className="w-3 h-3" />
            <Link href="/neet-pg" className="hover:text-white">NEET PG</Link><ChevronRight className="w-3 h-3" />
            <Link href={`/neet-pg/states/${state}`} className="hover:text-white">{c.state}</Link><ChevronRight className="w-3 h-3" />
            <span className="text-white font-semibold truncate max-w-[16rem]">{c.name}</span>
          </nav>
          <div className="rise flex flex-wrap gap-2 [animation-delay:60ms]">
            <span className="rounded-full bg-green-400/20 border border-green-300/40 px-3 py-1 text-xs font-bold">{c.type}</span>
            <span className="rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs font-bold">{c.state} • NEET PG 2026</span>
          </div>
          <h1 className="rise mt-3 text-2xl md:text-4xl font-black leading-tight max-w-4xl [animation-delay:120ms]">{c.name}</h1>
          <p className="rise mt-2 text-blue-100 max-w-3xl [animation-delay:180ms]">MD / MS / DNB admission: courses, fees, AIQ & state quota cut-offs and the documents you need.</p>
          <div className="rise mt-5 flex flex-wrap gap-3 [animation-delay:240ms]">
            <EnquiryButton label="Check My Chances" className="inline-flex items-center gap-2 bg-white text-blue-800 font-bold px-5 py-3 rounded-xl hover:bg-blue-50 transition-colors" />
            <a href="tel:+919211607005" className="inline-flex items-center gap-2 border border-white/40 font-bold px-5 py-3 rounded-xl hover:bg-white/10 transition-colors"><Phone className="w-4 h-4" /> Call a Counsellor</a>
          </div>
        </div>
      </section>

      <SectionTabs sections={sections} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-14 min-w-0">
          {/* Overview */}
          <section id="about" className="scroll-mt-36">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
              {facts.map(({ icon: Icon, label, value }, i) => (
                <Reveal key={label} delay={i * 60}>
                  <div className="h-full rounded-2xl bg-white border border-gray-100 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                    <Icon className="w-5 h-5 text-blue-600 mb-2" />
                    <p className="text-[11px] uppercase font-bold text-gray-400">{label}</p>
                    <p className="text-sm font-extrabold text-gray-900">{value}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {/* Admission */}
          <section id="admission" className="scroll-mt-36">
            <Reveal><H2 icon={Scale} sub="Two routes into the same college">Admission process</H2></Reveal>
            <Reveal>
              <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-blue-950 text-white text-left">
                      <th className="px-4 py-3">Particulars</th>
                      <th className="px-4 py-3">MCC All India Quota</th>
                      <th className="px-4 py-3">{c.state} State Quota</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {[
                      ["Authority", "Medical Counselling Committee (MCC)", authority ?? `${c.state} counselling authority`],
                      ["Offered here", routes.includes("AIQ") ? "Yes" : "Not in recorded allotments", routes.includes("STATE") ? "Yes" : "Not in recorded allotments"],
                      ["Eligibility", "Any NEET PG qualified candidate", "Usually state domicile / MBBS from the state — check the bulletin"],
                      ["Registration", "mcc.nic.in", "State counselling portal"],
                      ["Bond & stipend", "As per college / state rules", `As per ${c.state} government rules`],
                    ].map(([k, a, b]) => (
                      <tr key={k} className="hover:bg-blue-50/50 transition-colors">
                        <td className="px-4 py-3 font-bold text-gray-900 whitespace-nowrap">{k}</td>
                        <td className="px-4 py-3 text-gray-700">{a}</td>
                        <td className="px-4 py-3 text-gray-700">{b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>
          </section>

          {/* Courses & fees */}
          <section id="courses" className="scroll-mt-36">
            <Reveal><H2 icon={GraduationCap} sub={`Courses allotted in ${latest}, with the fee listed for each quota`}>Courses & fees</H2></Reveal>
            <Reveal>
              <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm max-h-[560px]">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-blue-950 text-white text-left">
                      <th className="px-4 py-3">#</th>
                      <th className="px-4 py-3">Course</th>
                      <th className="px-4 py-3">Quotas</th>
                      <th className="px-4 py-3">Fee (as listed)</th>
                      <th className="px-4 py-3 text-right">UR closing {latest}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {courses.map((x, i) => (
                      <tr key={x.course} className="hover:bg-blue-50/50 transition-colors">
                        <td className="px-4 py-2.5 text-gray-400">{i + 1}</td>
                        <td className="px-4 py-2.5 font-bold text-gray-900">{x.course}</td>
                        <td className="px-4 py-2.5 text-gray-600">{x.quotas.join(", ")}</td>
                        <td className="px-4 py-2.5 whitespace-nowrap">{x.fee}</td>
                        <td className="px-4 py-2.5 text-right font-bold">{x.ur ? fmtRank(x.ur) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>
          </section>

          {/* Cut-off */}
          <section id="cutoff" className="scroll-mt-36">
            <Reveal><H2 icon={BarChart3} sub="Round-wise closing rank by course and category">Cut-off</H2></Reveal>
            <PgCutoffTable rows={c.rows} years={years} rounds={pgRounds()} stateName={c.state} />
          </section>

          {/* Documents */}
          <section id="documents" className="scroll-mt-36">
            <Reveal><H2 icon={FileCheck2} sub="Carry originals and self-attested copies when you report">Documents required</H2></Reveal>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {documents("pg").map((d, i) => (
                <Reveal key={d} delay={(i % 6) * 50}>
                  <div className="flex items-center gap-3 rounded-xl bg-white border border-gray-100 px-4 py-3 shadow-sm">
                    <span className="w-7 h-7 rounded-full bg-green-100 text-green-700 text-xs font-black flex items-center justify-center shrink-0">{i + 1}</span>
                    <span className="text-sm font-medium text-gray-800">{d}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {/* Other colleges */}
          <section id="other" className="scroll-mt-36">
            <Reveal><H2 icon={Building2} sub={`${siblings.length} more institutes in ${c.state}`}>Other colleges in {c.state}</H2></Reveal>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {siblings.slice(0, 24).map((s, i) => (
                <Reveal key={s.slug} delay={(i % 4) * 50}>
                  <Link href={`/neet-pg/states/${state}/${s.slug}`} className="group flex items-center gap-3 rounded-xl bg-white border border-gray-100 px-4 py-3 shadow-sm transition-all hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${s.type === "Government" ? "bg-green-100 text-green-800" : s.type === "Private" ? "bg-orange-100 text-orange-800" : "bg-violet-100 text-violet-800"}`}>{s.type === "DNB Hospital" ? "DNB" : s.type === "Government" ? "Govt" : "Pvt"}</span>
                    <span className="text-sm font-semibold text-gray-800 flex-1 truncate group-hover:text-blue-700">{s.name}</span>
                    <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-blue-600 transition-all group-hover:translate-x-1" />
                  </Link>
                </Reveal>
              ))}
            </div>
            <Link href={`/neet-pg/states/${state}#colleges`} className="inline-flex items-center gap-1 mt-4 text-sm font-bold text-blue-700 hover:underline">
              See all {c.state} colleges <ArrowRight className="w-4 h-4" />
            </Link>
          </section>

          {/* FAQs */}
          <section id="faqs" className="scroll-mt-36">
            <Reveal><H2 icon={HelpCircle}>FAQs</H2></Reveal>
            <div className="space-y-3">
              {qa.map((f, i) => (
                <Reveal key={f.q} delay={i * 60}>
                  <details className="group bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                    <summary className="font-semibold text-gray-900 cursor-pointer list-none flex justify-between gap-3">
                      {f.q}<span className="text-blue-600 text-xl leading-none group-open:rotate-45 transition-transform">+</span>
                    </summary>
                    <p className="text-sm text-gray-600 mt-3 fade-enter">{f.a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </section>

          <p className="text-xs text-gray-500">Courses, fees and closing ranks come from {years.join(" & ")} NEET PG allotment data. Bond, stipend and final fees are set by the state and college — confirm with the official notice.</p>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-36 self-start">
          <Reveal>
            <div className="rounded-2xl bg-gradient-to-br from-blue-700 to-green-700 text-white p-5 shadow-lg">
              <h3 className="font-black text-lg">Personalised report</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-blue-50">
                {["Colleges you can get at your rank", "AIQ + state choice list", "Fee, bond & stipend comparison", "Round-by-round support"].map((t) => (
                  <li key={t} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-300 shrink-0 mt-0.5" />{t}</li>
                ))}
              </ul>
              <EnquiryButton label="Get My Report" className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-white text-blue-800 font-bold rounded-xl py-2.5 hover:bg-blue-50 transition-colors" />
            </div>
          </Reveal>
          <Reveal delay={80}>
            <Link href={`/neet-pg/states/${state}`} className="group block rounded-2xl bg-white border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all">
              <p className="text-[11px] uppercase font-bold text-gray-400">State guide</p>
              <p className="font-extrabold text-gray-900 group-hover:text-blue-700">{c.state} NEET PG counselling</p>
              <p className="text-sm text-gray-500 mt-1">Process, all colleges, fees & cut-offs</p>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-blue-600">Open <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          </Reveal>
        </aside>
      </div>
    </>
  );
}
