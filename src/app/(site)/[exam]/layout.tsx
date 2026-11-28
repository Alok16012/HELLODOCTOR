import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { EXAM_SLUGS, examFromSlug } from "@/lib/neet/meta";

// Only /neet-ug and /neet-pg exist under this segment — anything else 404s below.
// Don't set `dynamicParams = false` here: it cascades to child segments in
// production and 404s every college page that is rendered on first visit.
export function generateStaticParams() {
  return EXAM_SLUGS.map((exam) => ({ exam }));
}

export default async function ExamLayout({ children, params }: { children: React.ReactNode; params: Promise<{ exam: string }> }) {
  const { exam } = await params;
  if (!examFromSlug(exam)) notFound();
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
