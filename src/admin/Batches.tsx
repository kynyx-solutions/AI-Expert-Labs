import { Fragment, useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronDown, Mail, MessageCircle, Plus, Trash2, UserPlus } from "lucide-react";
import { api, type Batch, type BatchDetail, type BatchMember, type BatchStatus, type Enrollment, type Page, type Template } from "./lib/api";
import {
  Badge,
  Button,
  Card,
  CardTitle,
  EmptyState,
  ErrorNote,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  Spinner,
  StatCard,
  Tabs,
  Textarea,
  Toggle,
  formatDay,
  inr,
  todayIst,
  useAction,
  useToast,
} from "./ui";
import { BackLink, SearchBox, useListFilters } from "./Enquiries";

export const BATCH_STATUS: Record<BatchStatus, { label: string; style: string }> = {
  planned: { label: "Planned", style: "bg-sky-100 text-sky-800" },
  running: { label: "Running", style: "bg-emerald-100 text-emerald-800" },
  completed: { label: "Completed", style: "bg-slate-200 text-slate-700" },
  cancelled: { label: "Cancelled", style: "bg-rose-100 text-rose-700" },
};

const PAYMENT_MODES = ["UPI", "Cash", "Bank transfer", "Card", "Cheque", "Other"];

function Progress({ paid, due }: { paid: number; due: number }) {
  const pct = due > 0 ? Math.min(100, Math.round((paid / due) * 100)) : 0;
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200" role="img" aria-label={`${pct}% collected`}>
      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

/* ── List ─────────────────────────────────────────────────── */

export function BatchList() {
  const { params, set } = useListFilters();
  const navigate = useNavigate();
  const [data, setData] = useState<{ items: Batch[]; totals: { due: number; paid: number } } | null>(null);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const status = params.get("status") || "";
  const q = params.get("q") || "";

  useEffect(() => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (q) p.set("q", q);
    api<{ items: Batch[]; totals: { due: number; paid: number } }>(`/admin/batches?${p}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [status, q]);

  return (
    <>
      <PageHeader
        title="Batches & fees"
        subtitle="Plan batches, add enrolled learners and record what they pay."
        actions={
          <Button variant="brand" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> New batch
          </Button>
        }
      />
      {data && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard label="Fees collected" value={inr(data.totals.paid)} />
          <StatCard label="Outstanding" value={inr(Math.max(0, data.totals.due - data.totals.paid))} accent />
          <StatCard label="Batches running" value={data.items.filter((b) => b.status === "running").length} />
        </div>
      )}
      <Tabs
        value={status}
        onChange={(v) => set("status", v)}
        options={[{ value: "", label: "All" }, ...(Object.keys(BATCH_STATUS) as BatchStatus[]).map((s) => ({ value: s, label: BATCH_STATUS[s].label }))]}
      />
      <div className="mb-4 flex">
        <SearchBox value={q} placeholder="Search code, program, schedule…" onSearch={(v) => set("q", v)} />
      </div>
      <ErrorNote text={error} />
      {!data ? (
        <Spinner />
      ) : !data.items.length ? (
        <Card>
          <EmptyState
            title="No batches yet"
            text="Create a batch for a program, then add the learners who enrolled."
            action={<Button onClick={() => setAdding(true)}>New batch</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.items.map((b) => (
            <Link key={b._id} to={`/batches/${b._id}`}>
              <Card className="h-full p-5 transition hover:border-line-strong">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-orange-700">{b.code}</p>
                    <p className="mt-1 truncate font-display text-lg font-semibold text-ink">{b.program}</p>
                  </div>
                  <Badge {...BATCH_STATUS[b.status]} />
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  {b.startDate ? `Starts ${formatDay(b.startDate)}` : "Start date not set"} · {b.batchType} · {b.mode}
                  {b.schedule && ` · ${b.schedule}`}
                </p>
                <div className="mt-4 flex items-baseline justify-between text-sm">
                  <span className="text-slate-600">
                    {b.members}
                    {b.seats ? ` / ${b.seats}` : ""} learners
                  </span>
                  <span className="text-slate-600">
                    <span className="font-semibold text-ink">{inr(b.feesPaid)}</span> of {inr(b.feesDue)}
                  </span>
                </div>
                <div className="mt-2">
                  <Progress paid={b.feesPaid} due={b.feesDue} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
      {adding && <BatchForm onClose={() => setAdding(false)} onSaved={(b) => navigate(`/batches/${b._id}`)} />}
    </>
  );
}

function BatchForm({ batch, onClose, onSaved }: { batch?: BatchDetail; onClose: () => void; onSaved: (b: BatchDetail) => void }) {
  const [form, setForm] = useState({
    code: batch?.code || "",
    program: batch?.program || "",
    batchType: batch?.batchType || "Regular",
    mode: batch?.mode || "Offline",
    status: batch?.status || "planned",
    startDate: batch?.startDate || "",
    endDate: batch?.endDate || "",
    schedule: batch?.schedule || "",
    fee: batch?.fee?.toString() || "",
    seats: batch?.seats?.toString() || "",
    notes: batch?.notes || "",
  });
  const [programs, setPrograms] = useState<string[]>([]);
  const { busy, run } = useAction();
  const f = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (e: { target: { value: string } }) => setForm((x) => ({ ...x, [k]: e.target.value })),
  });

  // Suggest program names from recent enrollments.
  useEffect(() => {
    api<Page<Enrollment>>("/admin/enrollments?limit=200&requestType=program")
      .then((d) => setPrograms([...new Set(d.items.map((e) => e.program))].sort()))
      .catch(() => {});
  }, []);

  return (
    <Modal title={batch ? "Edit batch" : "New batch"} onClose={onClose} wide>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const out = await run(
            () => api<{ data: BatchDetail }>(batch ? `/admin/batches/${batch._id}` : "/admin/batches", { method: batch ? "PATCH" : "POST", body: form }),
            batch ? "Batch saved" : "Batch created"
          );
          if (out) onSaved(out.data);
        }}
      >
        <Field label="Batch code" hint="Short and unique, e.g. AIF-JAN27">
          <Input required autoFocus={!batch} {...f("code")} className="uppercase" />
        </Field>
        <Field label="Program">
          <Input required list="program-options" {...f("program")} />
          <datalist id="program-options">
            {programs.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </Field>
        <Field label="Batch">
          <Select {...f("batchType")}>
            <option>Regular</option>
            <option>Weekend</option>
          </Select>
        </Field>
        <Field label="Mode">
          <Select {...f("mode")}>
            <option>Offline</option>
            <option>Online</option>
            <option>Hybrid</option>
          </Select>
        </Field>
        <Field label="Starts">
          <Input type="date" {...f("startDate")} />
        </Field>
        <Field label="Ends">
          <Input type="date" {...f("endDate")} />
        </Field>
        <Field label="Schedule">
          <Input placeholder="Sat & Sun, 10 am – 1 pm" {...f("schedule")} />
        </Field>
        <Field label="Status">
          <Select {...f("status")}>
            {(Object.keys(BATCH_STATUS) as BatchStatus[]).map((s) => (
              <option key={s} value={s}>
                {BATCH_STATUS[s].label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Fee per learner (₹)" hint="New members get this fee; you can change it per person.">
          <Input type="number" min="0" {...f("fee")} />
        </Field>
        <Field label="Seats">
          <Input type="number" min="1" {...f("seats")} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Notes">
            <Textarea rows={3} {...f("notes")} />
          </Field>
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save batch"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* ── Detail ───────────────────────────────────────────────── */

export function BatchDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [b, setB] = useState<BatchDetail | null>(null);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"edit" | "add" | "email" | null>(null);
  const [paying, setPaying] = useState<BatchMember | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(() => {
    api<{ data: BatchDetail }>(`/admin/batches/${id}`)
      .then(({ data }) => setB(data))
      .catch((e) => setError(e.message));
  }, [id]);
  useEffect(load, [load]);

  if (error) return <ErrorNote text={error} />;
  if (!b) return <Spinner />;

  const call = async (path: string, method: string, body?: unknown, ok?: string) => {
    try {
      const { data } = await api<{ data: BatchDetail }>(`/admin/batches/${b._id}${path}`, { method, body });
      setB(data);
      if (ok) toast(ok);
    } catch (e) {
      toast((e as Error).message, true);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete batch ${b.code}? Members and their payment records in this batch are deleted too.`)) return;
    try {
      await api(`/admin/batches/${b._id}`, { method: "DELETE" });
      toast("Batch deleted");
      navigate("/batches", { replace: true });
    } catch (e) {
      toast((e as Error).message, true);
    }
  };

  const outstanding = Math.max(0, b.feesDue - b.feesPaid);

  return (
    <>
      <BackLink to="/batches" label="Batches & fees" />
      <PageHeader
        eyebrow={`${b.code} · ${b.batchType} · ${b.mode}`}
        title={b.program}
        subtitle={[
          b.startDate ? `${formatDay(b.startDate)}${b.endDate ? ` – ${formatDay(b.endDate)}` : ""}` : "Dates not set",
          b.schedule,
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          <>
            <Button variant="secondary" onClick={() => setModal("edit")}>
              Edit
            </Button>
            <Button variant="secondary" onClick={() => setModal("email")} disabled={!b.memberList.length}>
              <Mail className="h-4 w-4" aria-hidden="true" /> Email batch
            </Button>
            <Button variant="brand" onClick={() => setModal("add")}>
              <UserPlus className="h-4 w-4" aria-hidden="true" /> Add learners
            </Button>
          </>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <StatCard label="Status" value={<Badge {...BATCH_STATUS[b.status]} />} />
        <StatCard label="Learners" value={`${b.members}${b.seats ? ` / ${b.seats}` : ""}`} />
        <StatCard label="Collected" value={inr(b.feesPaid)} note={`of ${inr(b.feesDue)}`} />
        <StatCard label="Outstanding" value={inr(outstanding)} accent={outstanding > 0} />
      </div>

      <Card>
        <CardTitle>Learners</CardTitle>
        {!b.memberList.length ? (
          <EmptyState
            title="No learners in this batch"
            text="Add learners from the enrollments received on the website."
            action={<Button onClick={() => setModal("add")}>Add learners</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-[0.08em] text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Learner</th>
                  <th className="px-5 py-3 font-semibold">Fee</th>
                  <th className="px-5 py-3 font-semibold">Paid</th>
                  <th className="px-5 py-3 font-semibold">Balance</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {b.memberList.map((m) => {
                  const balance = Math.max(0, m.fee - m.paid);
                  return (
                    <Fragment key={m.id}>
                      <tr className="border-b border-line">
                        <td className="px-5 py-3">
                          <Link to={`/enrollments/${m.enrollmentUuid}`} className="font-semibold text-ink hover:underline">
                            {m.name}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {m.enrollmentId} · {m.phone}
                          </p>
                        </td>
                        <td className="px-5 py-3">
                          <FeeInput member={m} onSave={(fee) => call(`/members/${m.id}`, "PATCH", { fee }, "Fee updated")} />
                        </td>
                        <td className="px-5 py-3">
                          <button
                            onClick={() => setOpen(open === m.id ? null : m.id)}
                            className="inline-flex items-center gap-1 text-ink hover:text-orange-700"
                            aria-expanded={open === m.id}
                          >
                            {inr(m.paid)}
                            {m.payments.length > 0 && <ChevronDown className={`h-3.5 w-3.5 transition ${open === m.id ? "rotate-180" : ""}`} aria-hidden="true" />}
                          </button>
                        </td>
                        <td className="px-5 py-3">
                          {balance > 0 ? <span className="font-semibold text-red-700">{inr(balance)}</span> : <Badge label="Paid" style="bg-emerald-100 text-emerald-800" />}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-1">
                            <Button className="!px-3 !py-1.5" onClick={() => setPaying(m)}>
                              Record payment
                            </Button>
                            <Link to={`/messages/new?memberId=${m.id}&channel=whatsapp&template=Fee%20reminder`} title="WhatsApp reminder">
                              <Button variant="secondary" className="!px-2.5 !py-1.5" aria-label={`WhatsApp ${m.name}`}>
                                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                              </Button>
                            </Link>
                            <Button
                              variant="secondary"
                              className="!px-2.5 !py-1.5"
                              aria-label={`Remove ${m.name}`}
                              onClick={() =>
                                window.confirm(`Remove ${m.name} from ${b.code}? Their payments in this batch are deleted.`) &&
                                call(`/members/${m.id}`, "DELETE", undefined, "Removed from batch")
                              }
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                      {open === m.id && m.payments.length > 0 && (
                        <tr className="border-b border-line bg-slate-50">
                          <td colSpan={5} className="px-5 py-3">
                            <ul className="space-y-1.5">
                              {m.payments.map((p) => (
                                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                                  <span className="w-24 text-slate-500">{formatDay(p.date)}</span>
                                  <span className="w-24 font-semibold text-ink">{inr(p.amount)}</span>
                                  <span className="text-slate-600">{p.mode}</span>
                                  {p.reference && <span className="font-mono text-xs text-slate-500">{p.reference}</span>}
                                  {p.note && <span className="text-slate-500">{p.note}</span>}
                                  <button
                                    className="ml-auto text-xs font-medium text-red-700 hover:underline"
                                    onClick={() =>
                                      window.confirm(`Delete this ${inr(p.amount)} payment?`) &&
                                      call(`/members/${m.id}/payments/${p.id}`, "DELETE", undefined, "Payment deleted")
                                    }
                                  >
                                    Delete
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {b.notes && (
        <Card className="mt-6 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">Notes</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{b.notes}</p>
        </Card>
      )}
      <button onClick={remove} className="mt-6 flex items-center gap-2 text-sm font-medium text-red-700 hover:underline">
        <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete batch
      </button>

      {modal === "edit" && (
        <BatchForm
          batch={b}
          onClose={() => setModal(null)}
          onSaved={(d) => {
            setB(d);
            setModal(null);
          }}
        />
      )}
      {modal === "add" && (
        <AddMembers
          batch={b}
          onClose={() => setModal(null)}
          onAdded={(d) => {
            setB(d);
            setModal(null);
          }}
        />
      )}
      {modal === "email" && <EmailBatch batch={b} onClose={() => setModal(null)} />}
      {paying && (
        <PaymentForm
          member={paying}
          onClose={() => setPaying(null)}
          onSave={async (body) => {
            await call(`/members/${paying.id}/payments`, "POST", body, `Payment recorded for ${paying.name}`);
            setPaying(null);
          }}
        />
      )}
    </>
  );
}

function FeeInput({ member, onSave }: { member: BatchMember; onSave: (fee: string) => void }) {
  const [v, setV] = useState(String(member.fee));
  useEffect(() => setV(String(member.fee)), [member.fee]);
  return (
    <Input
      type="number"
      min="0"
      aria-label={`Fee for ${member.name}`}
      value={v}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => v !== String(member.fee) && onSave(v)}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      className="!w-28 !py-1.5"
    />
  );
}

function PaymentForm({ member, onClose, onSave }: { member: BatchMember; onClose: () => void; onSave: (b: Record<string, string>) => Promise<void> }) {
  const balance = Math.max(0, member.fee - member.paid);
  const [form, setForm] = useState({ amount: balance ? String(balance) : "", date: todayIst(), mode: "UPI", reference: "", note: "" });
  const [busy, setBusy] = useState(false);
  const f = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (e: { target: { value: string } }) => setForm((x) => ({ ...x, [k]: e.target.value })),
  });
  return (
    <Modal title={`Payment from ${member.name}`} onClose={onClose}>
      <p className="mb-4 text-sm text-slate-600">
        Fee {inr(member.fee)} · paid {inr(member.paid)} · balance <span className="font-semibold text-ink">{inr(balance)}</span>
      </p>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          await onSave(form);
          setBusy(false);
        }}
      >
        <Field label="Amount (₹)">
          <Input required type="number" min="1" step="any" autoFocus {...f("amount")} />
        </Field>
        <Field label="Date">
          <Input required type="date" max={todayIst()} {...f("date")} />
        </Field>
        <Field label="Mode">
          <Select {...f("mode")}>
            {PAYMENT_MODES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </Select>
        </Field>
        <Field label="Reference" hint="UPI / UTR / receipt no.">
          <Input {...f("reference")} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Note">
            <Input {...f("note")} />
          </Field>
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Record payment"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function AddMembers({ batch, onClose, onAdded }: { batch: BatchDetail; onClose: () => void; onAdded: (b: BatchDetail) => void }) {
  const [q, setQ] = useState("");
  const [list, setList] = useState<Enrollment[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const { busy, run } = useAction();
  const inBatch = new Set(batch.memberList.map((m) => m.enrollmentUuid));

  useEffect(() => {
    const t = setTimeout(() => {
      const p = new URLSearchParams({ limit: "50", requestType: "program" });
      if (q.trim()) p.set("q", q.trim());
      else p.set("q", batch.program);
      api<Page<Enrollment>>(`/admin/enrollments?${p}`)
        .then((d) => setList(d.items.filter((e) => e.status !== "cancelled")))
        .catch(() => setList([]));
    }, 250);
    return () => clearTimeout(t);
  }, [q, batch.program]);

  const toggle = (id: string) =>
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <Modal title={`Add learners to ${batch.code}`} onClose={onClose} wide>
      <Input type="search" autoFocus placeholder={`Search enrollments (showing "${batch.program}")`} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="mt-3 max-h-80 overflow-y-auto rounded-lg border border-line">
        {!list ? (
          <Spinner />
        ) : !list.length ? (
          <p className="p-6 text-center text-sm text-slate-500">No enrollments match. Search by name, email or enrollment ID.</p>
        ) : (
          list.map((e) => {
            const already = inBatch.has(e._id);
            return (
              <label key={e._id} className={`flex items-center gap-3 border-b border-line px-4 py-3 last:border-0 ${already ? "opacity-50" : "cursor-pointer hover:bg-slate-50"}`}>
                <input type="checkbox" disabled={already} checked={already || picked.has(e._id)} onChange={() => toggle(e._id)} className="h-4 w-4 accent-orange-600" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{e.name}</span>
                  <span className="block truncate text-xs text-slate-500">
                    {e.enrollmentId} · {e.program} · {e.batchType}
                  </span>
                </span>
                {already && <span className="text-xs text-slate-500">In batch</span>}
              </label>
            );
          })
        )}
      </div>
      <p className="mt-3 text-xs text-slate-500">They are added with the batch fee ({inr(batch.fee)}) and their enrollment is marked confirmed.</p>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          disabled={busy || !picked.size}
          onClick={async () => {
            const out = await run(
              () => api<{ data: BatchDetail }>(`/admin/batches/${batch._id}/members`, { method: "POST", body: { enrollmentIds: [...picked] } }),
              `${picked.size} added to ${batch.code}`
            );
            if (out) onAdded(out.data);
          }}
        >
          Add {picked.size || ""} learner{picked.size === 1 ? "" : "s"}
        </Button>
      </div>
    </Modal>
  );
}

function EmailBatch({ batch, onClose }: { batch: BatchDetail; onClose: () => void }) {
  const toast = useToast();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [form, setForm] = useState({ subject: "", body: "", templateId: "" });
  const [onlyWithBalance, setOnlyWithBalance] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ data: Template[] }>("/admin/templates")
      .then(({ data }) => setTemplates(data.filter((t) => t.channel === "email")))
      .catch(() => {});
  }, []);

  const count = onlyWithBalance ? batch.memberList.filter((m) => m.fee > m.paid).length : batch.memberList.length;

  return (
    <Modal title={`Email everyone in ${batch.code}`} onClose={onClose} wide>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!window.confirm(`Send this email to ${count} learner${count === 1 ? "" : "s"}?`)) return;
          setBusy(true);
          try {
            const { data } = await api<{ data: { sent: number; failed: number; errors: string[] } }>(`/admin/batches/${batch._id}/message`, {
              method: "POST",
              body: { ...form, onlyWithBalance },
            });
            toast(data.failed ? `${data.sent} sent, ${data.failed} failed: ${data.errors[0]}` : `Sent to ${data.sent} learners`, data.failed > 0);
            if (!data.failed) onClose();
          } catch (err) {
            toast((err as Error).message, true);
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field label="Start from a template">
          <Select
            value={form.templateId}
            onChange={(e) => {
              const t = templates.find((x) => x._id === e.target.value);
              setForm(t ? { subject: t.subject, body: t.body, templateId: t._id } : { ...form, templateId: "" });
            }}
          >
            <option value="">Write my own</option>
            {templates.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Subject">
          <Input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        </Field>
        <Field label="Message" hint="{{name}}, {{balance}}, {{batchStart}} and other placeholders are filled in for each learner.">
          <Textarea required rows={8} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        </Field>
        <Toggle checked={onlyWithBalance} onChange={setOnlyWithBalance} label="Only learners with a balance due" />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy || !count}>
            {busy ? "Sending…" : `Send to ${count}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
