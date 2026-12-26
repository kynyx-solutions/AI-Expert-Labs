import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Briefcase,
  Check,
  ChevronDown,
  Code2,
  Factory,
  FileSearch,
  GraduationCap,
  Laptop,
  Mail,
  Menu,
  Mic,
  NotebookPen,
  PhoneCall,
  School,
  Sparkles,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaWhatsapp, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { useAnnouncement, useContact, useSocialLinks } from "./lib/site";
import logo from "./assets/logo/logo.png";
import { submitForm } from "./lib/api";
import { tracks } from "./data/tracks";
import { capabilities } from "./data/capabilities";
import { inputCls } from "./ui";

const WHATSAPP_HELLO = "Hello AIxperts Labs, I would like to know more about your services";

/** Built-in contact details. Components use useContact(), which applies admin overrides. */
export const CONTACT = {
  email: "support@aixpertslabs.com",
  phone: "+91 98112 63046",
  phoneHref: "tel:+919811263046",
  whatsapp: "https://wa.me/919811263046",
};

type Accent = "orange" | "violet" | "blue" | "pink" | "emerald" | "slate";
type MenuLink = { to: string; label: string; note: string; icon: LucideIcon; accent: Accent };
type Menu = { label: string; intro: string; all?: { to: string; label: string }; links: MenuLink[]; match: (path: string) => boolean };
type NavItem = { to: string; label: string } | Menu;

/** Icon chip and top bar colours for the menu cards. */
const ACCENTS: Record<Accent, { chip: string; bar: string }> = {
  orange: { chip: "bg-orange-50 text-orange-600", bar: "from-orange-500 to-amber-400" },
  violet: { chip: "bg-violet-50 text-violet-600", bar: "from-violet-500 to-fuchsia-400" },
  blue: { chip: "bg-blue-50 text-blue-600", bar: "from-blue-500 to-cyan-400" },
  pink: { chip: "bg-pink-50 text-pink-600", bar: "from-pink-500 to-rose-400" },
  emerald: { chip: "bg-emerald-50 text-emerald-600", bar: "from-emerald-500 to-teal-400" },
  slate: { chip: "bg-slate-100 text-slate-700", bar: "from-slate-500 to-slate-300" },
};

const CAPABILITY_LOOK: Record<string, { icon: LucideIcon; accent: Accent }> = {
  "voice-ai": { icon: PhoneCall, accent: "orange" },
  "agentic-ai": { icon: Bot, accent: "violet" },
  "llm-apps": { icon: FileSearch, accent: "blue" },
  "generative-ai": { icon: Sparkles, accent: "pink" },
};

const TRACK_LOOK: Record<string, { icon: LucideIcon; accent: Accent }> = {
  industries: { icon: Factory, accent: "orange" },
  corporate: { icon: Briefcase, accent: "violet" },
  institutes: { icon: School, accent: "blue" },
  internships: { icon: Laptop, accent: "pink" },
};

const academyLinks: MenuLink[] = [
  { to: "/academy", label: "Academy overview", note: "All tracks and programs", icon: GraduationCap, accent: "emerald" },
  ...tracks.map((t) => ({ to: t.path, label: t.name, note: t.short, ...TRACK_LOOK[t.id] })),
];

const capabilityLinks: MenuLink[] = [
  ...capabilities.map((c) => ({ to: c.path, label: c.name, note: c.short, ...CAPABILITY_LOOK[c.id] })),
  { to: "/services", label: "Software, apps & consulting", note: "The product around the AI", icon: Code2, accent: "slate" },
];

const companyLinks: MenuLink[] = [
  { to: "/about", label: "About", note: "Who we are and how we work", icon: Users, accent: "orange" },
  { to: "/hellogini", label: "HelloGini", note: "Our voice-first product", icon: Mic, accent: "violet" },
  { to: "/blog", label: "Field notes", note: "Notes on what we build and learn", icon: NotebookPen, accent: "blue" },
  { to: "/contact", label: "Contact", note: "Email, phone and WhatsApp", icon: Mail, accent: "emerald" },
];

const isAcademyPath = (p: string) => p.startsWith("/academy") || p.startsWith("/enroll") || tracks.some((t) => p === t.path);

// One order for desktop and mobile.
const NAV: NavItem[] = [
  {
    label: "Capabilities",
    intro: "AI that talks, reasons, writes and acts, built into your tools.",
    all: { to: "/capabilities", label: "All capabilities" },
    links: capabilityLinks,
    match: (p) => p.startsWith("/capabilities") || p === "/services",
  },
  { to: "/work", label: "Work" },
  { to: "/lab", label: "Lab" },
  {
    label: "Academy",
    intro: "Learn AI from the team that ships it.",
    all: { to: "/academy#programs", label: "Browse all programs" },
    links: academyLinks,
    match: isAcademyPath,
  },
  {
    label: "Company",
    intro: "The people, the product and how to reach us.",
    all: { to: "/consultation", label: "Book a free call" },
    links: companyLinks,
    match: (p) => companyLinks.some((l) => p.startsWith(l.to)),
  },
];

/** A menu link as a card: icon, title and one line, with a colour bar on hover. */
function MenuCard({ l, onPick }: { l: MenuLink; onPick: () => void }) {
  const a = ACCENTS[l.accent];
  const Icon = l.icon;
  return (
    <Link
      to={l.to}
      onClick={onPick}
      className="group/card relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-transparent hover:shadow-[0_18px_40px_-18px_rgba(15,23,42,0.35)]"
    >
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-0 transition group-hover/card:opacity-100 ${a.bar}`} />
      <span className="flex items-center justify-between">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${a.chip}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover/card:text-ink" aria-hidden="true" />
      </span>
      <span className="mt-4 block font-display text-[16px] font-semibold leading-snug text-ink">{l.label}</span>
      <span className="mt-1 block text-[13px] leading-snug text-slate-500">{l.note}</span>
    </Link>
  );
}

const linkTone = (active: boolean, light: boolean) =>
  light
    ? active ? "text-white" : "text-white/75 hover:text-white"
    : active ? "text-ink" : "text-slate-600 hover:text-ink";

function ConsultPopup({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      await submitForm({
        formType: "free-consultation",
        name: form.name,
        email: form.email,
        phone: form.phone,
        subject: "Free Consultation Request",
        message: form.message,
        source: "navbar-popup",
      });
      setStatus("sent");
      setTimeout(onClose, 2200);
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="fixed top-[88px] right-4 left-4 sm:left-auto sm:right-6 z-50 sm:w-[420px]">
      <div className="bg-white rounded-3xl border border-line shadow-[0_24px_80px_rgba(5,8,22,0.18)] p-6 animate-slideDown">
        <div className="flex justify-between items-start mb-5">
          <div>
            <h3 className="font-display font-semibold text-xl text-ink">Book a free consultation</h3>
            <p className="text-sm text-slate-500 mt-1">A 30-minute call with an engineer. We reply within one working day.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-900">
            <X className="w-5 h-5" />
          </button>
        </div>
        {status === "sent" ? (
          <p className="flex items-center gap-2 rounded-2xl bg-paper p-4 text-[15px] text-slate-800">
            <Check className="w-5 h-5 text-orange-600" aria-hidden="true" /> Thanks. We will be in touch shortly.
          </p>
        ) : (
          <form className="space-y-3" onSubmit={submit}>
            <input aria-label="Full name" name="name" placeholder="Full name" value={form.name} onChange={change} required className={inputCls} />
            <input aria-label="Email" type="email" name="email" placeholder="Email" value={form.email} onChange={change} required className={inputCls} />
            <input aria-label="Phone" type="tel" name="phone" placeholder="Phone (optional)" value={form.phone} onChange={change} className={inputCls} />
            <textarea aria-label="What do you need?" rows={3} name="message" placeholder="What would you like to build or improve?" value={form.message} onChange={change} className={inputCls} />
            <button
              type="submit"
              disabled={status === "sending"}
              className="w-full rounded-full bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600 transition disabled:opacity-60"
            >
              {status === "sending" ? "Sending..." : "Request a call"}
            </button>
            {status === "error" && <p className="text-sm text-red-600 text-center">Could not send. Please try again.</p>}
          </form>
        )}
      </div>
    </div>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [deskMenu, setDeskMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [consult, setConsult] = useState(false);
  const { whatsappWith } = useContact();
  const [overHero, setOverHero] = useState(false);
  const [darkPage, setDarkPage] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Pages that open with a dark hero mark it with data-hero; the navbar sits on top of it.
  // Pages that are dark all the way down mark themselves with data-dark-page.
  useEffect(() => {
    const hero = document.querySelector("main [data-hero]");
    setOverHero(!!hero && hero.getBoundingClientRect().top + window.scrollY < 1);
    setDarkPage(!!document.querySelector("main [data-dark-page]"));
  }, [pathname]);

  // Transparent over the hero; once scrolled, dark on dark pages and white elsewhere.
  const transparent = overHero && !scrolled && !open;
  const light = transparent || (darkPage && !open);

  useEffect(() => {
    setOpen(false);
    setOpenMenu(null);
    setDeskMenu(null);
  }, [pathname]);

  const announcement = useAnnouncement();
  const showBar = announcement.show && !!announcement.announcement && isAcademyPath(pathname);

  return (
    <>
      <nav
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          transparent
            ? "bg-gradient-to-b from-black/40 to-transparent border-b border-transparent"
            : light
              ? "bg-[#04060e]/80 backdrop-blur-xl border-b border-white/[0.06]"
              : open
                ? "bg-white border-b border-line"
                : scrolled
                  ? "bg-white/85 backdrop-blur-xl backdrop-saturate-150 border-b border-line/70 shadow-[0_8px_30px_rgba(5,8,22,0.06)]"
                  : "bg-transparent border-b border-transparent"
        }`}
      >
        {showBar && announcement.announcement && (
          <div className="relative bg-navy px-10 py-2 text-center text-sm text-slate-100">
            <span>{announcement.announcement.text}</span>
            {announcement.announcement.linkLabel && announcement.announcement.linkUrl && (
              announcement.announcement.linkUrl.startsWith("/") ? (
                <Link to={announcement.announcement.linkUrl} className="ml-2 font-semibold text-orange-400 underline underline-offset-2 hover:text-orange-300">
                  {announcement.announcement.linkLabel} →
                </Link>
              ) : (
                <a href={announcement.announcement.linkUrl} target="_blank" rel="noopener noreferrer" className="ml-2 font-semibold text-orange-400 underline underline-offset-2 hover:text-orange-300">
                  {announcement.announcement.linkLabel} →
                </a>
              )
            )}
            <button onClick={announcement.close} aria-label="Close announcement" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
        <div className="max-w-[1200px] h-20 mx-auto px-6 sm:px-8 flex items-center justify-between">
          <Link to="/" className="flex items-center" aria-label="AIxperts Labs home">
            <img
              src={logo}
              alt="AIxperts Labs"
              className={`h-14 transition-[filter] duration-300 ${light ? "brightness-0 invert" : ""}`}
            />
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            {NAV.map((item) =>
              "links" in item ? (
                <div
                  key={item.label}
                  className="flex h-20 items-center"
                  onMouseEnter={() => setDeskMenu(item.label)}
                  onMouseLeave={() => setDeskMenu(null)}
                  onFocus={() => setDeskMenu(item.label)}
                  onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDeskMenu(null)}
                  onKeyDown={(e) => e.key === "Escape" && setDeskMenu(null)}
                >
                  <button
                    type="button"
                    className={`flex items-center gap-1 text-[15px] font-medium transition ${linkTone(item.match(pathname) || deskMenu === item.label, light)}`}
                    aria-haspopup="true"
                    aria-expanded={deskMenu === item.label}
                    onClick={() => setDeskMenu((v) => (v === item.label ? null : item.label))}
                  >
                    {item.label}
                    <ChevronDown className={`w-4 h-4 transition ${deskMenu === item.label ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  <div
                    className={`absolute inset-x-0 top-full transition duration-200 ${
                      deskMenu === item.label ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
                    }`}
                  >
                    <div className="border-y border-line bg-white shadow-[0_30px_60px_-30px_rgba(5,8,22,0.35)]">
                      <div className="mx-auto grid max-w-[1200px] gap-8 px-6 py-7 sm:px-8 lg:grid-cols-[220px_1fr]">
                        <div className="flex flex-col">
                          <p className="font-mono text-xs uppercase tracking-[0.14em] text-orange-600">{item.label}</p>
                          <p className="mt-3 font-display text-xl font-semibold leading-snug text-ink">{item.intro}</p>
                          {item.all && (
                            <Link
                              to={item.all.to}
                              onClick={() => setDeskMenu(null)}
                              className="group/all mt-auto inline-flex items-center gap-1.5 pt-5 text-[14px] font-semibold text-ink hover:text-orange-600"
                            >
                              {item.all.label}
                              <ArrowRight className="h-4 w-4 transition group-hover/all:translate-x-0.5" aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                        <div className={`grid gap-3 ${item.links.length >= 5 ? "grid-cols-5" : "grid-cols-4"}`}>
                          {item.links.map((l) => (
                            <MenuCard key={l.to} l={l} onPick={() => setDeskMenu(null)} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => `text-[15px] font-medium transition ${linkTone(isActive, light)}`}>
                  {item.label}
                </NavLink>
              )
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setConsult((v) => !v)}
              className={`hidden sm:inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                light
                  ? "border-white/40 text-white hover:bg-white hover:text-ink"
                  : "border-navy bg-navy text-white hover:bg-slate-800"
              }`}
            >
              Free AI Consultation <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              href={whatsappWith(WHATSAPP_HELLO)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with us on WhatsApp"
              title="Chat with us on WhatsApp"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_6px_18px_-6px_rgba(37,211,102,0.7)] transition hover:scale-105"
            >
              <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
            </a>
            <button
              className={`lg:hidden p-2 transition ${light ? "text-white" : "text-ink"}`}
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden bg-white border-t border-line px-6 py-5 max-h-[calc(100vh-80px)] overflow-y-auto">
            {NAV.map((item) =>
              "links" in item ? (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() => setOpenMenu((v) => (v === item.label ? null : item.label))}
                    className="w-full flex items-center justify-between py-3 text-[17px] font-medium text-ink border-b border-slate-100"
                    aria-expanded={openMenu === item.label}
                  >
                    {item.label} <ChevronDown className={`w-4 h-4 transition ${openMenu === item.label ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  {openMenu === item.label && (
                    <div className="grid grid-cols-2 gap-2 py-3 border-b border-slate-100">
                      {item.links.map((l) => {
                        const Icon = l.icon;
                        return (
                          <Link key={l.to} to={l.to} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-3">
                            <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${ACCENTS[l.accent].chip}`}>
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span className="text-[14px] font-semibold leading-snug text-ink">{l.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <Link key={item.to} to={item.to} className="block py-3 text-[17px] font-medium text-ink border-b border-slate-100">
                  {item.label}
                </Link>
              )
            )}
            <button
              onClick={() => {
                setConsult(true);
                setOpen(false);
              }}
              className="mt-5 w-full rounded-full bg-orange-500 py-3 font-semibold text-white"
            >
              Free AI Consultation
            </button>
            <a
              href={whatsappWith(WHATSAPP_HELLO)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 font-semibold text-white"
            >
              <FaWhatsapp className="h-5 w-5" aria-hidden="true" /> Chat on WhatsApp
            </a>
          </div>
        )}
      </nav>
      {consult && <ConsultPopup onClose={() => setConsult(false)} />}
    </>
  );
}

const SOCIAL_ICONS = { instagram: FaInstagram, linkedin: FaLinkedinIn, youtube: FaYoutube, facebook: FaFacebookF, x: FaXTwitter };

export function Footer() {
  const contact = useContact();
  const social = useSocialLinks();
  const cols: { title: string; links: [string, string][] }[] = [
    {
      title: "Studio",
      links: [
        ...capabilities.map((c) => [c.path, c.name] as [string, string]),
        ["/services", "Software, apps & consulting"],
        ["/work", "Work"],
        ["/lab", "Lab"],
        ["/hellogini", "HelloGini"],
      ],
    },
    {
      title: "Academy",
      links: [["/academy", "Overview"], ...tracks.map((t) => [t.path, t.name] as [string, string]), ["/academy#certificates", "Verify a certificate"]],
    },
    {
      title: "Company",
      links: [
        ["/about", "About"],
        ["/blog", "Field notes"],
        ["/contact", "Contact"],
        ["/privacy", "Privacy policy"],
        ["/terms", "Terms of service"],
      ],
    },
  ];

  return (
    <footer className="bg-navy text-slate-400 px-6 sm:px-8 pt-20 pb-10">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-[340px]">
            <p className="font-display font-semibold text-2xl text-slate-50">AIxperts Labs</p>
            <p className="mt-4 text-[15px] leading-relaxed">
              An AI studio and academy. We build voice agents, AI agents and LLM apps, and teach teams to use AI well.
            </p>
            <ul className="mt-6 space-y-2 text-[15px]">
              <li><a href={`mailto:${contact.email}`} className="hover:text-slate-50 transition">{contact.email}</a></li>
              <li><a href={contact.phoneHref} className="hover:text-slate-50 transition">{contact.phone}</a></li>
              <li><a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-slate-50 transition">WhatsApp us</a></li>
              {contact.address && <li className="whitespace-pre-line">{contact.address}</li>}
              {contact.hours && <li>{contact.hours}</li>}
            </ul>
            {social.length > 0 && (
              <div className="mt-6 flex gap-3">
                {social.map(({ key, label, href }) => {
                  const Icon = SOCIAL_ICONS[key];
                  return (
                    <a
                      key={key}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 text-slate-300 transition hover:border-slate-400 hover:text-white"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-slate-500 mb-5">{c.title}</p>
              <ul className="space-y-3">
                {c.links.map(([to, label]) => (
                  <li key={label}>
                    <Link to={to} className="text-[15px] hover:text-slate-50 transition">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-8">
          <p className="text-sm text-slate-500">© {new Date().getFullYear()} AIxperts Labs Private Limited</p>
          <p className="text-sm text-slate-500">
            Made in <span role="img" aria-label="love">❤️</span> by{" "}
            <a href="https://kynyx.com" target="_blank" rel="noopener" className="text-slate-300 hover:text-white transition">
              Kynyx
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
