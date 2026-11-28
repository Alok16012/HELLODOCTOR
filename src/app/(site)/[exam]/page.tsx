import Link from "next/link";
import type { Metadata } from "next";
import { requireExam } from "@/lib/neet/server";
import {
  Building2, BarChart3, GitCompare, ListChecks, CalendarDays, Crown, ArrowRight, Phone, MapPin, Landmark, Hospital, GraduationCap, CheckCircle2,
} from "lucide-react";
import { EXAM, type Exam } from "@/lib/neet/meta";
import { getStates } from "@/lib/neet/states";
import EnquiryButton from "@/components/neet/EnquiryButton";
import StatePicker from "@/components/neet/StatePicker";
import Reveal from "@/components/Reveal";

type Props = { params: Promise<{ exam: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const exam = requireExam((await params).exam);
  const e = EXAM[exam];
  return {
    title: `${e.label} Counselling 2026 — State-wise Process, Colleges, Fees & Cut-offs | Hello Doctor`,
    description: `Pick your state for ${e.label} (${e.courses}) counselling 2026: process, colleges, fees, cut-offs and documents, plus MCC All India Quota guidance from Hello Doctor.`,
  };
}

const FAQ: Record<Exam, { q: string; a: string }[]> = {
  ug: [
    { q: "Which seats does MCC counselling cover?", a: "MCC conducts counselling for 15% All India Quota seats in government medical and dental colleges, plus 100% seats of AIIMS, JIPMER, Central Universities, ESIC and Deemed Universities. The remaining 85% state quota seats are filled by each state's own counselling authority." },
    { q: "Where does your cut-off data come from?", a: "Every closing rank on this site is taken from MCC's official allotment results — Round 1, 2, 3 and the stray vacancy round — for 2024, 2025 and 2026. We record the opening and closing All India Rank for each college, course, quota and category." },
    { q: "Does a closing rank guarantee a seat next year?", a: "No. Cut-offs move every year with seat additions, exam difficulty and how candidates fill choices. Use our Safe / Moderate / Risky / Dream groups as a guide and keep a balanced choice list." },
    { q: "Can a reserved-category student get an open (UR) seat?", a: "Yes. Open seats are available to everyone on merit, so OBC, SC, ST and EWS candidates are considered for both open seats and their own reserved seats. Our predictor checks both." },
    { q: "Do I need to register for both MCC and state counselling?", a: "Usually yes — they are separate processes with separate registrations and fees. Our counsellors help you plan both so you don't miss a better seat." },
  ],
  pg: [
    { q: "Which PG seats does MCC counselling cover?", a: "MCC conducts counselling for 50% All India Quota MD/MS/Diploma seats in government colleges, 100% seats of Deemed and Central Universities (including DU, BHU, AMU internal quotas) and DNB / DNB Diploma seats of NBEMS-accredited hospitals." },
    { q: "Where does the PG cut-off data come from?", a: "All closing ranks are taken from MCC's official PG allotment results for 2023, 2024 and 2025 (Round 1, 2, 3 and stray). Each row shows the opening and closing rank for a college, degree, branch, quota and category." },
    { q: "What is the difference between MD/MS and DNB seats?", a: "MD/MS seats are in NMC-recognised medical colleges; DNB seats are run by NBEMS in accredited hospitals. Both are recognised postgraduate qualifications, and DNB seats often close at higher ranks in the same branch." },
    { q: "How should I balance branch vs college?", a: "Most candidates rank branches first and then colleges, but a strong government college in a slightly less preferred branch can be a better option than a weak private seat. Our choice filling advisor shows both views." },
    { q: "Are state quota PG cut-offs included?", a: "Yes — pick your state above to see state quota closing ranks and fees for each college, alongside the All India Quota cut-offs." },
  ],
};

export default async function ExamHub({ params }: Props) {
  const exam = requireExam((await params).exam);
  const e = EXAM[exam];
  const slug = e.slug;
  const states = getStates(exam);
  const colleges = states.reduce((n, s) => n + s.colleges, 0);

  const central = exam === "ug"
    ? [
        { icon: Landmark, badge: "15% AIQ", title: "MCC All India Quota", desc: "15% of government MBBS/BDS seats in every state, open to all candidates.", href: `/${slug}/cutoffs` },
        { icon: Hospital, badge: "100%", title: "AIIMS, JIPMER & Central", desc: "All seats of AIIMS, JIPMER, central universities and ESIC colleges via MCC.", href: `/${slug}/colleges` },
        { icon: GraduationCap, badge: "Deemed", title: "Deemed Universities", desc: "100% of deemed university seats, including paid and NRI seats, via MCC.", href: `/${slug}/colleges` },
      ]
    : [
        { icon: Landmark, badge: "50% AIQ", title: "MCC All India Quota", desc: "50% of government MD/MS/Diploma seats in every state, open to all candidates.", href: `/${slug}/cutoffs` },
        { icon: Hospital, badge: "NBEMS", title: "DNB & NBE Diploma", desc: "DNB post-MBBS and diploma seats in NBEMS-accredited hospitals.", href: `/${slug}/institutions` },
        { icon: GraduationCap, badge: "Deemed", title: "Deemed & Central Universities", desc: "100% seats of deemed universities plus DU, BHU, AMU internal quotas.", href: `/${slug}/colleges` },
      ];

  const tools = [
    { href: `/${slug}/colleges`, icon: Building2, title: "College Info", desc: "Every college with round-wise closing ranks." },
    { href: `/${slug}/cutoffs`, icon: BarChart3, title: "Cut-offs", desc: `Opening and closing ranks, ${e.years[e.years.length - 1]}–${e.years[0]}.` },
    { href: `/${slug}/compare`, icon: GitCompare, title: "Cut-off Comparison", desc: "Compare up to 3 colleges side by side." },
    { href: `/${slug}/choice-filling`, icon: ListChecks, title: "Choice Filling Advisor", desc: "An ordered choice list for your rank." },
    { href: `/${slug}/schedule`, icon: CalendarDays, title: "Schedule & Seats", desc: "MCC round dates and the seat matrix." },
    { href: `/${slug}/premium`, icon: Crown, title: "Premium Counselling", desc: "A senior counsellor from rank to reporting." },
  ];

  return (
    <>
      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-700 to-green-700 text-white">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-white/10 blur-2xl floaty" aria-hidden />
        <div className="absolute -left-16 bottom-0 w-72 h-72 rounded-full bg-green-400/20 blur-2xl floaty [animation-delay:-2s]" aria-hidden />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">
          <p className="rise inline-flex items-center gap-2 bg-white/15 px-4 py-1.5 rounded-full text-sm font-bold">
            <MapPin className="w-4 h-4" /> {states.length} states · {colleges.toLocaleString("en-IN")} {exam === "ug" ? "colleges" : "institutes"}
          </p>
          <h1 className="rise mt-4 text-3xl md:text-5xl font-black leading-tight [animation-delay:80ms]">
            {e.label} Counselling 2026
            <span className="block text-yellow-300">Select your state</span>
          </h1>
          <p className="rise mt-3 text-blue-100 text-lg max-w-2xl [animation-delay:160ms]">
            Choose a state to see its complete counselling guide — process, colleges, fees, cut-offs and documents — on one page.
          </p>
          <div className="rise mt-5 flex flex-wrap gap-2 [animation-delay:240ms]">
            {["Process", "Colleges", "Fees", "Cut-offs", "Documents", "FAQs"].map((t) => (
              <span key={t} className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-300" /> {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* State picker — the main job of this screen */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-1">State-wise counselling</h2>
        <p className="text-gray-500 mb-6">{exam === "ug" ? "85%" : "50%"} of government seats and all private college seats are filled by state counselling.</p>
        <StatePicker slug={slug} states={states} />
      </section>

      {/* Central counselling */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
        <Reveal>
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-1">Central counselling (MCC)</h2>
          <p className="text-gray-500 mb-6">{e.counselling}.</p>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-4">
          {central.map(({ icon: Icon, badge, title, desc, href }, i) => (
            <Reveal key={title} delay={i * 90}>
              <Link href={href} className="group block h-full rounded-2xl border-2 border-blue-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-400 hover:shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110"><Icon className="w-6 h-6" /></span>
                  <span className="rounded-full bg-green-100 text-green-800 text-xs font-black px-3 py-1">{badge}</span>
                </div>
                <h3 className="text-lg font-extrabold text-gray-900">{title}</h3>
                <p className="text-sm text-gray-500 mt-1 mb-4">{desc}</p>
                <span className="text-sm font-bold text-blue-600 inline-flex items-center gap-1">View details <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Personalised plan */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
        <Reveal>
          <div className="bg-gradient-to-r from-blue-700 to-green-700 rounded-3xl p-6 md:p-10 flex flex-col md:flex-row items-center gap-6 text-white">
            <Crown className="w-12 h-12 text-yellow-300 shrink-0 floaty" />
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-black mb-1">Get a personalised counselling plan</h2>
              <p className="text-blue-100">Your college list for AIQ + your state, round-by-round choice filling, document checks and reporting support.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <EnquiryButton label="Get My Plan" className="inline-flex items-center justify-center gap-2 bg-white text-blue-800 font-bold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors" />
              <a href="tel:+919211607005" className="inline-flex items-center justify-center gap-2 border border-white/40 font-bold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors">
                <Phone className="w-4 h-4" /> Call Now
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Tools */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <Reveal><h2 className="text-2xl font-black text-gray-900 mb-5">More {e.label} tools</h2></Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map(({ href, icon: Icon, title, desc }, i) => (
            <Reveal key={href} delay={(i % 3) * 80}>
              <Link href={href} className="group flex items-center gap-4 h-full bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all duration-300 hover:-translate-y-0.5">
                <span className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors"><Icon className="w-5 h-5" /></span>
                <span className="flex-1 min-w-0">
                  <span className="block font-bold text-gray-900">{title}</span>
                  <span className="block text-sm text-gray-500">{desc}</span>
                </span>
                <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-blue-600 transition-all group-hover:translate-x-1" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-16">
        <h2 className="text-2xl font-black text-gray-900 text-center mb-6">{e.label} counselling — FAQs</h2>
        <div className="space-y-3">
          {FAQ[exam].map((f, i) => (
            <Reveal key={f.q} delay={i * 60}>
              <details className="group bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                <summary className="font-semibold text-gray-900 cursor-pointer list-none flex justify-between gap-3">
                  {f.q}<span className="text-blue-600 group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="text-sm text-gray-600 mt-3 fade-enter">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
