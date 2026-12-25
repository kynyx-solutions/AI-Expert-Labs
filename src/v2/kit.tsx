/**
 * Building blocks for the dark-first redesign. Pages that use them wrap their content in
 * <DarkPage>, which also tells the navbar to stay dark once the visitor scrolls.
 */
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export const DARK_BG = "#04060e";

export function DarkPage({ children }: { children: ReactNode }) {
  return (
    <div data-dark-page className="bg-[#04060e] text-slate-400">
      {children}
    </div>
  );
}

/** Mono label above a heading. */
export function Tag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`font-mono text-xs uppercase tracking-[0.14em] text-orange-400 ${className}`}>{children}</div>;
}

export function Section({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`relative px-6 sm:px-8 py-20 md:py-28 ${className}`}>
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
    <div className={`mb-12 md:mb-16 ${center ? "text-center mx-auto max-w-[760px]" : "max-w-[820px]"}`}>
      {tag && <Tag className="mb-5">{tag}</Tag>}
      <h2 className="font-display font-semibold text-[34px] md:text-[52px] leading-[1.04] tracking-[-0.03em] text-white text-balance">
        {title}
      </h2>
      {lead && <p className="mt-5 text-[17px] md:text-lg leading-relaxed text-slate-400 max-w-[640px] mx-[inherit]">{lead}</p>}
    </div>
  );
}

/** Dark raised surface with a hairline border and a soft top highlight. */
export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative rounded-[28px] border border-white/[0.08] bg-gradient-to-b from-white/[0.045] to-white/[0.015] ${className}`}
    >
      {children}
    </div>
  );
}

type Btn = { to: string; label: string };

const isExternal = (to: string) => /^https?:/.test(to);

export function PrimaryButton({ to, label }: Btn) {
  const cls =
    "group inline-flex items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_8px_30px_rgba(249,115,22,0.35)] transition hover:bg-orange-400";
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
    "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-6 py-3.5 text-[15px] font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.07]";
  if (to.startsWith("#")) return <a href={to} className={cls}>{label}</a>;
  return isExternal(to) ? <a href={to} className={cls}>{label}</a> : <Link to={to} className={cls}>{label}</Link>;
}

export function TextLink({ to, label }: Btn) {
  return (
    <Link to={to} className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-white hover:text-orange-300 transition">
      {label}
      <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[12px] text-slate-300">
      {children}
    </span>
  );
}

/**
 * Marks content we are waiting for from the client. Visible on purpose in the preview,
 * so nobody mistakes a sample for a real claim.
 */
export function Placeholder({ children = "Placeholder: replace with real content" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-amber-400/50 bg-amber-400/10 px-2.5 py-1 font-mono text-[11px] text-amber-300">
      ◌ {children}
    </span>
  );
}

/** Faint grid and glow behind dark heroes. */
export function StageBackdrop() {
  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 hero-stage" />
      <div className="absolute inset-0 hero-grid" />
    </div>
  );
}

/** Final call to action, large type. */
export function BigCta({
  title,
  text,
  primary = { to: "/consultation", label: "Talk to us" },
  secondary,
}: {
  title: ReactNode;
  text: string;
  primary?: Btn;
  secondary?: Btn;
}) {
  return (
    <Section className="pt-6">
      <div className="relative overflow-hidden rounded-[36px] border border-white/[0.08] px-8 py-16 md:px-16 md:py-24">
        <div aria-hidden="true" className="absolute inset-0 hero-stage opacity-90" />
        <div aria-hidden="true" className="absolute inset-0 hero-grid" />
        <div className="relative max-w-[820px]">
          <h2 className="font-display font-semibold text-[40px] md:text-[68px] leading-[1] tracking-[-0.035em] text-white text-balance">
            {title}
          </h2>
          <p className="mt-6 text-lg text-slate-300 max-w-[560px]">{text}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <PrimaryButton {...primary} />
            {secondary && <GhostButton {...secondary} />}
          </div>
        </div>
      </div>
    </Section>
  );
}

/** Empty case study, shown until the client sends a real one. */
export function CaseSlot({ sector }: { sector: string }) {
  return (
    <Panel className="p-6 md:p-7 flex flex-col">
      <Placeholder>Case study: add client details</Placeholder>
      <p className="mt-6 font-mono text-xs text-slate-500">Client name · {sector}</p>
      <p className="mt-2 font-display font-semibold text-xl text-white leading-snug">Headline result, e.g. what changed and by how much.</p>
      <dl className="mt-6 grid grid-cols-2 gap-3">
        {["Before", "After"].map((k) => (
          <div key={k} className="rounded-2xl border border-dashed border-white/10 p-4">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-500">{k}</dt>
            <dd className="mt-1 font-display text-2xl text-slate-600">00</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
