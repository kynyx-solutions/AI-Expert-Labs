import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Download, MessageSquare, Trash2, UserRound } from "lucide-react";
import { DealPanel } from "./Leads";
import { api, downloadCsv, type Category, type Page, type Submission, type SubmissionStatus } from "./lib/api";
import {
  Button,
  CATEGORY_LABEL,
  Card,
  CardTitle,
  ContactActions,
  Detail,
  ErrorNote,
  Input,
  PageHeader,
  Pagination,
  Select,
  Spinner,
  SUBMISSION_STATUS,
  SubmissionBadge,
  Tabs,
  Textarea,
  categoryOf,
  formatDate,
  pageLabel,
  timeAgo,
  useToast,
} from "./ui";

const FILTER_KEYS = ["category", "status", "q", "from", "to"] as const;

/** Shared URL-driven filters for the list pages. */
export function useListFilters() {
  const [params, setParams] = useSearchParams();
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
  };
  return { params, set, page: Math.max(1, Number(params.get("page")) || 1) };
}

export function DateFilters({ from, to, onChange }: { from: string; to: string; onChange: (key: "from" | "to", v: string) => void }) {
  return (
    <>
      <label className="flex items-center gap-2 text-sm text-slate-600">
        From
        <Input type="date" value={from} onChange={(e) => onChange("from", e.target.value)} className="!w-40 !py-2" />
      </label>
      <label className="flex items-center gap-2 text-sm text-slate-600">
        To
        <Input type="date" value={to} onChange={(e) => onChange("to", e.target.value)} className="!w-40 !py-2" />
      </label>
    </>
  );
}

export function SearchBox({ value, placeholder, onSearch }: { value: string; placeholder: string; onSearch: (q: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(text.trim());
      }}
      className="w-full sm:ml-auto sm:w-72"
    >
      <Input type="search" placeholder={placeholder} aria-label={placeholder} value={text} onChange={(e) => setText(e.target.value)} className="!py-2" />
    </form>
  );
}

/* ── List ─────────────────────────────────────────────────── */

export function EnquiryList() {
  const { params, set, page } = useListFilters();
  const navigate = useNavigate();
  const toast = useToast();
  const [data, setData] = useState<Page<Submission> | null>(null);
  const [error, setError] = useState("");
  const category = (params.get("category") || "") as Category | "";

  const query = useCallback(() => {
    const q = new URLSearchParams();
    FILTER_KEYS.forEach((k) => params.get(k) && q.set(k, params.get(k)!));
    return q;
  }, [params]);

  useEffect(() => {
    const q = query();
    q.set("page", String(page));
    setData(null);
    api<Page<Submission>>(`/admin/submissions?${q}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [query, page]);

  const exportCsv = () => downloadCsv("submissions", query()).catch((e) => toast(e.message, true));

  return (
    <>
      <PageHeader
        eyebrow="Website forms"
        title="Enquiries"
        subtitle="Contact form, consultation requests, the book-a-call popup, Xpert chat and academy enquiries."
        actions={
          <Button variant="secondary" onClick={exportCsv}>
            <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
          </Button>
        }
      />

      <Tabs
        value={category}
        onChange={(v) => set("category", v)}
        options={[
          { value: "", label: "All" },
          ...(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => ({ value: c, label: CATEGORY_LABEL[c] })),
        ]}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Status
          <Select value={params.get("status") || ""} onChange={(e) => set("status", e.target.value)} className="!w-36 !py-2">
            <option value="">All</option>
            {(Object.keys(SUBMISSION_STATUS) as SubmissionStatus[]).map((s) => (
              <option key={s} value={s}>
                {SUBMISSION_STATUS[s].label}
              </option>
            ))}
          </Select>
        </label>
        <DateFilters from={params.get("from") || ""} to={params.get("to") || ""} onChange={set} />
        <SearchBox value={params.get("q") || ""} placeholder="Search name, email, phone or message" onSearch={(q) => set("q", q)} />
      </div>

      <ErrorNote text={error} />
      <Card className="overflow-hidden">
        {!data ? (
          <Spinner />
        ) : data.items.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">No enquiries match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-[0.1em] text-slate-500">
                <tr className="border-b border-line">
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Form</th>
                  <th className="px-5 py-3 font-semibold">Message</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((s) => (
                  <tr key={s._id} className="cursor-pointer hover:bg-admin-bg" onClick={() => navigate(`/enquiries/${s._id}`)}>
                    <td className="px-5 py-3">
                      <Link to={`/enquiries/${s._id}`} className="font-medium text-ink hover:underline" onClick={(e) => e.stopPropagation()}>
                        {s.name}
                      </Link>
                      <p className="text-xs text-slate-500">{s.email}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-700">
                      {CATEGORY_LABEL[categoryOf(s)]}
                      <p className="text-xs text-slate-500">{pageLabel(s.source)}</p>
                    </td>
                    <td className="max-w-[340px] px-5 py-3 text-slate-600">
                      <p className="truncate">{s.subject ? `${s.subject}: ` : ""}{s.message || "—"}</p>
                    </td>
                    <td className="px-5 py-3">
                      <SubmissionBadge status={s.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-slate-500" title={formatDate(s.createdAt)}>
                      {timeAgo(s.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && <Pagination page={data.page} limit={data.limit} total={data.total} onPage={(p) => set("page", String(p))} />}
      </Card>
    </>
  );
}

/* ── Detail ───────────────────────────────────────────────── */

/** Status select + internal notes + delete, shared by enquiries and enrollments. */
export function WorkPanel<S extends string>({
  status,
  statuses,
  notes,
  onSave,
  onDelete,
  deleteLabel,
  statusLabel = "Status",
}: {
  statusLabel?: string;
  status: S;
  statuses: Record<S, { label: string }>;
  notes: string;
  onSave: (patch: { status?: S; notes?: string }) => Promise<void>;
  onDelete: () => Promise<void>;
  deleteLabel: string;
}) {
  const [draft, setDraft] = useState(notes);
  const [saving, setSaving] = useState(false);
  useEffect(() => setDraft(notes), [notes]);

  const save = async (patch: { status?: S; notes?: string }) => {
    setSaving(true);
    try {
      await onSave(patch);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardTitle>Follow-up</CardTitle>
      <div className="space-y-5 p-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{statusLabel}</span>
          <Select value={status} disabled={saving} onChange={(e) => save({ status: e.target.value as S })}>
            {(Object.keys(statuses) as S[]).map((s) => (
              <option key={s} value={s}>
                {statuses[s].label}
              </option>
            ))}
          </Select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">Internal notes</span>
          <Textarea rows={6} maxLength={5000} value={draft} placeholder="Called on Monday, sending a proposal…" onChange={(e) => setDraft(e.target.value)} />
          <span className="mt-1 block text-xs text-slate-500">Only visible in the admin.</span>
        </label>
        <Button className="w-full" disabled={saving || draft === notes} onClick={() => save({ notes: draft })}>
          {saving ? "Saving…" : "Save notes"}
        </Button>
        <button
          onClick={() => window.confirm(`${deleteLabel}? This cannot be undone.`) && onDelete()}
          className="flex items-center gap-2 text-sm font-medium text-red-700 hover:underline"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" /> {deleteLabel}
        </button>
      </div>
    </Card>
  );
}

export function BackLink({ to, label }: { to: string; label: string }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(to))}
      className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-ink"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {label}
    </button>
  );
}

export function EnquiryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [item, setItem] = useState<Submission | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ data: Submission }>(`/admin/submissions/${id}`)
      .then(({ data }) => setItem(data))
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <ErrorNote text={error} />;
  if (!item) return <Spinner />;

  const save = async (patch: { status?: SubmissionStatus; notes?: string }) => {
    try {
      const { data } = await api<{ data: Submission }>(`/admin/submissions/${item._id}`, { method: "PATCH", body: patch });
      setItem(data);
      toast(patch.status ? `Marked as ${SUBMISSION_STATUS[patch.status].label.toLowerCase()}` : "Notes saved");
    } catch (e) {
      toast((e as Error).message, true);
    }
  };

  const remove = async () => {
    try {
      await api(`/admin/submissions/${item._id}`, { method: "DELETE" });
      toast("Enquiry deleted");
      navigate("/enquiries", { replace: true });
    } catch (e) {
      toast((e as Error).message, true);
    }
  };

  return (
    <>
      <BackLink to="/enquiries" label="Enquiries" />
      <PageHeader
        eyebrow={`${CATEGORY_LABEL[categoryOf(item)]} · ${pageLabel(item.source)}`}
        title={item.name}
        subtitle={`Received ${formatDate(item.createdAt)}`}
        actions={<ContactActions phone={item.phone} email={item.email} />}
      />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardTitle action={<SubmissionBadge status={item.status} />}>Message</CardTitle>
            <div className="p-5">
              {item.subject && <p className="mb-2 text-sm font-semibold text-ink">{item.subject}</p>}
              <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-slate-700">{item.message || "No message."}</p>
            </div>
          </Card>
          <Card>
            <CardTitle>Details</CardTitle>
            <dl className="grid gap-5 p-5 sm:grid-cols-2">
              <Detail label="Email">
                {item.email && (
                  <a href={`mailto:${item.email}`} className="text-orange-700 hover:underline">
                    {item.email}
                  </a>
                )}
              </Detail>
              <Detail label="Phone">{item.phone}</Detail>
              <Detail label="Company">{item.company}</Detail>
              <Detail label="Page">{pageLabel(item.source)}</Detail>
              <Detail label="Notification email">{item.emailSent ? "Sent to the team" : "Not sent (check the email settings)"}</Detail>
              <Detail label="Last updated">{formatDate(item.updatedAt)}</Detail>
            </dl>
          </Card>
        </div>
        <div className="space-y-6">
          <WorkPanel
            statusLabel="Stage"
            status={item.status}
            statuses={SUBMISSION_STATUS}
            notes={item.notes || ""}
            onSave={save}
            onDelete={remove}
            deleteLabel="Delete enquiry"
          />
          <DealPanel lead={item} onSaved={setItem} />
          <Card className="space-y-2 p-5 text-sm">
            {item.contactId && (
              <Link to={`/contacts/${item.contactId}`} className="flex items-center gap-2 font-medium text-orange-700 hover:underline">
                <UserRound className="h-4 w-4" aria-hidden="true" /> Open contact and history
              </Link>
            )}
            <Link to={`/messages/new?submissionId=${item._id}`} className="flex items-center gap-2 font-medium text-orange-700 hover:underline">
              <MessageSquare className="h-4 w-4" aria-hidden="true" /> Send a message from a template
            </Link>
          </Card>
        </div>
      </div>
    </>
  );
}
