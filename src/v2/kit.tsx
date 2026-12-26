/**
 * Building blocks for the redesign: light pages, crisp type, dark UI mock-ups as accents.
 */
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check, PhoneCall } from "lucide-react";

export function SitePage({ children }: { children: ReactNode }) {
  return <div className="bg-white text-slate-600">{children}</div>;
}

/** Mono label above a heading. */
export function Tag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`font-mono text-xs uppercase tracking-[0.14em] text-orange-600 ${className}`}>{children}</div>;
}

export function Section({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`relative px-6 sm:px-8 py-12 md:py-16 ${className}`}>
      <div className="relative max-w-[1200px] mx-auto">{children}</div>
    </section>
  );
}

export function Heading({
  tag,
  title,
  lead,
  center = false,
}: {
  tag?: string;
  title: ReactNode;
  lead?: ReactNode;
  center?: boolean;
}) {
  return (
    <div className={`mb-10 md:mb-12 ${center ? "text-center mx-auto max-w-[760px]" : "max-w-[820px]"}`}>
      {tag && <Tag className="mb-5">{tag}</Tag>}
      <h2 className="font-display font-semibold text-[34px] md:text-[52px] leading-[1.04] tracking-[-0.03em] text-ink text-balance">{title}</h2>
      {lead && <p className="mt-5 text-[17px] md:text-lg leading-relaxed text-slate-600 max-w-[640px]">{lead}</p>}
    </div>
  );
}

/** White card with a hairline border and a soft shadow. */
export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-[28px] border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_40px_rgba(15,23,42,0.05)] ${className}`}>
      {children}
    </div>
  );
}

type Btn = { to: string; label: string };

const isExternal = (to: string) => /^https?:/.test(to);

export function PrimaryButton({ to, label }: Btn) {
  const cls =
    "group inline-flex items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_30px_rgba(249,115,22,0.28)] transition hover:bg-orange-600";
  const inner = (
    <>
      {label}
      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
    </>
  );
  return isExternal(to) ? <a href={to} className={cls}>{inner}</a> : <Link to={to} className={cls}>{inner}</Link>;
}

export function GhostButton({ to, label }: Btn) {
  const cls =
    "inline-flex items-center justify-center gap-2 rounded-full border border-line-strong bg-white px-6 py-3.5 text-[15px] font-semibold text-ink transition hover:border-ink";
  if (to.startsWith("#")) return <a href={to} className={cls}>{label}</a>;
  return isExternal(to) ? <a href={to} className={cls}>{label}</a> : <Link to={to} className={cls}>{label}</Link>;
}

export function TextLink({ to, label }: Btn) {
  return (
    <Link to={to} className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-ink hover:text-orange-600 transition">
      {label}
      <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-paper px-3 py-1 font-mono text-[12px] text-slate-600">{children}</span>
  );
}

/** Soft glows and a faint grid behind heroes. */
export function StageBackdrop() {
  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 light-stage" />
      <div className="absolute inset-0 light-grid" />
    </div>
  );
}

const CALL_POINTS = [
  "Tell us the task your team repeats every day.",
  "We map it to voice, an agent, an LLM app or plain software.",
  "You leave with a clear build plan and next steps.",
];

/** The right-hand card of a closing call to action: what the free call gives you. */
export function CallCard({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={`relative rounded-[28px] border p-7 md:p-8 backdrop-blur ${
        dark ? "border-white/10 bg-white/[0.05]" : "border-line bg-white/85 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.3)]"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-[0_10px_30px_rgba(249,115,22,0.35)]">
          <PhoneCall className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className={`font-display font-semibold text-lg ${dark ? "text-white" : "text-ink"}`}>Free 30-minute call</p>
          <p className={`text-[13px] ${dark ? "text-slate-400" : "text-slate-500"}`}>With an engineer, not a salesperson</p>
        </div>
      </div>
      <ul className={`mt-6 space-y-4 border-t pt-6 ${dark ? "border-white/10" : "border-line"}`}>
        {CALL_POINTS.map((t) => (
          <li key={t} className={`flex gap-3 text-[15px] leading-relaxed ${dark ? "text-slate-300" : "text-slate-700"}`}>
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${dark ? "bg-emerald-400/15 text-emerald-300" : "bg-emerald-50 text-emerald-600"}`}>
              <Check className="h-3 w-3" aria-hidden="true" />
            </span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Final call to action, large type, with the call card on the right. */
export function BigCta({
  title,
  text,
  primary = { to: "/consultation", label: "Free AI Consultation" },
  secondary,
}: {
  title: ReactNode;
  text: string;
  primary?: Btn;
  secondary?: Btn;
}) {
  return (
    <Section className="!pt-0">
      <div className="relative overflow-hidden rounded-[36px] border border-line px-7 py-12 md:px-14 md:py-16">
        <div aria-hidden="true" className="absolute inset-0 light-stage" />
        <div aria-hidden="true" className="absolute inset-0 light-grid" />
        <div className="relative grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <h2 className="font-display font-semibold text-[38px] md:text-[56px] leading-[1.02] tracking-[-0.035em] text-ink text-balance">{title}</h2>
            <p className="mt-6 text-lg text-slate-600 max-w-[560px]">{text}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <PrimaryButton {...primary} />
              {secondary && <GhostButton {...secondary} />}
            </div>
          </div>
          <CallCard />
        </div>
      </div>
    </Section>
  );
}

/** Dark band for a product demo, kept inside the page width with rounded corners. */
export function DemoFrame({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <div id={id} className="px-4 sm:px-8 scroll-mt-24">
      <div className="max-w-[1280px] mx-auto overflow-hidden rounded-[36px] shadow-[0_30px_80px_rgba(15,23,42,0.18)]">{children}</div>
    </div>
  );
}
