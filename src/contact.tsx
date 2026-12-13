import React, { useEffect, useState } from "react";
import { useContact } from "./lib/site";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Mail, MessageCircle, Phone } from "lucide-react";
import { submitForm } from "./lib/api";
import { PageHero, Section, Eyebrow, inputCls } from "./ui";

interface FormState {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

type FieldName = keyof FormState;

const EMPTY: FormState = { name: "", email: "", phone: "", subject: "", message: "" };

const validators: Record<FieldName, (v: string) => boolean> = {
  name: (v) => v.trim().length >= 2,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  phone: (v) => v.trim().length >= 7,
  subject: (v) => v.trim() !== "",
  message: (v) => v.trim().length >= 10,
};

const errorText: Record<FieldName, string> = {
  name: "Please enter your name.",
  email: "Please enter a valid email address.",
  phone: "Please enter a phone number we can reach you on.",
  subject: "Please choose a topic.",
  message: "Please add a few words about what you need (at least 10 characters).",
};

const subjects = [
  "AI agents or integrations",
  "Custom software, website or app",
  "Tech consultancy",
  "AI training",
  "General enquiry",
];


const nextSteps = [
  { title: "We read your message", text: "An engineer, not a bot, reviews what you sent." },
  { title: "We reply within one working day", text: "Usually with a few questions or a time to talk." },
  { title: "We agree a next step", text: "A short call, a written estimate, or a pointer elsewhere if we are not the right fit." },
];

const Contact: React.FC = () => {
  const contact = useContact();
  const reach = [
    { label: "Email", value: contact.email, href: `mailto:${contact.email}`, Icon: Mail },
    { label: "Phone", value: contact.phone, href: contact.phoneHref, Icon: Phone },
    { label: "WhatsApp", value: `+${contact.whatsappNumber.replace(/^(\d{2})(\d{5})(\d+)$/, "$1 $2 $3")}`, href: contact.whatsapp, Icon: MessageCircle },
  ];
  const [form, setForm] = useState<FormState>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    document.title = "Contact | AIxperts Labs";
    window.scrollTo(0, 0);
  }, []);

  const invalid = (k: FieldName) => touched && !validators[k](form[k]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setSubmitError("");

    const invalids = (Object.keys(validators) as FieldName[]).filter((k) => !validators[k](form[k]));
    if (invalids.length) {
      document.getElementById(`contact-${invalids[0]}`)?.focus();
      return;
    }

    setLoading(true);
    try {
      await submitForm({
        formType: "contact",
        name: form.name,
        email: form.email,
        phone: form.phone,
        subject: form.subject,
        message: form.message,
        source: "contact-page",
      });
      setSent(true);
      setForm(EMPTY);
      setTouched(false);
    } catch (err) {
      console.error(err);
      setSubmitError("Your message could not be sent. Please try again, or email us directly.");
    } finally {
      setLoading(false);
    }
  };

  const fieldCls = (k: FieldName) => `${inputCls} ${invalid(k) ? "border-red-500 focus:border-red-600" : ""}`;

  const Label = ({ k, children }: { k: FieldName; children: React.ReactNode }) => (
    <label htmlFor={`contact-${k}`} className="block text-sm font-medium text-slate-800 mb-2">
      {children}
      <span className="text-orange-600"> *</span>
    </label>
  );

  const FieldError = ({ k }: { k: FieldName }) =>
    invalid(k) ? (
      <p id={`contact-${k}-error`} className="mt-2 text-sm text-red-600">
        {errorText[k]}
      </p>
    ) : null;

  const aria = (k: FieldName) => ({
    id: `contact-${k}`,
    name: k,
    value: form[k],
    onChange: handleChange,
    "aria-invalid": invalid(k) || undefined,
    "aria-describedby": invalid(k) ? `contact-${k}-error` : undefined,
    className: fieldCls(k),
  });

  return (
    <div className="bg-white">
      <PageHero
        centered
        background={{ kind: "video", src: "/video/yxdnwa81sxrmw0cwzzz8smvt9c_result_.mp4", overlay: "bg-black/70" }}
        eyebrow="Contact"
        title="Tell us what you're working on."
        lead="Send a few lines about your project or question. We reply within one working day."
        primary={{ to: "#contact-form", label: "Send a message" }}
        secondary={{ to: "/consultation", label: "Book a call" }}
      />

      <Section tone="paper">
        {/* Two equal columns; the form stretches to the height of the details column */}
        <div id="contact-form" className="scroll-mt-28 grid lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {/* Form */}
          <div className="min-w-0 flex">
            {sent ? (
              <div className="w-full rounded-3xl border border-line bg-white p-8 md:p-10" role="status">
                <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                  <Check className="w-6 h-6" aria-hidden="true" />
                </span>
                <h2 className="font-display font-semibold text-2xl text-ink">Thanks, your message is with us.</h2>
                <p className="mt-2 text-slate-600">We reply within one working day.</p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-7 inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-[15px] font-semibold text-slate-900 hover:border-slate-900 transition"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="w-full rounded-3xl border border-line bg-white p-6 sm:p-8 grid sm:grid-cols-2 sm:grid-rows-[auto_auto_auto_1fr_auto] gap-5"
              >
                <div>
                  <Label k="name">Full name</Label>
                  <input type="text" autoComplete="name" placeholder="Your name" {...aria("name")} />
                  <FieldError k="name" />
                </div>
                <div>
                  <Label k="phone">Phone</Label>
                  <input type="tel" autoComplete="tel" placeholder="+91" {...aria("phone")} />
                  <FieldError k="phone" />
                </div>
                <div className="sm:col-span-2">
                  <Label k="email">Work email</Label>
                  <input type="email" autoComplete="email" placeholder="you@company.com" {...aria("email")} />
                  <FieldError k="email" />
                </div>
                <div className="sm:col-span-2">
                  <Label k="subject">Topic</Label>
                  <select {...aria("subject")}>
                    <option value="">Choose one</option>
                    {subjects.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <FieldError k="subject" />
                </div>
                <div className="sm:col-span-2 flex flex-col">
                  <Label k="message">Message</Label>
                  <textarea
                    rows={5}
                    maxLength={500}
                    placeholder="What are you trying to build or fix?"
                    {...aria("message")}
                    className={`${fieldCls("message")} flex-1 min-h-[140px] resize-none`}
                  />
                  <div className="flex justify-between gap-4">
                    <FieldError k="message" />
                    <span className="ml-auto mt-2 font-mono text-xs text-slate-500">{form.message.length} / 500</span>
                  </div>
                </div>
                <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-7 py-3 text-[15px] font-semibold text-white hover:bg-orange-600 transition disabled:opacity-60"
                  >
                    {loading ? "Sending..." : "Send message"}
                    {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
                  </button>
                  {submitError && (
                    <p role="alert" className="text-sm text-red-600">
                      {submitError}
                    </p>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* Details */}
          <aside className="min-w-0 flex flex-col gap-6">
            <div className="rounded-3xl border border-line bg-white p-7 md:p-8">
              <Eyebrow>Reach us directly</Eyebrow>
              <ul className="divide-y divide-line">
                {reach.map(({ label, value, href, Icon }) => (
                  <li key={label} className="py-4 first:pt-0 last:pb-0">
                    <a
                      href={href}
                      {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex items-center gap-4"
                    >
                      <Icon className="w-5 h-5 shrink-0 text-orange-600" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block font-mono text-xs uppercase tracking-[0.1em] text-slate-500">{label}</span>
                        <span className="block break-words text-[15px] font-medium text-slate-900 group-hover:text-orange-700 transition">
                          {value}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-line bg-white p-7 md:p-8">
              <Eyebrow>What happens next</Eyebrow>
              <ol className="space-y-5">
                {nextSteps.map((s) => (
                  <li key={s.title} className="flex gap-4">
                    <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                    <div>
                      <h3 className="font-display font-semibold text-[17px] text-ink">{s.title}</h3>
                      <p className="mt-1 text-[15px] leading-relaxed text-slate-600">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-3xl bg-navy p-7 md:p-8 text-slate-50">
              <h3 className="font-display font-semibold text-xl text-slate-50">Prefer to talk it through?</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-400">
                Book a free 30-minute call with one of our engineers.
              </p>
              <Link
                to="/consultation"
                className="mt-5 inline-flex items-center gap-2 text-[15px] font-semibold text-orange-400 hover:text-orange-300 transition"
              >
                Book a call <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </Section>
    </div>
  );
};

export default Contact;
