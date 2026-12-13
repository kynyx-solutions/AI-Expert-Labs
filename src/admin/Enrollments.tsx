import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Award, Download, MessageSquare, UserRound, UsersRound } from "lucide-react";
import { api, downloadCsv, photoUrl, type Enrollment, type EnrollmentStatus, type Page } from "./lib/api";
import {
  Button,
  Card,
  CardTitle,
  ContactActions,
  Detail,
  ENROLLMENT_STATUS,
  EnrollmentBadge,
  ErrorNote,
  PageHeader,
  Pagination,
  Select,
  Spinner,
  Tabs,
  formatDate,
  inr,
  timeAgo,
  useToast,
} from "./ui";
import { BackLink, DateFilters, SearchBox, WorkPanel, useListFilters } from "./Enquiries";

/* ── List ─────────────────────────────────────────────────── */

export function EnrollmentList() {
  const { params, set, page } = useListFilters();
  const navigate = useNavigate();
  const toast = useToast();
  const [data, setData] = useState<Page<Enrollment> | null>(null);
  const [error, setError] = useState("");
  const type = params.get("type") || "";

  const query = useCallback(() => {
    const q = new URLSearchParams();
    if (type) q.set("requestType", type);
    (["status", "q", "from", "to"] as const).forEach((k) => params.get(k) && q.set(k, params.get(k)!));
    return q;
  }, [params, type]);

  useEffect(() => {
    const q = query();
    q.set("page", String(page));
    setData(null);
    api<Page<Enrollment>>(`/admin/enrollments?${q}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [query, page]);

  const exportCsv = () => downloadCsv("enrollments", query()).catch((e) => toast(e.message, true));

  return (
    <>
      <PageHeader
        eyebrow="Website forms"
        title="Enrollments"
        subtitle="Program enrollments and custom course requests from the Enroll page."
        actions={
          <Button variant="secondary" onClick={exportCsv}>
            <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
          </Button>
        }
      />

      <Tabs
        value={type}
        onChange={(v) => set("type", v)}
        options={[
          { value: "", label: "All" },
          { value: "program", label: "Program enrollments" },
          { value: "custom", label: "Custom course requests" },
        ]}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Status
          <Select value={params.get("status") || ""} onChange={(e) => set("status", e.target.value)} className="!w-36 !py-2">
            <option value="">All</option>
            {(Object.keys(ENROLLMENT_STATUS) as EnrollmentStatus[]).map((s) => (
              <option key={s} value={s}>
                {ENROLLMENT_STATUS[s].label}
              </option>
            ))}
          </Select>
        </label>
        <DateFilters from={params.get("from") || ""} to={params.get("to") || ""} onChange={set} />
        <SearchBox value={params.get("q") || ""} placeholder="Search ID, name, email or program" onSearch={(q) => set("q", q)} />
      </div>

      <ErrorNote text={error} />
      <Card className="overflow-hidden">
        {!data ? (
          <Spinner />
        ) : data.items.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">No enrollments match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-[0.1em] text-slate-500">
                <tr className="border-b border-line">
                  <th className="px-5 py-3 font-semibold">Learner</th>
                  <th className="px-5 py-3 font-semibold">Program</th>
                  <th className="px-5 py-3 font-semibold">Batch</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((e) => (
                  <tr key={e._id} className="cursor-pointer hover:bg-admin-bg" onClick={() => navigate(`/enrollments/${e._id}`)}>
                    <td className="px-5 py-3">
                      <Link to={`/enrollments/${e._id}`} className="font-medium text-ink hover:underline" onClick={(ev) => ev.stopPropagation()}>
                        {e.name}
                      </Link>
                      <p className="font-mono text-xs text-slate-500">{e.enrollmentId}</p>
                    </td>
                    <td className="max-w-[360px] px-5 py-3 text-slate-700">
                      <p className="truncate">{e.requestType === "custom" ? e.customTopic : e.program}</p>
                      <p className="text-xs text-slate-500">{e.requestType === "custom" ? "Custom course request" : e.profile}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-700">{e.batchType}</td>
                    <td className="px-5 py-3">
                      <EnrollmentBadge status={e.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-slate-500" title={formatDate(e.createdAt)}>
                      {timeAgo(e.createdAt)}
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

function Photo({ enrollmentId }: { enrollmentId: string }) {
  const [src, setSrc] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let url = "";
    photoUrl(enrollmentId)
      .then((u) => setSrc((url = u)))
      .catch(() => setFailed(true));
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [enrollmentId]);

  if (failed) return <p className="text-sm text-slate-500">Couldn't load the photo.</p>;
  if (!src) return <div className="aspect-[3/4] w-full animate-pulse rounded-lg bg-admin-muted" />;
  return (
    <a href={src} target="_blank" rel="noreferrer" title="Open full size">
      <img src={src} alt="Learner's passport photo" className="aspect-[3/4] w-full rounded-lg border border-line object-cover" />
    </a>
  );
}

export function EnrollmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [item, setItem] = useState<Enrollment | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ data: Enrollment }>(`/admin/enrollments/${id}`)
      .then(({ data }) => setItem(data))
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <ErrorNote text={error} />;
  if (!item) return <Spinner />;

  const isCustom = item.requestType === "custom";

  const save = async (patch: { status?: EnrollmentStatus; notes?: string }) => {
    try {
      const { data } = await api<{ data: Enrollment }>(`/admin/enrollments/${item._id}`, { method: "PATCH", body: patch });
      setItem(data);
      toast(patch.status ? `Marked as ${ENROLLMENT_STATUS[patch.status].label.toLowerCase()}` : "Notes saved");
    } catch (e) {
      toast((e as Error).message, true);
    }
  };

  const remove = async () => {
    try {
      await api(`/admin/enrollments/${item._id}`, { method: "DELETE" });
      toast("Enrollment deleted");
      navigate("/enrollments", { replace: true });
    } catch (e) {
      toast((e as Error).message, true);
    }
  };

  return (
    <>
      <BackLink to="/enrollments" label="Enrollments" />
      <PageHeader
        eyebrow={`${isCustom ? "Custom course request" : "Program enrollment"} · ${item.enrollmentId}`}
        title={item.name}
        subtitle={`Received ${formatDate(item.createdAt)}`}
        actions={
          <>
            <ContactActions phone={item.phone} email={item.email} />
            {!isCustom && (
              <Link to={`/certificates/new?enrollment=${encodeURIComponent(item.enrollmentId)}`}>
                <Button variant="brand" className="!py-2">
                  <Award className="h-4 w-4" aria-hidden="true" /> Issue certificate
                </Button>
              </Link>
            )}
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardTitle action={<EnrollmentBadge status={item.status} />}>{isCustom ? "Requested course" : "Program"}</CardTitle>
            <div className="space-y-3 p-5">
              <p className="font-display text-lg font-semibold text-ink">{isCustom ? item.customTopic : item.program}</p>
              <p className="text-sm text-slate-600">{item.batchType} batch</p>
              {isCustom && item.customDetails && <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-slate-700">{item.customDetails}</p>}
            </div>
          </Card>
          <Card>
            <CardTitle>Learner details</CardTitle>
            <div className="grid gap-6 p-5 sm:grid-cols-[1fr_150px]">
              <dl className="grid gap-5 sm:grid-cols-2">
                <Detail label="Name (as on certificate)">{item.name}</Detail>
                <Detail label="Father's / mother's name">{item.guardianName}</Detail>
                <Detail label="WhatsApp">{item.phone}</Detail>
                <Detail label="Email">
                  <a href={`mailto:${item.email}`} className="text-orange-700 hover:underline">
                    {item.email}
                  </a>
                </Detail>
                <Detail label="Profile">{item.profile}</Detail>
                <Detail label="Organisation">{item.organization}</Detail>
                <Detail label="GSTIN">{item.gstin}</Detail>
                <Detail label="Confirmation email">{item.emailSent ? "Sent" : "Not sent"}</Detail>
              </dl>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">Photo</p>
                {item.hasPhoto ? <Photo enrollmentId={item.enrollmentId} /> : <p className="text-sm text-slate-500">No photo uploaded.</p>}
              </div>
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          <WorkPanel status={item.status} statuses={ENROLLMENT_STATUS} notes={item.notes || ""} onSave={save} onDelete={remove} deleteLabel="Delete enrollment" />
          <Card>
            <CardTitle action={<Link to="/batches">All batches</Link>}>Batch & fees</CardTitle>
            <div className="space-y-3 p-5 text-sm">
              {item.batches?.length ? (
                item.batches.map((b) => (
                  <Link key={b.memberId} to={`/batches/${b.batchId}`} className="block rounded-lg border border-line p-3 hover:border-line-strong">
                    <p className="font-semibold text-ink">{b.code}</p>
                    <p className="text-slate-600">
                      Paid {inr(b.paid)} of {inr(b.fee)}
                      {b.fee > b.paid && <span className="font-semibold text-red-700"> · {inr(b.fee - b.paid)} due</span>}
                    </p>
                  </Link>
                ))
              ) : (
                <p className="flex items-center gap-2 text-slate-500">
                  <UsersRound className="h-4 w-4" aria-hidden="true" /> Not in a batch yet. Add them from a batch page.
                </p>
              )}
            </div>
          </Card>
          <Card className="space-y-2 p-5 text-sm">
            {item.contactId && (
              <Link to={`/contacts/${item.contactId}`} className="flex items-center gap-2 font-medium text-orange-700 hover:underline">
                <UserRound className="h-4 w-4" aria-hidden="true" /> Open contact and history
              </Link>
            )}
            <Link to={`/messages/new?enrollmentId=${item._id}`} className="flex items-center gap-2 font-medium text-orange-700 hover:underline">
              <MessageSquare className="h-4 w-4" aria-hidden="true" /> Send a message from a template
            </Link>
          </Card>
        </div>
      </div>
    </>
  );
}
