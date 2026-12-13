import { useCallback, useEffect, useState, type DragEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarClock, Plus } from "lucide-react";
import { api, type Page, type Submission, type SubmissionStatus } from "./lib/api";
import {
  Button,
  CATEGORY_LABEL,
  Card,
  ErrorNote,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  Spinner,
  SUBMISSION_STATUS,
  Textarea,
  Toggle,
  categoryOf,
  formatDay,
  inr,
  timeAgo,
  todayIst,
  useAction,
  useToast,
} from "./ui";
import { SearchBox, useListFilters } from "./Enquiries";

type Pipeline = Record<SubmissionStatus, { count: number; value: number }>;

const STAGES: SubmissionStatus[] = ["new", "contacted", "qualified", "proposal", "won", "lost"];

/** Board of website enquiries and hand-added leads, one column per stage. */
export function LeadsBoard() {
  const { params, set } = useListFilters();
  const toast = useToast();
  const [items, setItems] = useState<Submission[] | null>(null);
  const [pipeline, setPipeline] = useState<Pipeline | null>(null);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [dragOver, setDragOver] = useState<SubmissionStatus | null>(null);
  const showSpam = params.get("spam") === "1";
  const dueOnly = params.get("followUp") === "due";
  const q = params.get("q") || "";

  const load = useCallback(() => {
    const p = new URLSearchParams({ limit: "200" });
    if (q) p.set("q", q);
    if (dueOnly) p.set("followUp", "due");
    Promise.all([api<Page<Submission>>(`/admin/submissions?${p}`), api<{ data: Pipeline }>("/admin/pipeline")])
      .then(([list, pipe]) => {
        setItems(list.items);
        setPipeline(pipe.data);
        setError("");
      })
      .catch((e) => setError(e.message));
  }, [q, dueOnly]);

  useEffect(load, [load]);

  const move = async (id: string, status: SubmissionStatus) => {
    const before = items;
    const lead = items?.find((x) => x._id === id);
    if (!lead || lead.status === status) return;
    setItems((list) => list?.map((x) => (x._id === id ? { ...x, status } : x)) ?? null);
    try {
      await api(`/admin/submissions/${id}`, { method: "PATCH", body: { status } });
      toast(`${lead.name} → ${SUBMISSION_STATUS[status].label}`);
      api<{ data: Pipeline }>("/admin/pipeline").then(({ data }) => setPipeline(data)).catch(() => {});
    } catch (e) {
      setItems(before);
      toast((e as Error).message, true);
    }
  };

  const onDrop = (status: SubmissionStatus) => (e: DragEvent) => {
    e.preventDefault();
    setDragOver(null);
    const id = e.dataTransfer.getData("text/plain");
    if (id) move(id, status);
  };

  const columns = showSpam ? [...STAGES, "spam" as const] : STAGES;
  const today = todayIst();
  const openValue = pipeline ? (["new", "contacted", "qualified", "proposal"] as const).reduce((n, s) => n + pipeline[s].value, 0) : 0;

  return (
    <>
      <PageHeader
        title="Leads"
        subtitle={
          pipeline
            ? `${inr(openValue)} in open deals · ${inr(pipeline.won.value)} won. Drag a card to move it to another stage.`
            : "Every enquiry from the website, plus leads you add."
        }
        actions={
          <Button variant="brand" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add lead
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <Toggle checked={dueOnly} onChange={(v) => set("followUp", v ? "due" : "")} label="Follow-ups due" />
        <Toggle checked={showSpam} onChange={(v) => set("spam", v ? "1" : "")} label="Show spam" />
        <SearchBox value={q} placeholder="Search name, company, message…" onSearch={(v) => set("q", v)} />
      </div>

      <ErrorNote text={error} />
      {!items ? (
        <Spinner />
      ) : (
        <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8">
          <div className="flex min-w-max gap-4">
            {columns.map((stage) => {
              const cards = items.filter((x) => x.status === stage);
              const stat = pipeline?.[stage];
              return (
                <section
                  key={stage}
                  aria-label={SUBMISSION_STATUS[stage].label}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(stage);
                  }}
                  onDragLeave={() => setDragOver((s) => (s === stage ? null : s))}
                  onDrop={onDrop(stage)}
                  className={`flex w-72 shrink-0 flex-col rounded-2xl border p-3 transition ${
                    dragOver === stage ? "border-orange-400 bg-orange-50" : "border-line bg-admin-muted"
                  }`}
                >
                  <header className="mb-3 flex items-baseline justify-between px-1">
                    <h2 className="text-sm font-semibold text-ink">
                      {SUBMISSION_STATUS[stage].label} <span className="font-normal text-slate-500">{stat?.count ?? cards.length}</span>
                    </h2>
                    {stat && stat.value > 0 && <span className="text-xs font-medium text-slate-600">{inr(stat.value)}</span>}
                  </header>
                  <div className="flex min-h-24 flex-col gap-2">
                    {cards.map((lead) => (
                      <LeadCard key={lead._id} lead={lead} today={today} onMove={move} />
                    ))}
                    {!cards.length && <p className="px-1 py-6 text-center text-xs text-slate-400">Drop a lead here</p>}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {adding && (
        <AddLead
          onClose={() => setAdding(false)}
          onAdded={() => {
            setAdding(false);
            load();
          }}
        />
      )}
    </>
  );
}

function LeadCard({ lead, today, onMove }: { lead: Submission; today: string; onMove: (id: string, s: SubmissionStatus) => void }) {
  const overdue = lead.followUpOn && lead.followUpOn <= today && !["won", "lost", "spam"].includes(lead.status);
  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", lead._id);
        e.dataTransfer.effectAllowed = "move";
      }}
      className="cursor-grab rounded-xl border border-line bg-white p-3 shadow-sm transition hover:border-line-strong active:cursor-grabbing"
    >
      <Link to={`/enquiries/${lead._id}`} className="block">
        <p className="truncate font-semibold text-ink">{lead.name}</p>
        {lead.company && <p className="truncate text-sm text-slate-600">{lead.company}</p>}
        <p className="mt-1 line-clamp-2 text-sm text-slate-600">{lead.nextAction || lead.subject || lead.message || "—"}</p>
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
        <span>{CATEGORY_LABEL[categoryOf(lead)]}</span>
        {lead.value ? <span className="font-semibold text-ink">{inr(lead.value)}</span> : null}
        {lead.followUpOn && (
          <span className={`inline-flex items-center gap-1 ${overdue ? "font-semibold text-red-700" : ""}`}>
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDay(lead.followUpOn)}
          </span>
        )}
        <span className="ml-auto">{timeAgo(lead.createdAt)}</span>
      </div>
      {/* Phones can't drag: pick the stage instead. */}
      <Select
        aria-label={`Stage for ${lead.name}`}
        value={lead.status}
        onChange={(e) => onMove(lead._id, e.target.value as SubmissionStatus)}
        className="mt-2 !py-1.5 text-xs lg:hidden"
      >
        {(Object.keys(SUBMISSION_STATUS) as SubmissionStatus[]).map((s) => (
          <option key={s} value={s}>
            {SUBMISSION_STATUS[s].label}
          </option>
        ))}
      </Select>
    </article>
  );
}

const EMPTY_LEAD = { name: "", email: "", phone: "", company: "", subject: "", message: "", value: "", followUpOn: "", nextAction: "", source: "" };

export function AddLead({ onClose, onAdded }: { onClose: () => void; onAdded: (lead: Submission) => void }) {
  const [form, setForm] = useState(EMPTY_LEAD);
  const { busy, run } = useAction();
  const navigate = useNavigate();
  const f = (k: keyof typeof EMPTY_LEAD) => ({
    value: form[k],
    onChange: (e: { target: { value: string } }) => setForm((x) => ({ ...x, [k]: e.target.value })),
  });

  return (
    <Modal title="Add a lead" onClose={onClose} wide>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const out = await run(() => api<{ data: Submission }>("/admin/submissions", { method: "POST", body: form }), "Lead added");
          if (out) {
            onAdded(out.data);
            if ((e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "open") navigate(`/enquiries/${out.data._id}`);
          }
        }}
      >
        <Field label="Name">
          <Input required autoFocus {...f("name")} />
        </Field>
        <Field label="Company / institute">
          <Input {...f("company")} />
        </Field>
        <Field label="Email">
          <Input type="email" {...f("email")} />
        </Field>
        <Field label="Phone / WhatsApp" hint="Email or phone is needed.">
          <Input type="tel" {...f("phone")} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="What they need">
            <Input placeholder="AI training for 40 teachers" {...f("subject")} />
          </Field>
        </div>
        <Field label="Deal value (₹)">
          <Input type="number" min="0" step="1" {...f("value")} />
        </Field>
        <Field label="Where it came from">
          <Input placeholder="Referral, phone call, event…" {...f("source")} />
        </Field>
        <Field label="Next action">
          <Input placeholder="Send the proposal" {...f("nextAction")} />
        </Field>
        <Field label="Follow up on">
          <Input type="date" {...f("followUpOn")} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Notes from the conversation">
            <Textarea rows={3} {...f("message")} />
          </Field>
        </div>
        <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" value="open" variant="secondary" disabled={busy}>
            Add and open
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Adding…" : "Add lead"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/** Next action, follow-up date and deal value for one lead (shown on the enquiry page). */
export function DealPanel({ lead, onSaved }: { lead: Submission; onSaved: (s: Submission) => void }) {
  const [form, setForm] = useState({ nextAction: lead.nextAction || "", followUpOn: lead.followUpOn || "", value: lead.value?.toString() || "" });
  const { busy, run } = useAction();
  useEffect(() => setForm({ nextAction: lead.nextAction || "", followUpOn: lead.followUpOn || "", value: lead.value?.toString() || "" }), [lead]);
  const changed =
    form.nextAction !== (lead.nextAction || "") || form.followUpOn !== (lead.followUpOn || "") || form.value !== (lead.value?.toString() || "");

  return (
    <Card>
      <div className="border-b border-line px-5 py-4">
        <h2 className="font-display text-lg font-semibold text-ink">Deal</h2>
      </div>
      <form
        className="space-y-4 p-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const out = await run(() => api<{ data: Submission }>(`/admin/submissions/${lead._id}`, { method: "PATCH", body: form }), "Deal saved");
          if (out) onSaved(out.data);
        }}
      >
        <Field label="Next action">
          <Input value={form.nextAction} maxLength={300} placeholder="Send the proposal" onChange={(e) => setForm({ ...form, nextAction: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Follow up on">
            <Input type="date" value={form.followUpOn} onChange={(e) => setForm({ ...form, followUpOn: e.target.value })} />
          </Field>
          <Field label="Value (₹)">
            <Input type="number" min="0" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
          </Field>
        </div>
        <Button type="submit" className="w-full" disabled={busy || !changed}>
          {busy ? "Saving…" : "Save deal"}
        </Button>
      </form>
    </Card>
  );
}
