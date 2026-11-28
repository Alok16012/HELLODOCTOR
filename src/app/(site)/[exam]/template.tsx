import ScrollToTop from "@/components/ScrollToTop";

// Inside /neet-ug and /neet-pg the navbars stay put and only the page slides in.
export default function ExamTemplate({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-enter">
      <ScrollToTop />
      {children}
    </div>
  );
}
