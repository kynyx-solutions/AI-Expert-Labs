import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import VerifyCertificate from "./verifyCertificate";

/** Shared pieces for the /academy page and the program pages. */

export function SectionHeading({
  eyebrow,
  title,
  intro,
  center = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: string;
  center?: boolean;
}) {
  return (
    <div className={`mb-8 md:mb-10 ${center ? "text-center" : ""}`}>
      {eyebrow && (
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-orange-700 mb-5">{eyebrow}</p>
      )}
      <h2 className="font-display font-semibold text-[32px] md:text-[44px] leading-[1.1] tracking-[-0.02em] text-ink">{title}</h2>
      {intro && (
        <p className={`mt-5 text-[17px] leading-relaxed text-slate-600 max-w-3xl ${center ? "mx-auto" : ""}`}>{intro}</p>
      )}
    </div>
  );
}

/** Light hero used at the top of the program pages. */
export function DarkHero({ children }: { children: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-white pt-20">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 light-stage" />
        <div className="absolute inset-0 light-grid" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-[1200px] mx-auto px-6 sm:px-8 py-14 md:py-20"
      >
        {children}
      </motion.div>
    </section>
  );
}

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="font-mono text-xs text-slate-500 mb-8 flex flex-wrap gap-x-2 gap-y-1">
      {items.map((item, i) => (
        <span key={item.label} className="flex gap-2">
          {i > 0 && <span aria-hidden="true">/</span>}
          {item.to ? (
            <Link to={item.to} className="text-slate-700 hover:text-orange-600 transition">
              {item.label}
            </Link>
          ) : (
            <span className="text-orange-600">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white/80 border border-line rounded-2xl px-5 py-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-slate-500">{label}</p>
      <p className="font-semibold text-lg mt-1 text-ink">{value}</p>
    </div>
  );
}

export { CtaBand } from "./ui";

/** Public certificate verification by ID. */
export function CertificatesSection() {
  return (
    <section id="certificates" className="py-12 md:py-16 bg-white">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <SectionHeading
          center
          eyebrow="Certificates"
          title="Every certificate can be checked online."
          intro="Each certificate carries a unique ID, so employers and institutions can confirm it in seconds."
        />
        <div className="max-w-[640px] mx-auto">
          <VerifyCertificate />
        </div>
      </div>
    </section>
  );
}
