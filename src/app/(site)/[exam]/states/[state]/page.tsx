import type { Metadata } from "next";
import { requireExam } from "@/lib/neet/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ClipboardList, Building2, IndianRupee, BarChart3, FileCheck2, HelpCircle, ShieldCheck, Landmark, Phone, Crown, ChevronRight, CheckCircle2, Scale,
} from "lucide-react";
import { EXAM, EXAM_SLUGS, examFromSlug, fmtRank } from "@/lib/neet/meta";
import { getStatePage, getStates, type PgCollegeSummary } from "@/lib/neet/states";
import { documents, eligibility, faqs, processSteps } from "@/lib/neet/stateGuide";
import SectionTabs from "@/components/neet/SectionTabs";
import StateColleges, { type CollegeItem } from "@/components/neet/StateColleges";
import EnquiryButton from "@/components/neet/EnquiryButton";
import Reveal from "@/components/Reveal";

type Props = { params: Promise<{ exam: string; state: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return EXAM_SLUGS.flatMap((slug) => getStates(examFromSlug(slug)!).map((s) => ({ exam: slug, state: s.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { exam: ex, state } = await params;
  const exam = requireExam(ex);
  const page = getStatePage(exam, state);
  if (!page) return {};
  const e = EXAM[exam];
  return {
    title: `${page.card.name} ${e.label} Counselling 2026 — Process, Colleges, Fees & Cut-offs | Hello Doctor`,
    description: `${page.card.name} ${e.label} counselling 2026: state quota process, ${page.card.colleges} colleges, fees, closing ranks, documents required and FAQs.`,
  };
}

const lakh = (n: number) => (n >= 100000 ? `₹${(n / 100000).toLocaleString("en-IN", { maximumFractionDigits: 2 })} L` : `₹${n.toLocaleString("en-IN")}`);
const range = (r: { min: number; max: number } | null) => (!r ? "—" : r.min === r.max ? lakh(r.min) : `${lakh(r.min)} – ${lakh(r.max)}`);

function SectionTitle({ icon: Icon, title, sub }: { icon: typeof Building2; title: string; sub?: string }) {
  return (
    <div className="flex items-start gap-3 mb-5">
      <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-green-600 text-white flex items-center justify-center shrink-0 shadow-md"><Icon className="w-5 h-5" /></span>
      <div>
        <h2 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight">{title}</h2>
        {sub && <p className="text-gray-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default async function StatePage({ params }: Props) {
  const { exam: ex, state } = await params;
  const exam = requireExam(ex);
  const page = getStatePage(exam, state);
  if (!page) notFound();
  const e = EXAM[exam];
  const { card } = page;
  const steps = processSteps(exam, card.name, card.authority);
  const rules = eligibility(exam, card.name);
  const docs = documents(exam);
  const qa = faqs(exam, card.name, card.authority, card.colleges);

  // College cards
  let items: CollegeItem[];
  let groups: string[];
  if (page.exam === "ug") {
    const groupOf = (t: string) => (t === "Government" ? "Government" : t === "Deemed" ? "Deemed" : t === "AIIMS" || t === "JIPMER" ? "AIIMS" : "Central / ESIC");
    items = page.colleges.map((c) => ({
      name: c.name,
      href: `/${e.slug}/colleges/${c.slug}`,
      group: groupOf(c.type),
      facts: [
        { label: "MCC seats", value: Object.entries(c.seats).map(([k, v]) => `${v} ${k}`).join(" · ") || "—" },
        { label: c.closingLabel ?? "Closing rank", value: c.closing ? `AIR ${fmtRank(c.closing)}` : "—" },
      ],
    }));
    groups = ["Government", "AIIMS", "Central / ESIC", "Deemed"].filter((g) => items.some((i) => i.group === g));
  } else {
    items = page.colleges.map((c: PgCollegeSummary) => ({
      name: c.name,
      href: `/${e.slug}/states/${card.slug}/${c.slug}`,
      group: c.type,
      city: c.city,
      facts: [
        { label: "Fee (as listed)", value: range(c.fee) },
        { label: `Top UR closing ${page.latestYear}`, value: c.topClosing ? fmtRank(c.topClosing) : "—" },
        { label: "Courses", value: String(c.courses) },
        { label: "Counselling", value: c.routes.map((r) => (r === "STATE" ? "State" : "AIQ")).join(" + ") },
      ],
    }));
    groups = ["Government", "Private", "DNB Hospital"].filter((g) => items.some((i) => i.group === g));
  }

  const sections = [
    { id: "overview", label: "Overview" },
    { id: "process", label: "Counselling Process" },
    { id: "eligibility", label: "Eligibility" },
    { id: "colleges", label: "Colleges" },
    ...(page.exam === "pg" ? [{ id: "fees", label: "Fees" }] : []),
    { id: "cutoffs", label: "Cut-offs" },
    { id: "documents", label: "Documents" },
    { id: "faqs", label: "FAQs" },
  ];

  const quick = [
    { id: "process", icon: ClipboardList, eyebrow: "Step by step", title: "Counselling Process", tone: "from-sky-500 to-blue-600" },
    { id: "colleges", icon: Building2, eyebrow: `${card.colleges} listed`, title: "Colleges", tone: "from-green-500 to-emerald-600" },
    page.exam === "pg"
      ? { id: "fees", icon: IndianRupee, eyebrow: "Govt vs private", title: "Fee Structure", tone: "from-amber-500 to-orange-600" }
      : { id: "colleges", icon: IndianRupee, eyebrow: "MCC seat matrix", title: "Seats", tone: "from-amber-500 to-orange-600" },
    { id: "cutoffs", icon: BarChart3, eyebrow: page.exam === "pg" ? `${page.latestYear} state quota` : `${e.latestYear} MCC`, title: "Cut-offs", tone: "from-violet-500 to-purple-600" },
    { id: "documents", icon: FileCheck2, eyebrow: `${docs.length} documents`, title: "Documents Required", tone: "from-rose-500 to-red-600" },
    { id: "faqs", icon: HelpCircle, eyebrow: "Quick answers", title: "FAQs", tone: "from-teal-500 to-cyan-600" },
  ];

  return (
    <>
      {/* State hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-800 to-green-700 text-white">
        <div className="absolute -right-20 -top-20 w-[28rem] h-[28rem] rounded-full bg-white/10 blur-3xl floaty" aria-hidden />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-14 flex flex-col md:flex-row md:items-center gap-8">
          <div className="flex-1">
            <nav className="rise flex items-center flex-wrap gap-1 text-xs text-blue-100 mb-3">
              <Link href="/" className="hover:text-white">Home</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href={`/${e.slug}`} className="hover:text-white">{e.label}</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white font-semibold">{card.name}</span>
            </nav>
            <p className="rise text-sm font-black tracking-[0.2em] text-green-300 uppercase [animation-delay:60ms]">{card.name} • {e.label} 2026</p>
            <h1 className="rise mt-2 text-3xl md:text-5xl font-black leading-tight [animation-delay:120ms]">
              {card.name} {e.label} Counselling
              <span className="block text-yellow-300">Process, Colleges & Cut-offs</span>
            </h1>
            <p className="rise mt-3 text-blue-100 max-w-2xl [animation-delay:180ms]">
              Everything for {card.name} state quota {e.courses} admission on one page{card.authority ? ` — conducted by ${card.authority}` : ""}.
            </p>
            <div className="rise mt-5 flex flex-wrap gap-3 [animation-delay:240ms]">
              <EnquiryButton label={`Get My ${card.name} Plan`} className="inline-flex items-center gap-2 bg-white text-blue-800 font-bold px-5 py-3 rounded-xl hover:bg-blue-50 transition-colors" />
              <a href="tel:+919211607005" className="inline-flex items-center gap-2 border border-white/40 font-bold px-5 py-3 rounded-xl hover:bg-white/10 transition-colors">
                <Phone className="w-4 h-4" /> Call a Counsellor
              </a>
            </div>
          </div>
          <div className="rise [animation-delay:200ms] flex md:flex-col items-center gap-4">
            <span className="floaty w-28 h-28 md:w-36 md:h-36 rounded-full bg-white/15 border-4 border-white/30 flex items-center justify-center text-4xl md:text-5xl font-black shadow-2xl">{card.code}</span>
            <div className="grid grid-cols-3 md:grid-cols-1 gap-2 text-center">
              {[
                { v: card.colleges, l: exam === "ug" ? "Colleges" : "Institutes" },
                { v: card.government, l: "Government" },
                { v: card.private, l: exam === "ug" ? "Deemed" : "Private" },
              ].map((s) => (
                <div key={s.l} className="rounded-xl bg-white/10 border border-white/15 px-4 py-2">
                  <p className="text-xl font-black">{s.v}</p>
                  <p className="text-[11px] text-blue-100">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <SectionTabs sections={sections} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-16">
        {/* Overview */}
        <section id="overview" className="scroll-mt-36">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {quick.map(({ id, icon: Icon, eyebrow, title, tone }, i) => (
              <Reveal key={title} delay={i * 70}>
                <a href={`#${id}`} className="group flex items-center gap-3 sm:gap-4 h-full rounded-2xl bg-white border border-gray-100 p-4 sm:p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <span className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tone} text-white flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}><Icon className="w-6 h-6" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-bold uppercase tracking-wide text-gray-400">{eyebrow}</span>
                    <span className="block font-extrabold text-gray-900 leading-tight">{title}</span>
                  </span>
                  <ChevronRight className="hidden sm:block w-5 h-5 text-gray-300 transition-all group-hover:text-blue-600 group-hover:translate-x-1" />
                </a>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-8">
            <div className="flex items-center gap-2 mb-3"><Scale className="w-5 h-5 text-blue-600" /><h3 className="text-xl font-black text-gray-900">MCC All India Quota vs {card.name} State Quota</h3></div>
            <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-blue-950 text-white text-left">
                    <th className="px-4 py-3 font-bold">Particulars</th>
                    <th className="px-4 py-3 font-bold">MCC All India Quota</th>
                    <th className="px-4 py-3 font-bold">{card.name} State Quota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {[
                    ["Conducted by", "Medical Counselling Committee (MCC), DGHS", card.authority ?? `${card.name} state counselling authority`],
                    ["Seat share (govt colleges)", exam === "ug" ? "15%" : "50%", exam === "ug" ? "85%" : "50%"],
                    ["Private college seats", "Deemed universities only", "Government quota, management, NRI (and minority where applicable)"],
                    ["Who can apply", "Candidates from every state", "Usually state domicile; some seats open to all — check the bulletin"],
                    ["Registration", "mcc.nic.in", "State counselling portal"],
                    ["Rounds", "Round 1, 2, 3 + stray vacancy", "Round 1, 2, mop-up + stray vacancy"],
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

        {/* Process */}
        <section id="process" className="scroll-mt-36">
          <Reveal><SectionTitle icon={ClipboardList} title={`${card.name} ${e.label} counselling process`} sub="How state quota counselling runs, round by round" /></Reveal>
          <ol className="relative border-l-4 border-blue-100 ml-5 space-y-5">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 60} className="relative pl-8">
                <span className="absolute -left-[22px] top-0 w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-green-600 text-white font-black flex items-center justify-center ring-4 ring-white shadow">{i + 1}</span>
                <div className="rounded-2xl bg-white border border-gray-100 p-4 shadow-sm transition-shadow hover:shadow-md">
                  <h3 className="font-extrabold text-gray-900">{s.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* Eligibility */}
        <section id="eligibility" className="scroll-mt-36">
          <Reveal><SectionTitle icon={ShieldCheck} title="Eligibility & seat types" sub={`Who can take ${card.name} state quota seats`} /></Reveal>
          <div className="grid md:grid-cols-3 gap-4">
            {rules.map((r, i) => (
              <Reveal key={r.title} delay={i * 80}>
                <div className="h-full rounded-2xl bg-white border-t-4 border-green-500 border-x border-b border-x-gray-100 border-b-gray-100 p-5 shadow-sm">
                  <h3 className="font-extrabold text-gray-900 mb-1">{r.title}</h3>
                  <p className="text-sm text-gray-600">{r.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Colleges */}
        <section id="colleges" className="scroll-mt-36">
          <Reveal>
            <SectionTitle
              icon={Building2}
              title={`${card.name} ${e.label} colleges`}
              sub={page.exam === "ug" ? `${card.colleges} MCC-participating colleges · tap a college for round-wise cut-offs` : `${card.colleges} institutes · tap a college for fees, seats and round-wise cut-offs`}
            />
          </Reveal>
          <StateColleges items={items} groups={groups} />
        </section>

        {/* Fees (PG) */}
        {page.exam === "pg" && (
          <section id="fees" className="scroll-mt-36">
            <Reveal><SectionTitle icon={IndianRupee} title={`${card.name} PG fee structure`} sub={`Fees as listed in ${page.latestYear} allotment data — confirm fee period and extra charges with the college`} /></Reveal>
            <Reveal>
              <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-blue-950 text-white text-left">
                      <th className="px-4 py-3">College</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Govt quota / AIQ</th>
                      <th className="px-4 py-3">Private – open</th>
                      <th className="px-4 py-3">NRI</th>
                      <th className="px-4 py-3">Minority</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {page.colleges
                      .filter((c) => c.type !== "DNB Hospital")
                      .sort((a, b) => a.type.localeCompare(b.type) || (a.fee?.min ?? 0) - (b.fee?.min ?? 0))
                      .map((c) => (
                        <tr key={c.slug} className="hover:bg-blue-50/50 transition-colors">
                          <td className="px-4 py-3 font-semibold">
                            <Link href={`/${e.slug}/states/${card.slug}/${c.slug}`} className="text-blue-700 hover:underline">{c.name}</Link>
                          </td>
                          <td className="px-4 py-3">{c.type}</td>
                          <td className="px-4 py-3 whitespace-nowrap">{range(c.feeGovt)}</td>
                          <td className="px-4 py-3 whitespace-nowrap">{range(c.feeOpen)}</td>
                          <td className="px-4 py-3 whitespace-nowrap">{range(c.feeNri)}</td>
                          <td className="px-4 py-3 whitespace-nowrap">{range(c.feeMinority)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </Reveal>
            {page.colleges.some((c) => c.type === "DNB Hospital") && (
              <p className="text-xs text-gray-500 mt-2">DNB hospitals are listed under Colleges; their fee is shown on each hospital&apos;s page.</p>
            )}
          </section>
        )}

        {/* Cut-offs */}
        <section id="cutoffs" className="scroll-mt-36">
          {page.exam === "pg" ? (
            <>
              <Reveal><SectionTitle icon={BarChart3} title={`${card.name} state quota cut-off ${page.latestYear}`} sub="Branch-wise UR closing rank — the most and least competitive college for each branch" /></Reveal>
              {page.branches.length ? (
                <Reveal>
                  <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm max-h-[560px]">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0">
                        <tr className="bg-blue-950 text-white text-left">
                          <th className="px-4 py-3">Branch</th>
                          <th className="px-4 py-3">Toughest college</th>
                          <th className="px-4 py-3 text-right">Closing</th>
                          <th className="px-4 py-3">Easiest college</th>
                          <th className="px-4 py-3 text-right">Closing</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {page.branches.map((b) => (
                          <tr key={b.course} className="hover:bg-blue-50/50 transition-colors">
                            <td className="px-4 py-3 font-bold text-gray-900">{b.course}</td>
                            <td className="px-4 py-3"><Link href={`/${e.slug}/states/${card.slug}/${b.toughest.slug}`} className="text-blue-700 hover:underline">{b.toughest.college}</Link></td>
                            <td className="px-4 py-3 text-right font-bold">{fmtRank(b.toughest.rank)}</td>
                            <td className="px-4 py-3"><Link href={`/${e.slug}/states/${card.slug}/${b.easiest.slug}`} className="text-blue-700 hover:underline">{b.easiest.college}</Link></td>
                            <td className="px-4 py-3 text-right font-bold">{fmtRank(b.easiest.rank)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Reveal>
              ) : (
                <p className="text-gray-500">No state quota UR allotments recorded for {card.name} in {page.latestYear}. Open a college for its AIQ cut-offs.</p>
              )}
            </>
          ) : (
            <>
              <Reveal><SectionTitle icon={BarChart3} title={`${card.name} MBBS/BDS cut-off (MCC ${e.latestYear})`} sub="All India Quota UR closing rank for each college — state quota ranks are shared by our counsellors" /></Reveal>
              <Reveal>
                <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-blue-950 text-white text-left">
                        <th className="px-4 py-3">College</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3 text-right">UR closing AIR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {page.colleges.filter((c) => c.closing).map((c) => (
                        <tr key={c.slug} className="hover:bg-blue-50/50 transition-colors">
                          <td className="px-4 py-3"><Link href={`/${e.slug}/colleges/${c.slug}`} className="font-semibold text-blue-700 hover:underline">{c.name}</Link></td>
                          <td className="px-4 py-3">{c.type}</td>
                          <td className="px-4 py-3 text-right font-bold">{fmtRank(c.closing!)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Reveal>
            </>
          )}
        </section>

        {/* Documents */}
        <section id="documents" className="scroll-mt-36">
          <Reveal><SectionTitle icon={FileCheck2} title="Documents required" sub="Commonly asked at registration and reporting — confirm the final list in the official bulletin" /></Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {docs.map((d, i) => (
              <Reveal key={d} delay={(i % 6) * 50}>
                <div className="flex items-center gap-3 rounded-xl bg-white border border-gray-100 px-4 py-3 shadow-sm">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-sm font-medium text-gray-800">{d}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Personalised CTA */}
        <Reveal>
          <div className="bg-gradient-to-r from-blue-700 to-green-700 rounded-3xl p-6 md:p-10 flex flex-col md:flex-row items-center gap-6 text-white">
            <Crown className="w-12 h-12 text-yellow-300 shrink-0 floaty" />
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-black mb-1">Personalised {card.name} counselling report</h2>
              <p className="text-blue-100">Colleges you can get at your rank in {card.name} and MCC, a ready choice list, fee & bond comparison and round-by-round support.</p>
            </div>
            <EnquiryButton label="Get My Report" className="inline-flex items-center justify-center gap-2 bg-white text-blue-800 font-bold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors" />
          </div>
        </Reveal>

        {/* FAQs */}
        <section id="faqs" className="scroll-mt-36 max-w-4xl">
          <Reveal><SectionTitle icon={HelpCircle} title={`${card.name} ${e.label} — FAQs`} /></Reveal>
          <div className="space-y-3">
            {qa.map((f, i) => (
              <Reveal key={f.q} delay={i * 60}>
                <details className="group bg-white border border-gray-100 rounded-xl p-4 shadow-sm open:shadow-md transition-shadow">
                  <summary className="font-semibold text-gray-900 cursor-pointer list-none flex justify-between gap-3">
                    {f.q}<span className="text-blue-600 text-xl leading-none group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="text-sm text-gray-600 mt-3 fade-enter">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </section>

        <p className="text-xs text-gray-500 flex items-start gap-2">
          <Landmark className="w-4 h-4 shrink-0" />
          {page.exam === "pg"
            ? `College list, fees and state quota closing ranks come from ${page.latestYear} allotment data. Process and documents are general guidance — always follow ${card.authority ?? "the state authority"}'s official notice for dates, eligibility and fees.`
            : `College list and closing ranks come from official MCC ${e.latestYear} allotment results. Process and documents are general guidance — always follow ${card.authority ?? "the state authority"}'s official notice.`}
        </p>
      </div>
    </>
  );
}
