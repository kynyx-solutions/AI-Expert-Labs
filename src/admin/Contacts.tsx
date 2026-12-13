import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Award, Download, GraduationCap, Inbox, MessageSquare, Plus, Trash2, UsersRound } from "lucide-react";
import { api, downloadCsv, type Contact, type ContactDetail, type Page } from "./lib/api";
import {
  Badge,
  Button,
  Card,
  CardTitle,
  ContactActions,
  EmptyState,
  ENROLLMENT_STATUS,
  ErrorNote,
  Field,
  Input,
  Modal,
  PageHeader,
  Pagination,
  Select,
  Spinner,
  SUBMISSION_STATUS,
  Tabs,
  Textarea,
  formatDate,
  inr,
  timeAgo,
  useAction,
  useToast,
} from "./ui";
import { BackLink, SearchBox, useListFilters } from "./Enquiries";

type ContactPage = Page<Contact> & { tags: string[] };

export function ContactList() {
  const { params, set, page } = useListFilters();
  const navigate = useNavigate();
  const toast = useToast();
  const [data, setData] = useState<ContactPage | null>(null);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const kind = params.get("kind") || "";
  const tag = params.get("tag") || "";
  const q = params.get("q") || "";

  const load = useCallback(() => {
    const p = new URLSearchParams({ page: String(page) });
    if (kind) p.set("kind", kind);
    if (tag) p.set("tag", tag);
    if (q) p.set("q", q);
    api<ContactPage>(`/admin/contacts?${p}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [page, kind, tag, q]);
  useEffect(load, [load]);

  return (
    <>
      <PageHeader
        title="Learners & clients"
        subtitle="One record per person or company. Website forms add and link them by email."
        actions={
          <>
            <Button variant="secondary" onClick={() => downloadCsv("contacts", new URLSearchParams()).catch((e) => toast(e.message, true))}>
              <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
            </Button>
            <Button variant="brand" onClick={() => setAdding(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add contact
            </Button>
          </>
        }
      />
      <Tabs
        value={kind}
        onChange={(v) => set("kind", v)}
        options={[
          { value: "", label: "Everyone" },
          { value: "person", label: "People" },
          { value: "company", label: "Companies & institutes" },
        ]}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {data?.tags.map((t) => (
          <button
            key={t}
            onClick={() => set("tag", tag === t ? "" : t)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              tag === t ? "border-orange-500 bg-orange-50 text-orange-800" : "border-line-strong bg-white text-slate-600 hover:border-slate-400"
            }`}
          >
            #{t}
          </button>
        ))}
        <SearchBox value={q} placeholder="Search name, email, phone, company…" onSearch={(v) => set("q", v)} />
      </div>
      <ErrorNote text={error} />
      <Card>
        {!data ? (
          <Spinner />
        ) : !data.items.length ? (
          <EmptyState title="No contacts found" text="Contacts appear here when someone fills a form on the website, or when you add one." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-[0.08em] text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Contact</th>
                  <th className="px-5 py-3 font-semibold">History</th>
                  <th className="px-5 py-3 font-semibold">Tags</th>
                  <th className="px-5 py-3 font-semibold">Last activity</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((c) => (
                  <tr key={c._id} onClick={() => navigate(`/contacts/${c._id}`)} className="cursor-pointer border-b border-line last:border-0 hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link to={`/contacts/${c._id}`} className="font-semibold text-ink" onClick={(e) => e.stopPropagation()}>
                        {c.name}
                      </Link>
                      <p className="text-slate-500">{[c.company, c.city].filter(Boolean).join(" · ") || (c.kind === "company" ? "Company" : "")}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      <p>{c.email || "—"}</p>
                      <p>{c.phone}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {[
                        c.enquiries ? `${c.enquiries} enquir${c.enquiries > 1 ? "ies" : "y"}` : "",
                        c.enrollments ? `${c.enrollments} enrollment${c.enrollments > 1 ? "s" : ""}` : "",
                        c.certificates ? `${c.certificates} certificate${c.certificates > 1 ? "s" : ""}` : "",
                      ]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1">
                        {c.tags.map((t) => (
                          <span key={t} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-500">{timeAgo(c.lastActivity || c.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && <Pagination page={data.page} limit={data.limit} total={data.total} onPage={(p) => set("page", String(p))} />}
      </Card>
      {adding && (
        <ContactForm
          onClose={() => setAdding(false)}
          onSaved={(c) => {
            setAdding(false);
            navigate(`/contacts/${c._id}`);
          }}
        />
      )}
    </>
  );
}

function ContactForm({ contact, onClose, onSaved }: { contact?: ContactDetail; onClose: () => void; onSaved: (c: ContactDetail) => void }) {
  const [form, setForm] = useState({
    kind: contact?.kind || "person",
    name: contact?.name || "",
    email: contact?.email || "",
    phone: contact?.phone || "",
    company: contact?.company || "",
    city: contact?.city || "",
    tags: contact?.tags.join(", ") || "",
    notes: contact?.notes || "",
  });
  const { busy, run } = useAction();
  const f = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (e: { target: { value: string } }) => setForm((x) => ({ ...x, [k]: e.target.value })),
  });
  return (
    <Modal title={contact ? "Edit contact" : "Add a contact"} onClose={onClose} wide>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const out = await run(
            () =>
              api<{ data: ContactDetail }>(contact ? `/admin/contacts/${contact._id}` : "/admin/contacts", {
                method: contact ? "PATCH" : "POST",
                body: form,
              }),
            contact ? "Contact saved" : "Contact added"
          );
          if (out) onSaved(out.data);
        }}
      >
        <Field label="Type">
          <Select {...f("kind")}>
            <option value="person">Person</option>
            <option value="company">Company / institute</option>
          </Select>
        </Field>
        <Field label="Name">
          <Input required autoFocus {...f("name")} />
        </Field>
        <Field label="Email">
          <Input type="email" {...f("email")} />
        </Field>
        <Field label="Phone / WhatsApp">
          <Input type="tel" {...f("phone")} />
        </Field>
        <Field label={form.kind === "company" ? "Contact person" : "Company / college"}>
          <Input {...f("company")} />
        </Field>
        <Field label="City">
          <Input {...f("city")} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Tags" hint="Separate with commas, e.g. school, hot, bodhgaya">
            <Input {...f("tags")} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Notes">
            <Textarea rows={4} {...f("notes")} />
          </Field>
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

type Event = { at: string; icon: ReactNode; title: ReactNode; body?: ReactNode; to?: string; badge?: ReactNode };

export function ContactDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [c, setC] = useState<ContactDetail | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    api<{ data: ContactDetail }>(`/admin/contacts/${id}`)
      .then(({ data }) => setC(data))
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <ErrorNote text={error} />;
  if (!c) return <Spinner />;

  const events: Event[] = [
    ...c.submissions.map((s) => ({
      at: s.createdAt,
      icon: <Inbox className="h-4 w-4" />,
      title: s.subject || (s.formType === "manual" ? "Lead added" : "Website enquiry"),
      body: s.message,
      to: `/enquiries/${s._id}`,
      badge: <Badge {...SUBMISSION_STATUS[s.status]} />,
    })),
    ...c.enrollments.map((e) => ({
      at: e.createdAt,
      icon: <GraduationCap className="h-4 w-4" />,
      title: `${e.requestType === "custom" ? "Course request" : "Enrolled"}: ${e.program}`,
      body: `${e.enrollmentId} · ${e.batchType} batch`,
      to: `/enrollments/${e._id}`,
      badge: <Badge {...ENROLLMENT_STATUS[e.status]} />,
    })),
    ...c.certificates.map((x) => ({
      at: x.issuedAt,
      icon: <Award className="h-4 w-4" />,
      title: `Certificate ${x.certificateId}`,
      body: x.program,
      to: `/certificates?q=${encodeURIComponent(x.certificateId)}`,
      badge: x.revoked ? <Badge label="Revoked" style="bg-red-100 text-red-700" /> : undefined,
    })),
    ...c.messages.map((m) => ({
      at: m.createdAt,
      icon: <MessageSquare className="h-4 w-4" />,
      title: `${m.channel === "whatsapp" ? "WhatsApp" : "Email"}${m.subject ? `: ${m.subject}` : ""}`,
      body: m.body,
      badge: m.status === "failed" ? <Badge label="Failed" style="bg-red-100 text-red-700" /> : undefined,
    })),
  ].sort((a, b) => +new Date(b.at) - +new Date(a.at));

  const remove = async () => {
    if (!window.confirm(`Delete ${c.name}? Their enquiries and enrollments stay, but are no longer linked.`)) return;
    try {
      await api(`/admin/contacts/${c._id}`, { method: "DELETE" });
      toast("Contact deleted");
      navigate("/contacts", { replace: true });
    } catch (e) {
      toast((e as Error).message, true);
    }
  };

  const valueWon = c.submissions.filter((s) => s.status === "won").reduce((n, s) => n + (s.value || 0), 0);
  const feesDue = c.batches.reduce((n, b) => n + Math.max(0, b.fee - b.paid), 0);

  return (
    <>
      <BackLink to="/contacts" label="Learners & clients" />
      <PageHeader
        eyebrow={c.kind === "company" ? "Company / institute" : "Person"}
        title={c.name}
        subtitle={[c.company, c.city].filter(Boolean).join(" · ") || `Added ${formatDate(c.createdAt)}`}
        actions={
          <>
            <ContactActions phone={c.phone} email={c.email} />
            <Link to={`/messages/new?contactId=${c._id}`}>
              <Button variant="brand" className="!py-2">
                <MessageSquare className="h-4 w-4" aria-hidden="true" /> Message
              </Button>
            </Link>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardTitle>History</CardTitle>
          {events.length ? (
            <ol className="divide-y divide-line">
              {events.map((ev, i) => {
                const inner = (
                  <div className="flex gap-3 px-5 py-4">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-700">{ev.icon}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-ink">{ev.title}</p>
                        {ev.badge}
                        <span className="ml-auto text-xs text-slate-500">{formatDate(ev.at)}</span>
                      </div>
                      {ev.body && <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-sm text-slate-600">{ev.body}</p>}
                    </div>
                  </div>
                );
                return <li key={i}>{ev.to ? <Link to={ev.to} className="block hover:bg-slate-50">{inner}</Link> : inner}</li>;
              })}
            </ol>
          ) : (
            <EmptyState title="Nothing yet" text="Enquiries, enrollments, certificates and messages for this contact will show here." />
          )}
        </Card>
        <div className="space-y-6">
          <Card>
            <CardTitle action={<button onClick={() => setEditing(true)}>Edit</button>}>Details</CardTitle>
            <dl className="space-y-4 p-5 text-sm">
              <Row label="Email">{c.email}</Row>
              <Row label="Phone">{c.phone}</Row>
              <Row label="Tags">
                {c.tags.length ? (
                  <div className="flex flex-wrap gap-1">
                    {c.tags.map((t) => (
                      <Link key={t} to={`/contacts?tag=${encodeURIComponent(t)}`} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700 hover:bg-slate-200">
                        {t}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </Row>
              <Row label="Notes">{c.notes ? <span className="whitespace-pre-wrap">{c.notes}</span> : null}</Row>
            </dl>
          </Card>
          <Card>
            <CardTitle>Money</CardTitle>
            <dl className="space-y-4 p-5 text-sm">
              <Row label="Deals won">{inr(valueWon)}</Row>
              <Row label="Fees outstanding">{feesDue ? <span className="font-semibold text-red-700">{inr(feesDue)}</span> : inr(0)}</Row>
              {c.batches.map((b) => (
                <Link key={b._id} to={`/batches/${b._id}`} className="flex items-center gap-2 text-orange-700 hover:underline">
                  <UsersRound className="h-4 w-4" aria-hidden="true" /> {b.code}: paid {inr(b.paid)} of {inr(b.fee)}
                </Link>
              ))}
            </dl>
          </Card>
          <button onClick={remove} className="flex items-center gap-2 text-sm font-medium text-red-700 hover:underline">
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete contact
          </button>
        </div>
      </div>
      {editing && (
        <ContactForm
          contact={c}
          onClose={() => setEditing(false)}
          onSaved={(updated) => {
            setC(updated);
            setEditing(false);
          }}
        />
      )}
    </>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">{label}</dt>
      <dd className="mt-1 break-words text-ink">{children || "—"}</dd>
    </div>
  );
}
