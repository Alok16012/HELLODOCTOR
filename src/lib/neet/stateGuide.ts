// General guidance shown on every state page. It is deliberately not state-specific:
// exact dates, fees, domicile rules and bond terms change every year and must come
// from the state's official notice.
import type { Exam } from "./meta";

export interface Step { title: string; text: string }

export function processSteps(exam: Exam, state: string, authority: string | null): Step[] {
  const who = authority ?? `the ${state} counselling authority`;
  const merit = exam === "ug" ? "NEET UG score / All India Rank" : "NEET PG score / rank";
  return [
    { title: "Read the information bulletin", text: `${who} publishes a prospectus with eligibility, seat matrix, fee and the round-wise schedule. Read it before you register.` },
    { title: "Online registration & fee", text: `Register on ${who}'s portal and pay the registration / security fee. This is separate from MCC registration — you can take part in both.` },
    { title: "Document upload & verification", text: "Upload certificates online; some states also call candidates for physical verification. Keep originals and self-attested copies ready." },
    { title: "State merit list", text: `A state merit list is prepared from your ${merit} for eligible candidates, with category and special-quota ranks.` },
    { title: "Choice filling & locking", text: "Fill colleges and courses in order of preference and lock them before the deadline. The order is what decides your allotment." },
    { title: "Seat allotment", text: "Seats are allotted round by round (Round 1, Round 2, mop-up and stray vacancy). Check each result and decide whether to join or upgrade." },
    { title: "Report to the college", text: "Report to the allotted college with original documents and the fee within the reporting window, or your seat lapses." },
  ];
}

export function eligibility(exam: Exam, state: string): Step[] {
  return exam === "ug"
    ? [
        { title: "State quota (government colleges)", text: `85% of seats in ${state}'s government colleges are filled by state counselling, usually for candidates with ${state} domicile. Schooling and residence conditions differ — check the bulletin.` },
        { title: "Private & management seats", text: "Government-quota, management and NRI seats of private colleges are allotted by the state authority. Some states open management seats to candidates from other states." },
        { title: "All India Quota", text: "The other 15% of government seats, plus AIIMS, JIPMER, central and deemed universities, are filled by MCC — open to every state's candidates." },
      ]
    : [
        { title: "State quota (government colleges)", text: `50% of MD/MS seats in ${state}'s government colleges are filled by state counselling, usually for candidates with MBBS from the state or ${state} domicile.` },
        { title: "Private college seats", text: "Government-quota, management, NRI and minority seats of private colleges are allotted by the state authority, often with separate fee slabs." },
        { title: "In-service & DNB seats", text: "Many states reserve seats for in-service doctors and run their own DNB / NBE diploma counselling. Bond and service conditions apply." },
      ];
}

export function documents(exam: Exam): string[] {
  return exam === "ug"
    ? [
        "NEET UG admit card", "NEET UG scorecard / rank letter", "Class 10 certificate (date-of-birth proof)", "Class 12 marksheet & pass certificate",
        "Domicile / residence certificate (state quota)", "Category certificate (SC / ST / OBC-NCL), if applicable", "EWS certificate, if applicable",
        "PwD certificate from a designated centre, if applicable", "Government photo ID (Aadhaar / passport / PAN)", "Passport-size photographs",
        "Transfer & migration certificate", "Character certificate", "Provisional allotment letter",
      ]
    : [
        "NEET PG admit card", "NEET PG result / rank letter", "MBBS degree or provisional certificate", "MBBS marksheets (all professional years)",
        "Internship completion certificate", "Permanent / provisional registration (NMC or State Medical Council)", "Class 10 certificate (date-of-birth proof)",
        "Domicile certificate (state quota)", "Category / EWS certificate, if applicable", "PwD certificate from a designated centre, if applicable",
        "NOC from employer (in-service candidates)", "Government photo ID", "Passport-size photographs", "Provisional allotment letter",
      ];
}

export function faqs(exam: Exam, state: string, authority: string | null, collegeCount: number) {
  const e = exam === "ug" ? "NEET UG" : "NEET PG";
  return [
    { q: `Who conducts ${state} ${e} counselling?`, a: authority ? `${authority} conducts state quota counselling for ${state}. Always follow its official website for dates and notices.` : `${state}'s state counselling authority conducts it. Our counsellors share the official portal and notices on call.` },
    { q: `How many colleges are listed for ${state}?`, a: `We list ${collegeCount} ${exam === "ug" ? "MCC-participating medical and dental colleges" : "PG institutes (medical colleges and DNB hospitals)"} in ${state}, each with cut-off data and a detail page.` },
    { q: `Can I apply for both MCC and ${state} counselling?`, a: "Yes. They are separate processes with separate registration and fees. Plan both together so that a better seat in one doesn't make you lose the other." },
    { q: "Are the closing ranks shown a guarantee?", a: "No. They are previous-year allotment ranks. Cut-offs move with seats, exam difficulty and how candidates fill choices — use them as a guide." },
    { q: `Can Hello Doctor make a personalised ${state} plan for me?`, a: "Yes. Share your rank, category and domicile and our counsellor builds an AIQ + state choice list, checks documents and tracks every round with you." },
  ];
}
