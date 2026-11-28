"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import EnquiryModal from "@/components/EnquiryModal";
import { Menu, X, Phone, Mail, MessageSquare, TrendingUp, Briefcase, GraduationCap, Handshake, ChevronRight } from "lucide-react";

// Each link gets its own colour when active (the client wanted clear, colourful feedback).
const navLinks = [
  { label: "NEET UG", href: "/neet-ug", active: "bg-green-600 text-white shadow-md shadow-green-600/30" },
  { label: "NEET PG", href: "/neet-pg", active: "bg-blue-700 text-white shadow-md shadow-blue-700/30" },
  { label: "Colleges", href: "/colleges", active: "bg-orange-500 text-white shadow-md shadow-orange-500/30" },
  { label: "Streams", href: "/streams", active: "bg-blue-600 text-white shadow-md shadow-blue-600/30" },
  { label: "Blog", href: "/blog", active: "bg-blue-600 text-white shadow-md shadow-blue-600/30" },
  { label: "About", href: "/about", active: "bg-blue-600 text-white shadow-md shadow-blue-600/30" },
  { label: "Contact", href: "/contact", active: "bg-blue-600 text-white shadow-md shadow-blue-600/30" },
];

const loginOptions = [
  { label: "Office Staff", desc: "Admin, counsellor & team CRM login", href: "/crm/login", icon: Briefcase, color: "bg-blue-50 text-blue-600" },
  { label: "Student", desc: "Admission, fees & documents portal", href: "/crm/student/login", icon: GraduationCap, color: "bg-green-50 text-green-600" },
  { label: "Associate", desc: "Partner portal — leads, students & wallet", href: "/crm/login?as=associate", icon: Handshake, color: "bg-teal-50 text-teal-700" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const pathname = usePathname();
  // Highlight a link the moment it's clicked, before the next page has loaded.
  // It only counts while we're still on the page it was clicked from.
  const [clicked, setClicked] = useState<{ href: string; from: string } | null>(null);
  const pending = clicked && clicked.from === pathname ? clicked.href : null;
  const setPending = (href: string) => setClicked({ href, from: pathname });
  const isActive = (href: string) =>
    pending ? pending === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white shadow-sm border-b border-gray-100">
        {/* Contact Bar */}
        <div className="bg-blue-600 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 py-1.5 text-xs">
            <a href="tel:+919211607005" className="flex items-center gap-1.5 hover:text-blue-100">
              <Phone className="w-3.5 h-3.5" />
              +91 92116 07005
            </a>
            <a href="mailto:info@hellodoctoredu.com" className="flex items-center gap-1.5 hover:text-blue-100">
              <Mail className="w-3.5 h-3.5" />
              info@hellodoctoredu.com
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5">
              <Image
                src="/logo.jpeg"
                alt="Hello Doctor"
                width={60}
                height={60}
                className="object-contain rounded-lg"
                priority
              />
              <div className="flex flex-col leading-none">
                <span className="text-lg font-black text-blue-900 tracking-wide">Hello Doctor</span>
                <span className="text-[10px] font-semibold text-blue-600 tracking-tight">Medical Education Consultancy</span>
              </div>
            </Link>

            {/* Desktop Links */}
            <div className="hidden xl:flex items-center gap-1.5">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setPending(link.href)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`text-sm font-semibold whitespace-nowrap px-3.5 py-2 rounded-full transition-all duration-300 active:scale-95 ${
                    isActive(link.href) ? link.active : "text-gray-600 hover:text-blue-700 hover:bg-blue-50"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="hidden xl:flex items-center gap-3">
              <Link
                href="/predictor"
                onClick={() => setPending("/predictor")}
                className={`bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-lg shadow-md shadow-red-200 transition-all active:scale-95 text-sm flex items-center gap-1.5 ${isActive("/predictor") ? "ring-4 ring-red-200" : ""}`}
              >
                <TrendingUp className="w-4 h-4" />
                College Predictor
              </Link>
              <button
                type="button"
                onClick={() => setEnquiryOpen(true)}
                className="flex items-center gap-1.5 text-sm text-blue-600 border-2 border-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors font-bold"
              >
                <MessageSquare className="w-4 h-4" />
                Enquiry Now
              </button>
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Login
              </button>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="xl:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="fade-enter xl:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-1.5">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`block text-sm font-semibold py-2.5 px-4 rounded-xl transition-colors ${
                isActive(link.href) ? link.active : "text-gray-700 hover:bg-blue-50 hover:text-blue-700"
              }`}
              onClick={() => { setPending(link.href); setIsOpen(false); }}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/predictor"
              className="flex items-center justify-center gap-2 text-sm bg-red-600 text-white px-4 py-2.5 rounded-lg font-bold shadow-md"
              onClick={() => setIsOpen(false)}
            >
              <TrendingUp className="w-4 h-4" />
              College Predictor
            </Link>
            <button
              type="button"
              className="flex items-center justify-center gap-2 text-sm text-blue-600 border-2 border-blue-600 px-4 py-2 rounded-lg font-bold"
              onClick={() => { setIsOpen(false); setEnquiryOpen(true); }}
            >
              <MessageSquare className="w-4 h-4" />
              Enquiry Now
            </button>
            <button
              type="button"
              className="text-center text-sm bg-blue-600 text-white px-4 py-2 rounded-lg font-medium"
              onClick={() => { setIsOpen(false); setLoginOpen(true); }}
            >
              Login
            </button>
          </div>
        </div>
      )}

      {enquiryOpen && <EnquiryModal onClose={() => setEnquiryOpen(false)} />}

      {/* Login chooser */}
      {loginOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setLoginOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-xl font-black text-blue-900">Login</h2>
                <p className="text-sm text-gray-500 mt-0.5">Choose how you want to sign in</p>
              </div>
              <button
                type="button"
                onClick={() => setLoginOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              {loginOptions.map(({ label, desc, href, icon: Icon, color }) => (
                <a
                  key={label}
                  href={href}
                  className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all group"
                >
                  <span className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-bold text-gray-900">{label}</span>
                    <span className="block text-xs text-gray-500">{desc}</span>
                  </span>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-blue-600" />
                </a>
              ))}
            </div>
            <Link
              href="/admin/login"
              className="block text-center text-xs text-gray-400 hover:text-blue-600 mt-5"
            >
              Website content admin →
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
