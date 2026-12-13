import React, { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { submitForm } from "./lib/api";
import { PageHero, Section, Eyebrow, CheckList, inputCls } from "./ui";

const EMPTY = { name: "", email: "", company: "", message: "" };

const coverage = [
  "Your goal and the tools you use today",
  "Where AI or custom software fits, and where it doesn't",
  "A rough approach we would take",
  "Timeline and a cost range",
  "Clear next steps, whether or not you work with us",
];

const Consultation: React.FC = () => {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    document.title = "Free Consultation | AIxperts Labs";
    window.scrollTo(0, 0);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) return;

    setStatus("sending");
    try {
      await submitForm({
        formType: "consultation",
        name: form.name,
        email: form.email,
        company: form.company,
        subject: "Free AI Consultation Booking",
        message: form.message,
        source: "consultation-page",
      });
      setStatus("sent");
      setForm(EMPTY);
    } catch (err) {
      console.error("EMAIL ERROR:", err);
      setStatus("error");
    }
  };

  const labelCls = "block text-sm font-medium text-slate-800 mb-2";

  return (
    <div className="bg-white">
      <PageHero
        background={{ kind: "video", src: "/video/service.mp4", overlay: "bg-black/70" }}
        eyebrow="Free consultation"
        title="Book a 30-minute call with an engineer."
        lead="Tell us a little about what you want to build or improve. We will come back within one working day to set a time."
      />

      <Section tone="paper">
        <div className="grid lg:grid-cols-[1.35fr_1fr] gap-10 lg:gap-14 items-start">
          <div className="min-w-0">
            {status === "sent" ? (
              <div className="rounded-3xl border border-line bg-white p-8 md:p-10" role="status">
                <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                  <Check className="w-6 h-6" aria-hidden="true" />
                </span>
                <h2 className="font-display font-semibold text-2xl text-ink">Thanks, we have your request.</h2>
                <p className="mt-2 text-slate-600">We will email you within one working day to find a time.</p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-line bg-white p-6 sm:p-8 md:p-9 grid sm:grid-cols-2 gap-5"
              >
                <div>
                  <label htmlFor="consult-name" className={labelCls}>
                    Full name<span className="text-orange-600"> *</span>
                  </label>
                  <input
                    id="consult-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Your name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="consult-email" className={labelCls}>
                    Work email<span className="text-orange-600"> *</span>
                  </label>
                  <input
                    id="consult-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="consult-company" className={labelCls}>
                    Company or project
                  </label>
                  <input
                    id="consult-company"
                    type="text"
                    name="company"
                    autoComplete="organization"
                    value={form.company}
                    onChange={handleChange}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="consult-message" className={labelCls}>
                    What would you like to build or improve?
                  </label>
                  <textarea
                    id="consult-message"
                    name="message"
                    rows={5}
                    placeholder="A sentence or two is enough."
                    value={form.message}
                    onChange={handleChange}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-7 py-3 text-[15px] font-semibold text-white hover:bg-orange-600 transition disabled:opacity-60"
                  >
                    {status === "sending" ? "Sending..." : "Request a call"}
                    {status !== "sending" && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
                  </button>
                  {status === "error" && (
                    <p role="alert" className="text-sm text-red-600">
                      Your request could not be sent. Please try again.
                    </p>
                  )}
                </div>
              </form>
            )}
          </div>

          <aside className="min-w-0 space-y-6">
            <div className="rounded-3xl border border-line bg-white p-7 md:p-8">
              <Eyebrow>What we cover in the call</Eyebrow>
              <CheckList items={coverage} />
            </div>
            <div className="rounded-3xl border border-line bg-white p-7 md:p-8">
              <h3 className="font-display font-semibold text-xl text-ink">No obligation</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
                The call is free and there is no commitment. If we are not the right fit, we will say so and point you
                somewhere better.
              </p>
            </div>
          </aside>
        </div>
      </Section>
    </div>
  );
};

export default Consultation;
