/**
 * Building blocks for the redesign: light pages, crisp type, dark UI mock-ups as accents.
 */
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export function SitePage({ children }: { children: ReactNode }) {
  return <div className="bg-white text-slate-600">{children}</div>;
}

/** Mono label above a heading. */
export function Tag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`font-mono text-xs uppercase tracking-[0.14em] text-orange-600 ${className}`}>{children}</div>;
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

/**
 * Marks content we are waiting for from the client. Visible on purpose in the preview,
 * so nobody mistakes a sample for a real claim.
 */
export function Placeholder({ children = "Placeholder: replace with real content" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-amber-400 bg-amber-50 px-2.5 py-1 font-mono text-[11px] text-amber-700">
      ◌ {children}
    </span>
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
      <div className="relative overflow-hidden rounded-[36px] border border-line px-8 py-16 md:px-16 md:py-24">
        <div aria-hidden="true" className="absolute inset-0 light-stage" />
        <div aria-hidden="true" className="absolute inset-0 light-grid" />
        <div className="relative max-w-[820px]">
          <h2 className="font-display font-semibold text-[40px] md:text-[68px] leading-[1] tracking-[-0.035em] text-ink text-balance">{title}</h2>
          <p className="mt-6 text-lg text-slate-600 max-w-[560px]">{text}</p>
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
      <div>
        <Placeholder>Case study: add client details</Placeholder>
      </div>
      <p className="mt-6 font-mono text-xs text-slate-500">Client name · {sector}</p>
      <p className="mt-2 font-display font-semibold text-xl text-ink leading-snug">Headline result, e.g. what changed and by how much.</p>
      <dl className="mt-6 grid grid-cols-2 gap-3">
        {["Before", "After"].map((k) => (
          <div key={k} className="rounded-2xl border border-dashed border-line-strong bg-paper p-4">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-500">{k}</dt>
            <dd className="mt-1 font-display text-2xl text-slate-300">00</dd>
          </div>
        ))}
      </dl>
    </Panel>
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
