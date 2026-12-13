import { useEffect } from "react";
import { Eyebrow, PageHero, Section } from "./ui";
import { useContact } from "./lib/site";

/** Header video for the 404 page. */
const LEGAL_BG = { kind: "video", src: "/video/bh2xv3pb2nrmt0cwzzya1w323r_result_.mp4", overlay: "bg-black/70" } as const;

type Clause = { title: string; body: string };

function LegalPage({ eyebrow, title, lead, clauses, docTitle }: { eyebrow: string; title: string; lead: string; clauses: Clause[]; docTitle: string }) {
  const CONTACT = useContact();
  useEffect(() => {
    document.title = `${docTitle} | AIxperts Labs`;
  }, [docTitle]);

  return (
    <>
      {/* Plain header, no hero: legal pages get straight to the text */}
      <header className="bg-white px-6 sm:px-8 pt-36 md:pt-40 pb-2">
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-[760px]">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="font-display font-semibold text-[36px] md:text-[52px] leading-[1.06] tracking-[-0.025em] text-ink text-balance">{title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">{lead}</p>
          </div>
        </div>
      </header>
      <Section className="!pt-8 md:!pt-10">
        <ul className="max-w-[760px] divide-y divide-line border-y border-line">
          {clauses.map((c) => (
            <li key={c.title} className="py-8">
              <div>
                <h2 className="font-display font-semibold text-xl md:text-2xl tracking-[-0.01em] text-ink">{c.title}</h2>
                <p className="mt-3 text-[17px] leading-relaxed text-slate-600">{c.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-[760px] text-[17px] text-slate-600">
          Questions? Write to{" "}
          <a href={`mailto:${CONTACT.email}`} className="font-medium text-orange-700 underline underline-offset-4 hover:text-orange-600">
            {CONTACT.email}
          </a>
          .
        </p>
      </Section>
    </>
  );
}

export function Privacy() {
  return (
    <LegalPage
      docTitle="Privacy Policy"
      eyebrow="Legal"
      title="Privacy policy."
      lead="At AIxperts Labs, we prioritize your privacy and are committed to protecting your personal data with transparency and security."
      clauses={[
        { title: "Information we collect", body: "We collect personal details such as your name, email, phone number, and any data submitted through forms or interactions on our platform." },
        { title: "How we use your data", body: "Your data is used to improve our services, respond to inquiries, provide updates, and enhance your experience with our AI solutions." },
        { title: "Data security", body: "We implement advanced security measures to safeguard your information from unauthorized access or misuse." },
        { title: "Third-party sharing", body: "We do not sell or share your data with third parties except when required by law or necessary to provide services." },
      ]}
    />
  );
}

export function Terms() {
  return (
    <LegalPage
      docTitle="Terms of Service"
      eyebrow="Legal"
      title="Terms of service."
      lead="By accessing and using AIxperts Labs, you agree to the following terms and conditions."
      clauses={[
        { title: "Use of services", body: "You agree to use our platform responsibly and in compliance with all applicable laws and regulations." },
        { title: "Intellectual property", body: "All content, branding, and AI solutions are owned by AIxperts Labs and cannot be copied or reused without permission." },
        { title: "Limitation of liability", body: "We are not liable for any direct or indirect damages resulting from the use of our services." },
        { title: "Modifications", body: "We reserve the right to update these terms at any time without prior notice." },
      ]}
    />
  );
}

export function NotFound() {
  useEffect(() => {
    document.title = "Page not found | AIxperts Labs";
  }, []);

  return (
    <PageHero
      eyebrow="Error 404"
      title="Page not found."
      lead="This page doesn't exist or has moved."
      primary={{ to: "/", label: "Go to the homepage" }}
      secondary={{ to: "/contact", label: "Contact us" }}
      background={LEGAL_BG}
    />
  );
}
