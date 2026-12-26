import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type ReactNode,
} from "react";
import type { Category, EnrollmentStatus, Submission, SubmissionStatus } from "./lib/api";

/* ── Buttons & fields ─────────────────────────────────────── */

type Variant = "primary" | "secondary" | "danger" | "ghost" | "brand";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-navy text-white hover:bg-slate-800",
  brand: "bg-orange-500 text-white hover:bg-orange-600",
  secondary: "bg-white border border-line-strong text-ink hover:border-slate-400",
  danger: "bg-white border border-red-200 text-red-700 hover:bg-red-50",
  ghost: "text-orange-700 hover:bg-orange-50",
};

export function Button({ variant = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
    />
  );
}

const fieldClass =
  "w-full rounded-lg border border-line-strong bg-white px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-500/20";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export const Input = (props: ComponentProps<"input">) => <input {...props} className={`${fieldClass} ${props.className ?? ""}`} />;
export const Textarea = (props: ComponentProps<"textarea">) => (
  <textarea {...props} className={`${fieldClass} ${props.className ?? ""}`} />
);
export const Select = (props: ComponentProps<"select">) => <select {...props} className={`${fieldClass} ${props.className ?? ""}`} />;

/* ── Layout pieces ────────────────────────────────────────── */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-white ${className}`}>{children}</div>;
}

export function PageHeader({ title, eyebrow, subtitle, actions }: { title: string; eyebrow?: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-sm text-slate-500">{eyebrow}</p>}
        <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] text-ink sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function CardTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
      <h2 className="font-display text-lg font-semibold text-ink">{children}</h2>
      {action && <div className="text-sm font-medium text-orange-700">{action}</div>}
    </div>
  );
}

export function StatCard({ label, value, note, accent }: { label: string; value: ReactNode; note?: ReactNode; accent?: boolean }) {
  return (
    <Card className={`h-full p-5 transition hover:border-line-strong ${accent ? "border-l-4 !border-l-orange-500" : ""}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <p className="mt-2 font-display text-4xl font-semibold leading-none text-ink">{value}</p>
      {note && <p className="mt-2 text-sm text-slate-500">{note}</p>}
    </Card>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return <p className="py-10 text-center text-sm text-slate-500">{label}</p>;
}

export function ErrorNote({ text }: { text: string }) {
  return text ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{text}</p> : null;
}

export function Pagination({ page, limit, total, onPage }: { page: number; limit: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (total === 0) return null;
  const from = (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm text-slate-600">
      <span>
        {from}–{to} of {total}
      </span>
      <div className="flex gap-2">
        <Button variant="secondary" className="!px-3 !py-1.5" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </Button>
        <Button variant="secondary" className="!px-3 !py-1.5" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}

/** Underlined tabs used above lists, e.g. All · Contact · Consultation. */
export function Tabs<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string; count?: number }[]; onChange: (v: T) => void }) {
  return (
    <div className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition ${
            value === o.value ? "border-orange-500 text-ink" : "border-transparent text-slate-500 hover:text-ink"
          }`}
        >
          {o.label}
          {o.count ? <span className="ml-1.5 rounded-full bg-orange-100 px-1.5 py-0.5 text-xs font-semibold text-orange-700">{o.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

/* ── Status badges ────────────────────────────────────────── */

export const SUBMISSION_STATUS: Record<SubmissionStatus, { label: string; style: string }> = {
  new: { label: "New", style: "bg-orange-100 text-orange-800" },
  contacted: { label: "Contacted", style: "bg-sky-100 text-sky-800" },
  qualified: { label: "Qualified", style: "bg-violet-100 text-violet-800" },
  proposal: { label: "Proposal sent", style: "bg-amber-100 text-amber-800" },
  won: { label: "Won", style: "bg-emerald-100 text-emerald-800" },
  lost: { label: "Lost", style: "bg-slate-200 text-slate-700" },
  spam: { label: "Spam", style: "bg-rose-100 text-rose-700" },
};

export const ENROLLMENT_STATUS: Record<EnrollmentStatus, { label: string; style: string }> = {
  new: { label: "New", style: "bg-orange-100 text-orange-800" },
  contacted: { label: "Contacted", style: "bg-sky-100 text-sky-800" },
  confirmed: { label: "Confirmed", style: "bg-emerald-100 text-emerald-800" },
  cancelled: { label: "Cancelled", style: "bg-slate-200 text-slate-700" },
};

export function Badge({ label, style }: { label: string; style: string }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}>{label}</span>;
}

export const SubmissionBadge = ({ status }: { status: SubmissionStatus }) => <Badge {...(SUBMISSION_STATUS[status] ?? SUBMISSION_STATUS.new)} />;
export const EnrollmentBadge = ({ status }: { status: EnrollmentStatus }) => <Badge {...(ENROLLMENT_STATUS[status] ?? ENROLLMENT_STATUS.new)} />;

/* ── Form labels ──────────────────────────────────────────── */

export const CATEGORY_LABEL: Record<Category, string> = {
  contact: "Contact form",
  consultation: "Free consultation",
  callback: "Book-a-call popup",
  assistant: "Xpert chat",
  enquiry: "Academy enquiry",
  manual: "Added by admin",
};

/** Which dashboard group a website submission belongs to (mirrors the server). */
export const categoryOf = (s: Pick<Submission, "formType" | "source">): Category =>
  s.formType === "manual"
    ? "manual"
    : s.formType === "contact"
    ? "contact"
    : s.formType === "free-consultation"
      ? "callback"
      : s.source === "consultation-page"
        ? "consultation"
        : s.source === "xpert-assistant"
          ? "assistant"
          : "enquiry";

const PAGE_LABEL: Record<string, string> = {
  "contact-page": "Contact page",
  "consultation-page": "Consultation page",
  "navbar-popup": "Navbar popup",
  "xpert-assistant": "Xpert chat",
  "corporate-page": "Corporate training",
  "institute-page": "Institutes & colleges",
  "industries-page": "Industry programs",
  "internships-page": "Internships",
  "school-page": "School programs",
};

export const pageLabel = (source?: string) => (source ? PAGE_LABEL[source] || source.replace(/-/g, " ") : "—");

/* ── Toasts ───────────────────────────────────────────────── */

type Toast = { id: number; text: string; error?: boolean };
const ToastContext = createContext<(text: string, error?: boolean) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const show = useCallback((text: string, error = false) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, error }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${t.error ? "bg-red-600 text-white" : "bg-navy text-white"}`}>
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

/* ── Formatting & contact links ───────────────────────────── */

export const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "—";

export const formatDay = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

export const timeAgo = (iso: string) => {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  const days = Math.round(hrs / 24);
  return days < 30 ? `${days} d ago` : formatDay(iso);
};

/** wa.me number: digits only, with India's 91 added to 10-digit numbers. */
export const whatsappNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
};

export function ContactActions({ phone, email }: { phone?: string; email?: string | null }) {
  return (
    <div className="flex flex-wrap gap-2">
      {phone && (
        <>
          <a href={`tel:${phone.replace(/\s/g, "")}`}>
            <Button variant="secondary" className="!py-2">
              Call
            </Button>
          </a>
          <a href={`https://wa.me/${whatsappNumber(phone)}`} target="_blank" rel="noreferrer">
            <Button className="!bg-[#1F7A43] !py-2 hover:!bg-[#196638]">WhatsApp</Button>
          </a>
        </>
      )}
      {email && (
        <a href={`mailto:${email}`}>
          <Button variant="secondary" className="!py-2">
            Email
          </Button>
        </a>
      )}
    </div>
  );
}

/** A labelled value in a detail panel. */
export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">{label}</dt>
      <dd className="mt-1 break-words text-[15px] text-ink">{children || "—"}</dd>
    </div>
  );
}

/* ── Money, modal, empty state, toggle ─────────────────────── */

/** ₹12,000 — rupees with Indian digit grouping. */
export const inr = (n?: number | null) => (n === null || n === undefined ? "—" : `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`);

/** Today in India as YYYY-MM-DD, for date inputs and "due" checks. */
export const todayIst = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:items-center" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className={`w-full ${wide ? "max-w-3xl" : "max-w-lg"} rounded-2xl bg-white shadow-xl`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-ink">
            ✕
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="px-6 py-14 text-center">
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-ink">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-orange-500" : "bg-slate-300"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
      {label}
    </label>
  );
}

/** Runs an async action with a busy flag and a toast for errors. */
export function useAction() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = useCallback(
    async <T,>(fn: () => Promise<T>, success?: string): Promise<T | undefined> => {
      setBusy(true);
      try {
        const out = await fn();
        if (success) toast(success);
        return out;
      } catch (e) {
        toast((e as Error).message, true);
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [toast]
  );
  return { busy, run };
}
