import { motion } from "motion/react";
import { HeroBackdrop } from "./ui";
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

/** Dark hero used at the top of the academy and program pages. */
export function DarkHero({ children }: { children: ReactNode }) {
  return (
    <section data-hero className="relative overflow-hidden bg-navy text-white pt-20 min-h-[100svh] flex items-center">
      <HeroBackdrop bg={{ kind: "video", src: "/video/ai.mp4", overlay: "bg-[#08134d]/80", glows: true }} />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-[1200px] mx-auto px-6 sm:px-8 py-14 md:py-20">{children}</motion.div>
    </section>
  );
}

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-slate-300 mb-8 flex flex-wrap gap-x-2 gap-y-1">
      {items.map((item, i) => (
        <span key={item.label} className="flex gap-2">
          {i > 0 && <span aria-hidden="true">/</span>}
          {item.to ? (
            <Link to={item.to} className="text-white hover:text-orange-400 transition">
              {item.label}
            </Link>
          ) : (
            <span>{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl px-5 py-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-slate-500">{label}</p>
      <p className="font-semibold text-lg mt-1">{value}</p>
    </div>
  );
}

export function CtaBand({
  title,
  text,
  primary,
  secondary,
}: {
  title: string;
  text: string;
  primary: { to: string; label: string };
  secondary?: { to: string; label: string };
}) {
  return (
    <section className="py-12 md:py-16">
      <div className="max-w-[1200px] mx-6 sm:mx-8 xl:mx-auto bg-navy text-white px-8 py-12 md:px-14 md:py-16 rounded-[32px] flex flex-wrap gap-8 items-center justify-between">
        <div className="max-w-[640px]">
          <h2 className="font-display font-semibold text-3xl md:text-[40px] leading-[1.1] tracking-[-0.02em] text-slate-50">{title}</h2>
          <p className="mt-4 text-[17px] leading-relaxed text-slate-400">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to={primary.to} className="bg-orange-500 text-white px-6 py-3 rounded-full font-semibold hover:bg-orange-600 transition">
            {primary.label}
          </Link>
          {secondary && (
            <Link to={secondary.to} className="border border-white/25 text-white px-6 py-3 rounded-full font-semibold hover:border-white/60 transition">
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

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
