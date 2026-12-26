import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, Menu, X } from "lucide-react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { useAnnouncement, useContact, useSocialLinks } from "./lib/site";
import logo from "./assets/logo/logo.png";
import { submitForm } from "./lib/api";
import { tracks } from "./data/tracks";
import { capabilities } from "./data/capabilities";
import { inputCls } from "./ui";

/** Built-in contact details. Components use useContact(), which applies admin overrides. */
export const CONTACT = {
  email: "support@aixpertslabs.com",
  phone: "+91 98112 63046",
  phoneHref: "tel:+919811263046",
  whatsapp: "https://wa.me/919811263046",
};

type MenuLink = { to: string; label: string; note: string };
type NavItem = { to: string; label: string } | { label: string; menu: MenuLink[]; match: (path: string) => boolean };

const academyLinks: MenuLink[] = [
  { to: "/academy", label: "Academy overview", note: "All tracks and programs" },
  ...tracks.map((t) => ({ to: t.path, label: t.name, note: t.short })),
];

const capabilityLinks: MenuLink[] = [
  ...capabilities.map((c) => ({ to: c.path, label: c.name, note: c.short })),
  { to: "/services", label: "Software, apps & consulting", note: "The product around the AI" },
];

const companyLinks: MenuLink[] = [
  { to: "/about", label: "About", note: "Who we are and how we work" },
  { to: "/hellogini", label: "HelloGini", note: "Our voice-first product" },
  { to: "/blog", label: "Blog", note: "Notes on what we build and learn" },
  { to: "/contact", label: "Contact", note: "Email, phone and WhatsApp" },
];

const isAcademyPath = (p: string) => p.startsWith("/academy") || p.startsWith("/enroll") || tracks.some((t) => p === t.path);

// One order for desktop and mobile.
const NAV: NavItem[] = [
  { label: "Capabilities", menu: capabilityLinks, match: (p) => p.startsWith("/capabilities") || p === "/services" },
  { to: "/work", label: "Work" },
  { to: "/lab", label: "Lab" },
  { label: "Academy", menu: academyLinks, match: isAcademyPath },
  { label: "Company", menu: companyLinks, match: (p) => companyLinks.some((l) => p.startsWith(l.to)) },
];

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
  const [scrolled, setScrolled] = useState(false);
  const [consult, setConsult] = useState(false);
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
              : `bg-white/95 backdrop-blur border-b ${scrolled ? "border-line shadow-[0_8px_30px_rgba(5,8,22,0.06)]" : "border-transparent"}`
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
              "menu" in item ? (
                <div key={item.label} className="relative group">
                  <button
                    type="button"
                    className={`flex items-center gap-1 text-[15px] font-medium transition ${linkTone(item.match(pathname), light)}`}
                    aria-haspopup="true"
                  >
                    {item.label} <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition">
                    <div className="w-[400px] bg-white rounded-3xl border border-line shadow-[0_24px_60px_rgba(5,8,22,0.18)] p-2">
                      {item.menu.map((l) => (
                        <Link key={l.to} to={l.to} className="block rounded-2xl px-4 py-3 hover:bg-paper transition">
                          <span className="block text-[15px] font-medium text-ink">{l.label}</span>
                          <span className="block text-[13px] text-slate-500 mt-0.5">{l.note}</span>
                        </Link>
                      ))}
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
              Talk to us <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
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
              "menu" in item ? (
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
                    <div className="py-2 border-b border-slate-100">
                      {item.menu.map((l) => (
                        <Link key={l.to} to={l.to} className="block py-2.5 pl-4 text-[15px] text-slate-600">
                          {l.label}
                        </Link>
                      ))}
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
              Talk to us
            </button>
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
        ["/blog", "Blog"],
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
