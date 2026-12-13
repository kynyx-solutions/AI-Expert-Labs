import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { api, type Certificate, type Enrollment, type Page } from "./lib/api";
import { Badge, Button, Card, CardTitle, ErrorNote, Field, Input, PageHeader, Pagination, Select, Spinner, formatDay, useToast } from "./ui";
import { BackLink, SearchBox, useListFilters } from "./Enquiries";

const CONDUCT = ["Excellent", "Very Good", "Good", "Satisfactory"] as const;
const ID_PATTERN = "[A-Za-z]{2,6}/\\d{4}/\\d{3,}";

/* ── List ─────────────────────────────────────────────────── */

export function CertificateList() {
  const { params, set, page } = useListFilters();
  const toast = useToast();
  const [data, setData] = useState<Page<Certificate> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const q = new URLSearchParams({ page: String(page) });
    if (params.get("q")) q.set("q", params.get("q")!);
    setData(null);
    api<Page<Certificate>>(`/admin/certificates?${q}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [params, page]);

  const toggle = async (c: Certificate) => {
    const revoke = !c.revoked;
    if (revoke && !window.confirm(`Revoke ${c.certificateId}? Anyone who checks it will see it is no longer valid.`)) return;
    try {
      const { data: updated } = await api<{ data: Certificate }>(`/admin/certificates/${c._id}`, { method: "PATCH", body: { revoked: revoke } });
      setData((d) => d && { ...d, items: d.items.map((x) => (x._id === c._id ? { ...x, revoked: updated.revoked } : x)) });
      toast(revoke ? "Certificate revoked" : "Certificate restored");
    } catch (e) {
      toast((e as Error).message, true);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Academy"
        title="Certificates"
        subtitle="Every certificate here can be checked by its number on the website."
        actions={
          <Link to="/certificates/new">
            <Button variant="brand">
              <Plus className="h-4 w-4" aria-hidden="true" /> Issue certificate
            </Button>
          </Link>
        }
      />
      <div className="mb-4 flex">
        <SearchBox value={params.get("q") || ""} placeholder="Search number, name, email or program" onSearch={(q) => set("q", q)} />
      </div>
      <ErrorNote text={error} />
      <Card className="overflow-hidden">
        {!data ? (
          <Spinner />
        ) : data.items.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">No certificates yet. Issue one from an enrollment, or with the button above.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-[0.1em] text-slate-500">
                <tr className="border-b border-line">
                  <th className="px-5 py-3 font-semibold">Number</th>
                  <th className="px-5 py-3 font-semibold">Learner</th>
                  <th className="px-5 py-3 font-semibold">Program</th>
                  <th className="px-5 py-3 font-semibold">Issued</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((c) => (
                  <tr key={c._id}>
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-ink">{c.certificateId}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </td>
                    <td className="max-w-[300px] px-5 py-3 text-slate-700">
                      <p className="truncate">{c.program}</p>
                      {c.grade && <p className="text-xs text-slate-500">Grade {c.grade}</p>}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDay(c.issuedAt)}</td>
                    <td className="px-5 py-3">
                      {c.revoked ? <Badge label="Revoked" style="bg-red-100 text-red-700" /> : <Badge label="Valid" style="bg-emerald-100 text-emerald-800" />}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => toggle(c)} className={`text-sm font-medium hover:underline ${c.revoked ? "text-ink" : "text-red-700"}`}>
                        {c.revoked ? "Restore" : "Revoke"}
                      </button>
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

/* ── Issue ────────────────────────────────────────────────── */

const today = () => new Date().toISOString().slice(0, 10);

type Form = {
  certificateId: string;
  serialNo: string;
  name: string;
  guardianName: string;
  email: string;
  program: string;
  hours: string;
  grade: string;
  conduct: (typeof CONDUCT)[number];
  enrollmentId: string;
  fromDate: string;
  toDate: string;
  issuedAt: string;
};

const EMPTY: Form = {
  certificateId: "",
  serialNo: "",
  name: "",
  guardianName: "",
  email: "",
  program: "",
  hours: "",
  grade: "",
  conduct: "Good",
  enrollmentId: "",
  fromDate: "",
  toDate: "",
  issuedAt: today(),
};

export function IssueCertificate() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState<Form>(EMPTY);
  const [photo, setPhoto] = useState<File | null>(null);
  const [hasEnrollmentPhoto, setHasEnrollmentPhoto] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const fromEnrollment = params.get("enrollment") || "";

  // Opened from an enrollment: copy the learner's details in
  useEffect(() => {
    if (!fromEnrollment) return;
    api<Page<Enrollment>>(`/admin/enrollments?q=${encodeURIComponent(fromEnrollment)}&limit=5`)
      .then(({ items }) => {
        const e = items.find((x) => x.enrollmentId === fromEnrollment);
        if (!e) return;
        setHasEnrollmentPhoto(e.hasPhoto);
        setForm((f) => ({ ...f, name: e.name, guardianName: e.guardianName, email: e.email, program: e.program, enrollmentId: e.enrollmentId }));
      })
      .catch((e) => setError(e.message));
  }, [fromEnrollment]);

  const set = (key: keyof Form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (photo && photo.size > 2 * 1024 * 1024) return setError("The photo must be under 2 MB.");
    setBusy(true);
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => v && body.append(k, k === "certificateId" ? v.trim().toUpperCase() : v.trim()));
    if (photo) body.append("photo", photo);
    try {
      await api("/certificates", { method: "POST", form: body });
      toast(`Certificate ${form.certificateId.toUpperCase()} issued`);
      navigate("/certificates");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <>
      <BackLink to="/certificates" label="Certificates" />
      <PageHeader eyebrow="Academy" title="Issue a certificate" subtitle="Once issued, anyone can check it on the website with its number." />
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardTitle>Certificate details</CardTitle>
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <Field label="Certificate number" hint="Format: AXL/2026/001">
              <Input required pattern={ID_PATTERN} title="2–6 letters / year / number, e.g. AXL/2026/001" value={form.certificateId} onChange={set("certificateId")} className="uppercase" />
            </Field>
            <Field label="Serial number">
              <Input required value={form.serialNo} onChange={set("serialNo")} />
            </Field>
            <Field label="Learner's name" hint="Printed exactly as typed">
              <Input required value={form.name} onChange={set("name")} />
            </Field>
            <Field label="Father's / mother's name">
              <Input required value={form.guardianName} onChange={set("guardianName")} />
            </Field>
            <Field label="Email">
              <Input type="email" required value={form.email} onChange={set("email")} />
            </Field>
            <Field label="Enrollment ID" hint="Optional. Links the certificate and reuses the enrollment photo">
              <Input value={form.enrollmentId} onChange={set("enrollmentId")} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Program">
                <Input required value={form.program} onChange={set("program")} />
              </Field>
            </div>
            <Field label="Hours">
              <Input type="number" min={0} value={form.hours} onChange={set("hours")} />
            </Field>
            <Field label="Grade">
              <Input value={form.grade} onChange={set("grade")} placeholder="A+" />
            </Field>
            <Field label="Conduct">
              <Select value={form.conduct} onChange={set("conduct")}>
                {CONDUCT.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
            </Field>
            <Field label="Issued on">
              <Input type="date" required value={form.issuedAt} onChange={set("issuedAt")} />
            </Field>
            <Field label="Course from">
              <Input type="date" value={form.fromDate} onChange={set("fromDate")} />
            </Field>
            <Field label="Course to">
              <Input type="date" value={form.toDate} onChange={set("toDate")} />
            </Field>
          </div>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardTitle>Photo</CardTitle>
            <div className="space-y-3 p-5">
              <Input type="file" accept="image/jpeg,image/png" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
              <p className="text-xs text-slate-500">
                {hasEnrollmentPhoto && !photo
                  ? "Leave empty to use the photo from the enrollment."
                  : "JPG or PNG, under 2 MB. Optional when an enrollment ID with a photo is given."}
              </p>
            </div>
          </Card>
          <ErrorNote text={error} />
          <Button type="submit" variant="brand" disabled={busy} className="w-full">
            {busy ? "Issuing…" : "Issue certificate"}
          </Button>
        </div>
      </form>
    </>
  );
}
