import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { submitForm, type FormType } from "./lib/api";
import { Aurora } from "./v2/energy";

/*
 * Shared building blocks for every inner page, so the whole site uses one visual language:
 * ink #0a0a0f, warm paper #f5f4f1, orange as the only accent, Outfit headings, mono eyebrows.
 */

export const INK = "#050816";

type Action = { to: string; label: string };

function isExternal(to: string) {
  return /^(https?:|mailto:|tel:)/.test(to);
}

export function ButtonLink({
  to,
  children,
  variant = "primary",
  className = "",
}: {
  to: string;
  children: ReactNode;
  variant?: "primary" | "dark" | "outline" | "outline-light";
  className?: string;
}) {
  const styles = {
    primary: "bg-orange-500 text-white hover:bg-orange-600",
    dark: "bg-navy text-white hover:bg-slate-800",
    outline: "border border-slate-300 text-slate-900 hover:border-slate-900",
    "outline-light": "border border-white/25 text-white hover:border-white/60",
  }[variant];
  const cls = `inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold transition ${styles} ${className}`;
  if (isExternal(to)) {
    const newTab = to.startsWith("http");
    return (
      <a href={to} className={cls} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  if (to.startsWith("#")) {
    return (
      <a href={to} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to} className={cls}>
      {children}
    </Link>
  );
}

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`font-mono text-xs uppercase tracking-[0.12em] mb-5 ${light ? "text-orange-400" : "text-orange-700"}`}>
      {children}
    </p>
  );
}

// Soft indigo + orange glow used on dark headers, matching the live site's hero.
export const HERO_GLOW =
  "radial-gradient(900px 480px at 85% -10%, rgba(99,102,241,0.22), transparent 60%), radial-gradient(700px 420px at 0% 110%, rgba(249,115,22,0.14), transparent 60%)";

const heroEase = [0.22, 1, 0.36, 1] as const;
const heroItem = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: heroEase } },
};

export type HeroBackground =
  | { kind: "stage" }
  | { kind: "blue" }
  | { kind: "video"; src: string; overlay?: string; glows?: boolean; inset?: boolean };

/**
 * Backgrounds for dark page headers, restored from the original pages:
 * - stage: navy with indigo/orange glows and a faded grid (live site style)
 * - blue: the original academy gradient with orange and blue glows
 * - video: a looping background video with the page's original dark overlay
 */
/** Still frame shown while a header video loads: /video/x.mp4 → /video/posters/x.jpg. */
const posterFor = (src: string) => src.replace(/\/video\/([^/]+)\.mp4$/, "/video/posters/$1.jpg");

export function HeroBackdrop({ bg = { kind: "stage" } }: { bg?: HeroBackground }) {
  if (bg.kind === "video") {
    return (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        {bg.inset ? (
          // Smaller video in the middle of the dark background
          <div className="absolute inset-0 flex items-center justify-center bg-[#05030f]">
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster={posterFor(bg.src)}
              className="w-[157%] max-w-none md:w-auto md:h-[72%] aspect-video object-cover"
            >
              <source src={bg.src} type="video/mp4" />
            </video>
          </div>
        ) : (
          <video autoPlay loop muted playsInline preload="auto" poster={posterFor(bg.src)} className="absolute inset-0 w-full h-full object-cover">
            <source src={bg.src} type="video/mp4" />
          </video>
        )}
        <div className={`absolute inset-0 ${bg.overlay ?? "bg-black/70"}`} />
        {bg.glows && (
          <>
            <div className="absolute top-[-150px] left-[-150px] w-[500px] h-[500px] bg-orange-500/20 blur-[120px]" />
            <div className="absolute bottom-[-150px] right-[-150px] w-[500px] h-[500px] bg-blue-500/20 blur-[120px]" />
          </>
        )}
      </div>
    );
  }
  if (bg.kind === "blue") {
    return (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-gradient-to-br from-[#0b1d6d] via-[#102c96] to-[#08134d]">
        <div className="absolute top-[-150px] left-[-150px] w-[500px] h-[500px] bg-orange-500/20 blur-[120px]" />
        <div className="absolute bottom-[-150px] right-[-150px] w-[500px] h-[500px] bg-blue-400/20 blur-[120px]" />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
      <div className="absolute inset-0 hero-stage" />
      <div className="absolute inset-0 hero-grid" />
    </div>
  );
}

/** Rounded video panel used in light heroes instead of a full-bleed background video. */
function HeroVideo({ src, wide = false }: { src: string; wide?: boolean }) {
  return (
    <div
      className={`overflow-hidden rounded-[28px] border border-line bg-slate-100 shadow-[0_24px_60px_rgba(15,23,42,0.14)] ${
        wide ? "aspect-[16/9] md:aspect-[21/9]" : "aspect-[4/3]"
      }`}
    >
      <video autoPlay loop muted playsInline preload="metadata" poster={posterFor(src)} aria-hidden="true" className="h-full w-full object-cover">
        <source src={src} type="video/mp4" />
      </video>
    </div>
  );
}

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  primary?: Action;
  secondary?: Action;
  aside?: ReactNode;
  children?: ReactNode;
  background?: HeroBackground;
  /** Centred, larger text. */
  centered?: boolean;
  /** "dark" keeps the original full-screen dark header (used by the HelloGini page). */
  tone?: "light" | "dark";
};

/** Page header used at the top of inner pages: light, with any video shown in a rounded frame. */
export function PageHero(props: PageHeroProps) {
  const { eyebrow, title, lead, primary, secondary, children, background, centered = false, tone = "light" } = props;
  if (tone === "dark") return <DarkPageHero {...props} />;
  const video = background?.kind === "video" ? background.src : null;
  const aside = props.aside ?? (video && !centered ? <HeroVideo src={video} /> : null);
  return (
    <section className="relative overflow-hidden bg-white px-6 sm:px-8 pt-[120px] pb-14 md:pt-[144px] md:pb-20">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 light-stage" />
        <Aurora />
        <div className="absolute inset-0 light-grid" />
      </div>
      <div className="relative w-full max-w-[1200px] mx-auto">
        <div className={aside ? "grid lg:grid-cols-[1.25fr_1fr] gap-12 lg:gap-16 items-center" : ""}>
          <motion.div
            className={centered ? "max-w-[960px] mx-auto text-center" : "max-w-[820px]"}
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } } }}
          >
            <motion.div variants={heroItem}>
              <p className="font-mono text-xs uppercase tracking-[0.14em] mb-5 text-orange-600">{eyebrow}</p>
            </motion.div>
            <motion.h1
              variants={heroItem}
              className={`font-display font-semibold tracking-[-0.035em] text-ink text-balance ${
                centered ? "text-[42px] sm:text-[56px] md:text-[76px] leading-[1.02]" : "text-[40px] md:text-[62px] leading-[1.03]"
              }`}
            >
              {title}
            </motion.h1>
            {lead && (
              <motion.p
                variants={heroItem}
                className={`mt-6 leading-relaxed text-slate-600 ${centered ? "text-lg md:text-xl max-w-[700px] mx-auto" : "text-lg md:text-xl max-w-[620px]"}`}
              >
                {lead}
              </motion.p>
            )}
            {(primary || secondary) && (
              <motion.div variants={heroItem} className={`mt-9 flex flex-wrap gap-3 ${centered ? "justify-center" : ""}`}>
                {primary && (
                  <ButtonLink to={primary.to} className="shadow-[0_10px_30px_rgba(249,115,22,0.28)]">
                    {primary.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </ButtonLink>
                )}
                {secondary && (
                  <ButtonLink to={secondary.to} variant="outline" className="bg-white">
                    {secondary.label}
                  </ButtonLink>
                )}
              </motion.div>
            )}
          </motion.div>
          {aside && (
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25, ease: heroEase }}>
              {aside}
            </motion.div>
          )}
        </div>
        {video && centered && (
          <motion.div
            className="mt-12 md:mt-16"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: heroEase }}
          >
            <HeroVideo src={video} wide />
          </motion.div>
        )}
        {children}
      </div>
    </section>
  );
}

function DarkPageHero({
  eyebrow,
  title,
  lead,
  primary,
  secondary,
  aside,
  children,
  background,
  centered = false,
}: PageHeroProps) {
  return (
    <section data-hero className="relative overflow-hidden bg-navy text-slate-50 px-6 sm:px-8 pt-[136px] pb-14 md:pt-[160px] md:pb-20 min-h-[100svh] flex items-center">
      <HeroBackdrop bg={background} />
      <div className="relative w-full max-w-[1200px] mx-auto">
        <div className={aside ? "grid lg:grid-cols-[1.4fr_1fr] gap-12 lg:gap-16 items-center" : ""}>
          <motion.div
            className={centered ? "max-w-[1000px] mx-auto text-center" : "max-w-[820px]"}
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } } }}
          >
            <motion.div variants={heroItem}>
              <Eyebrow light>{eyebrow}</Eyebrow>
            </motion.div>
            <motion.h1
              variants={heroItem}
              className={`font-display font-semibold tracking-[-0.025em] text-slate-50 text-balance ${
                centered ? "text-[44px] sm:text-[60px] md:text-[84px] leading-[1.02]" : "text-[40px] md:text-[64px] leading-[1.04]"
              }`}
            >
              {title}
            </motion.h1>
            {lead && (
              <motion.p
                variants={heroItem}
                className={`mt-6 leading-relaxed ${
                  centered ? "text-lg md:text-2xl text-slate-300 max-w-[720px] mx-auto" : "text-lg md:text-xl text-slate-400 max-w-[640px]"
                }`}
              >
                {lead}
              </motion.p>
            )}
            {(primary || secondary) && (
              <motion.div variants={heroItem} className={`mt-9 flex flex-wrap gap-3 ${centered ? "justify-center" : ""}`}>
                {primary && (
                  <ButtonLink to={primary.to}>
                    {primary.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </ButtonLink>
                )}
                {secondary && (
                  <ButtonLink to={secondary.to} variant="outline-light">
                    {secondary.label}
                  </ButtonLink>
                )}
              </motion.div>
            )}
          </motion.div>
          {aside && (
            <motion.div
              initial={{ opacity: 0, x: 40, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.35, ease: heroEase }}
            >
              {aside}
            </motion.div>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

export function Section({
  children,
  tone = "white",
  id,
  className = "",
}: {
  children: ReactNode;
  tone?: "white" | "paper" | "dark";
  id?: string;
  className?: string;
}) {
  const bg = { white: "bg-white text-slate-900", paper: "bg-paper text-slate-900", dark: "bg-navy text-slate-50" }[tone];
  return (
    <section id={id} className={`${bg} px-6 sm:px-8 py-12 md:py-16 ${className}`}>
      <div className="max-w-[1200px] mx-auto">{children}</div>
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  intro,
  light = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  light?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-x-16 gap-y-6 items-end justify-between mb-8 md:mb-10">
      <div className="flex-[1_1_520px] max-w-[720px]">
        {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
        <h2
          className={`font-display font-semibold text-[32px] md:text-[48px] leading-[1.08] tracking-[-0.02em] ${
            light ? "text-slate-50" : "text-ink"
          }`}
        >
          {title}
        </h2>
      </div>
      {intro && (
        <p className={`flex-[1_1_300px] max-w-[400px] text-[17px] leading-relaxed ${light ? "text-slate-400" : "text-slate-600"}`}>
          {intro}
        </p>
      )}
    </div>
  );
}

/** Plain card with a mono index or label, title and text. */
export function InfoCard({
  label,
  title,
  children,
  icon,
  dark = false,
}: {
  label?: string;
  title: string;
  children?: ReactNode;
  icon?: ReactNode;
  dark?: boolean;
}) {
  return (
    <div
      className={`rounded-3xl p-7 md:p-8 flex flex-col gap-3 h-full border ${
        dark ? "bg-slate-900/60 border-slate-800" : "bg-white border-line"
      }`}
    >
      {(label || icon) && (
        <div className="flex items-center justify-between mb-2">
          {label && (
            <span className="font-mono text-xs uppercase tracking-[0.1em] text-slate-500">
              {label}
            </span>
          )}
          {icon && <span className={dark ? "text-orange-400" : "text-orange-600"}>{icon}</span>}
        </div>
      )}
      <h3 className={`font-display font-semibold text-[22px] leading-snug tracking-[-0.01em] ${dark ? "text-slate-50" : "text-ink"}`}>
        {title}
      </h3>
      {children && <div className={`text-[15px] leading-relaxed ${dark ? "text-slate-400" : "text-slate-600"}`}>{children}</div>}
    </div>
  );
}

export function CheckList({ items, light = false }: { items: string[]; light?: boolean }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className={`flex gap-3 text-[15px] leading-relaxed ${light ? "text-slate-300" : "text-slate-700"}`}>
          <Check className="w-4 h-4 mt-1 shrink-0 text-orange-500" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Numbered steps in a row, separated by hairlines. */
export function Steps({ steps, light = false }: { steps: { title: string; text: string }[]; light?: boolean }) {
  return (
    <ol
      className={`grid sm:grid-cols-2 ${steps.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"} gap-y-6 border-t ${
        light ? "border-slate-800" : "border-line-strong"
      }`}
    >
      {steps.map((s) => (
        <li key={s.title} className="pt-6 pb-2 pr-8">
          <span aria-hidden="true" className="block h-0.5 w-8 rounded-full bg-orange-500" />
          <h3 className={`mt-4 font-display font-semibold text-xl ${light ? "text-slate-50" : "text-ink"}`}>{s.title}</h3>
          <p className={`mt-2 text-[15px] leading-relaxed ${light ? "text-slate-400" : "text-slate-600"}`}>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Closing call to action used at the bottom of pages. */
export function CtaBand({
  title,
  text,
  primary,
  secondary,
}: {
  title: string;
  text?: string;
  primary: Action;
  secondary?: Action;
}) {
  return (
    <section className="bg-white px-6 sm:px-8 py-14 md:py-20">
      <div className="relative overflow-hidden max-w-[1200px] mx-auto rounded-[32px] border border-line px-8 py-12 md:px-14 md:py-16 flex flex-wrap gap-8 items-center justify-between">
        <div aria-hidden="true" className="absolute inset-0 light-stage" />
        <div aria-hidden="true" className="absolute inset-0 light-grid" />
        <div className="relative max-w-[640px]">
          <h2 className="font-display font-semibold text-3xl md:text-[44px] leading-[1.06] tracking-[-0.03em] text-ink text-balance">{title}</h2>
          {text && <p className="mt-4 text-[17px] leading-relaxed text-slate-600">{text}</p>}
        </div>
        <div className="relative flex flex-wrap gap-3">
          <ButtonLink to={primary.to} className="shadow-[0_10px_30px_rgba(249,115,22,0.28)]">
            {primary.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </ButtonLink>
          {secondary && (
            <ButtonLink to={secondary.to} variant="outline" className="bg-white">
              {secondary.label}
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
}

export const inputCls =
  "w-full rounded-xl border border-line-strong bg-white px-4 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 transition";

type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "textarea" | "select";
  required?: boolean;
  placeholder?: string;
  options?: string[];
  half?: boolean;
};

/**
 * Enquiry form that posts to /api/submissions. Fields other than name, email, phone and
 * organisation are folded into the message so the server needs no changes.
 */
export function EnquiryForm({
  subject,
  source,
  fields,
  submitLabel = "Send enquiry",
  formType = "consultation",
}: {
  subject: string;
  source: string;
  fields: Field[];
  submitLabel?: string;
  formType?: FormType;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const set = (name: string, value: string) => setValues((v) => ({ ...v, [name]: value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    const core = new Set(["name", "email", "phone", "company"]);
    const extra = fields
      .filter((f) => !core.has(f.name) && values[f.name])
      .map((f) => `${f.label}: ${values[f.name]}`)
      .join("\n");
    try {
      await submitForm({
        formType,
        name: values.name || "",
        email: values.email || "",
        phone: values.phone,
        company: values.company,
        subject,
        message: extra,
        source,
      });
      setStatus("sent");
      setValues({});
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div className="rounded-3xl border border-line bg-white p-10 text-center">
        <span className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-600">
          <Check className="w-6 h-6" aria-hidden="true" />
        </span>
        <h3 className="font-display font-semibold text-2xl text-ink">Thanks, we have your details.</h3>
        <p className="mt-2 text-slate-600">We reply within one working day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-3xl border border-line bg-white p-7 md:p-9 grid sm:grid-cols-2 gap-5">
      {fields.map((f) => {
        const id = `${source}-${f.name}`;
        const common = {
          id,
          name: f.name,
          required: f.required,
          value: values[f.name] || "",
          placeholder: f.placeholder,
          className: inputCls,
        };
        return (
          <div key={f.name} className={f.half ? "" : "sm:col-span-2"}>
            <label htmlFor={id} className="block text-sm font-medium text-slate-800 mb-2">
              {f.label}
              {f.required && <span className="text-orange-600"> *</span>}
            </label>
            {f.type === "textarea" ? (
              <textarea {...common} rows={4} onChange={(e) => set(f.name, e.target.value)} />
            ) : f.type === "select" ? (
              <select {...common} onChange={(e) => set(f.name, e.target.value)}>
                <option value="">Choose one</option>
                {f.options?.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input {...common} type={f.type || "text"} onChange={(e) => set(f.name, e.target.value)} />
            )}
          </div>
        );
      })}
      <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-7 py-3 text-[15px] font-semibold text-white hover:bg-orange-600 transition disabled:opacity-60"
        >
          {status === "sending" ? "Sending..." : submitLabel}
          {status !== "sending" && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
        </button>
        {status === "error" && (
          <p role="alert" className="text-sm text-red-600">
            Something went wrong. Please try again, or write to us from the contact page.
          </p>
        )}
      </div>
    </form>
  );
}

/** Colour themes for GlowCard. Soft tints for the card, a stronger gradient for the icon and hover border. */
const GLOW_TONES = {
  orange: {
    card: "from-orange-100 via-orange-50/40 to-amber-100/80",
    icon: "from-orange-500 to-amber-400",
    iconShadow: "shadow-[0_10px_24px_-10px_rgba(249,115,22,0.7)]",
    border: "from-orange-400 via-amber-300 to-orange-500",
    glow: "bg-[radial-gradient(circle,rgba(249,115,22,0.22),rgba(251,191,36,0.10)_45%,transparent_70%)]",
    label: "text-orange-700/70",
  },
  indigo: {
    card: "from-indigo-100 via-indigo-50/40 to-blue-100/80",
    icon: "from-indigo-500 to-blue-500",
    iconShadow: "shadow-[0_10px_24px_-10px_rgba(99,102,241,0.7)]",
    border: "from-indigo-400 via-blue-300 to-indigo-500",
    glow: "bg-[radial-gradient(circle,rgba(99,102,241,0.22),rgba(59,130,246,0.10)_45%,transparent_70%)]",
    label: "text-indigo-700/70",
  },
  violet: {
    card: "from-violet-100 via-violet-50/40 to-pink-100/80",
    icon: "from-violet-500 to-pink-500",
    iconShadow: "shadow-[0_10px_24px_-10px_rgba(139,92,246,0.7)]",
    border: "from-violet-400 via-pink-300 to-violet-500",
    glow: "bg-[radial-gradient(circle,rgba(139,92,246,0.22),rgba(236,72,153,0.10)_45%,transparent_70%)]",
    label: "text-violet-700/70",
  },
  sky: {
    card: "from-sky-100 via-sky-50/40 to-cyan-100/80",
    icon: "from-sky-500 to-cyan-400",
    iconShadow: "shadow-[0_10px_24px_-10px_rgba(14,165,233,0.7)]",
    border: "from-sky-400 via-cyan-300 to-sky-500",
    glow: "bg-[radial-gradient(circle,rgba(14,165,233,0.22),rgba(34,211,238,0.10)_45%,transparent_70%)]",
    label: "text-sky-700/70",
  },
} as const;

export type GlowTone = keyof typeof GLOW_TONES;
export const GLOW_TONE_ORDER: GlowTone[] = ["orange", "indigo", "violet", "sky"];

export const toneAt = (i: number): GlowTone => GLOW_TONE_ORDER[i % GLOW_TONE_ORDER.length];

/**
 * Wrapper that gives any card the shared treatment: scroll-in animation, soft tinted
 * gradient background, corner glow, and a gradient border with lift on hover.
 * Put the card's own content inside; `index` staggers the animation and picks the tone.
 */
export function GlowShell({
  index = 0,
  tone,
  className = "",
  padding = "p-7 md:p-8",
  children,
}: {
  index?: number;
  tone?: GlowTone;
  className?: string;
  padding?: string;
  children: ReactNode;
}) {
  const t = GLOW_TONES[tone ?? toneAt(index)];
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: (index % 4) * 0.09, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative h-full rounded-3xl p-px transition-transform duration-300 hover:-translate-y-1 ${className}`}
    >
      <div aria-hidden="true" className="absolute inset-0 rounded-3xl bg-line/80" />
      <div
        aria-hidden="true"
        className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${t.border} opacity-0 transition-opacity duration-500 group-hover:opacity-100`}
      />
      <div
        className={`relative h-full overflow-hidden rounded-[23px] bg-white ${padding} flex flex-col shadow-[0_1px_2px_rgba(5,8,22,0.04)] transition-shadow duration-300 group-hover:shadow-[0_24px_48px_-24px_rgba(5,8,22,0.25)]`}
      >
        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${t.card}`} />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-28 -right-28 h-64 w-64 rounded-full ${t.glow} transition-transform duration-700 group-hover:scale-125`}
        />
        <div className="relative flex flex-col h-full">{children}</div>
      </div>
    </motion.div>
  );
}

/** Gradient icon tile in a card's tone. */
export function GlowIcon({ tone = "orange", children }: { tone?: GlowTone; children: ReactNode }) {
  const t = GLOW_TONES[tone];
  return (
    <span
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${t.icon} text-white ${t.iconShadow} transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-105`}
    >
      {children}
    </span>
  );
}

/** Small mono label in a card's tone. */
export function GlowLabel({ tone = "orange", children }: { tone?: GlowTone; children: ReactNode }) {
  return <span className={`font-mono text-xs uppercase tracking-[0.12em] ${GLOW_TONES[tone].label}`}>{children}</span>;
}

/**
 * Feature card built on GlowShell: icon tile, label, title, text and an optional footer.
 * Pass `tone`, or leave it out to cycle tones by `index`.
 */
export function GlowCard({
  index = 0,
  tone,
  icon,
  label,
  title,
  children,
  footer,
}: {
  index?: number;
  tone?: GlowTone;
  icon?: ReactNode;
  label?: string;
  title: string;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  const tn = tone ?? toneAt(index);
  return (
    <GlowShell index={index} tone={tn}>
      {(icon || label) && (
        <div className="flex items-start justify-between gap-4 mb-6">
          {icon ? <GlowIcon tone={tn}>{icon}</GlowIcon> : <span />}
          {label && <span className="pt-1"><GlowLabel tone={tn}>{label}</GlowLabel></span>}
        </div>
      )}
      <h3 className="font-display font-semibold text-[22px] md:text-2xl leading-snug tracking-[-0.01em] text-ink">{title}</h3>
      {children && <div className="mt-3 text-[15px] leading-relaxed text-slate-600 flex-1">{children}</div>}
      {footer && <div className="mt-6 pt-5 border-t border-slate-900/10">{footer}</div>}
    </GlowShell>
  );
}
