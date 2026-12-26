import { useEffect } from "react";
import { CtaBand, GlowCard, PageHero, Section, SectionHeader, Steps } from "./ui";
import { VoiceCard } from "./homeServices";

const SITE = "https://hellogini.com";

const problems = [
  { title: "Apps are complicated", text: "Small buttons, many screens and English-only menus shut out people who are not used to smartphones." },
  { title: "Paying online is stressful", text: "Many elders worry about entering card details or UPI PINs, or paying the wrong person." },
  { title: "No one to ask for help", text: "When something goes wrong, there is usually a chatbot, not a person who listens." },
];

const steps = [
  { title: "Speak your need", text: "Tap once and say what you need, in your own language." },
  { title: "HelloGini finds the best", text: "It matches the request to a verified service professional nearby." },
  { title: "Confirm and book", text: "It reads back the details and books when you say yes." },
  { title: "Family pays", text: "Payments go through a dashboard that family members manage." },
];

const features = [
  { title: "Voice first", text: "No typing or menus. The whole booking happens by speaking." },
  { title: "Indian languages", text: "Built for people who are more comfortable in their own language than in English." },
  { title: "Verified partners", text: "Service professionals are checked before they can take bookings." },
  { title: "Family-managed payments", text: "Family members can see bookings and handle payments from their own phones." },
  { title: "Transparent pricing", text: "The price is confirmed before the booking is made." },
  { title: "Human-like support", text: "Help that listens and responds in plain language." },
];

const built = [
  "Speech recognition and replies in Indian languages",
  "An AI agent that turns a spoken request into a confirmed booking",
  "Matching with verified service partners",
  "A family dashboard for bookings and payments",
  "Mobile app and partner tools",
];

export default function HelloGiniPage() {
  useEffect(() => {
    document.title = "HelloGini | Voice-first service booking, built by AIxperts Labs";
  }, []);

  return (
    <div className="bg-white">
      <PageHero
        tone="dark"
        background={{ kind: "video", src: "/video/ai.mp4", overlay: "bg-black/55", inset: true }}
        eyebrow="Product · HelloGini"
        title="Don't type. Say HelloGini."
        lead="HelloGini is a voice-first app for booking everyday services: repairs, cleaning, help at home. It is made for people who find apps hard, especially elders, in the languages they speak. Developed by AIxperts Labs."
        primary={{ to: SITE, label: "Visit hellogini.com" }}
        secondary={{ to: `${SITE}/download`, label: "Download the app" }}
        aside={<VoiceCard dark />}
      />

      <Section>
        <SectionHeader eyebrow="The problem" title="Most service apps are not built for everyone." />
        <div className="grid md:grid-cols-3 gap-5">
          {problems.map((p, i) => (
            <GlowCard key={p.title} index={i} title={p.title}>
              {p.text}
            </GlowCard>
          ))}
        </div>
      </Section>

      <Section tone="dark">
        <SectionHeader light eyebrow="How it works" title="One tap, one sentence, one booking." />
        <Steps light steps={steps} />
      </Section>

      <Section tone="paper">
        <SectionHeader eyebrow="Why HelloGini" title="Designed around trust." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <GlowCard key={f.title} index={i} title={f.title}>
              {f.text}
            </GlowCard>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-orange-700 mb-5">What we built</p>
            <h2 className="font-display font-semibold text-[32px] md:text-[44px] leading-[1.1] tracking-[-0.02em] text-ink">
              The same stack we build for clients.
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-slate-600 max-w-[520px]">
              HelloGini runs on the pieces AIxperts Labs builds every day: voice interfaces, AI agents that complete a
              task, and the apps and dashboards around them.
            </p>
          </div>
          <ul className="border-t border-line">
            {built.map((b) => (
              <li key={b} className="flex gap-4 border-b border-line py-4 text-[16px] text-slate-800">
                <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <CtaBand
        title="Try HelloGini, or build something like it."
        text="See the product on its official website, or talk to us about a voice or agent product of your own."
        primary={{ to: SITE, label: "Visit hellogini.com" }}
        secondary={{ to: "/consultation", label: "Free AI Consultation" }}
      />
    </div>
  );
}
