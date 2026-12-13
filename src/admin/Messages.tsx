import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, MessageCircle, Plus, Send } from "lucide-react";
import { api, type Message, type Page, type Recipient, type Template } from "./lib/api";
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
  Pagination,
  Select,
  Spinner,
  Tabs,
  Textarea,
  formatDate,
  useAction,
  useToast,
} from "./ui";
import { BackLink, SearchBox, useListFilters } from "./Enquiries";

const ChannelIcon = ({ channel }: { channel: Message["channel"] }) =>
  channel === "whatsapp" ? <MessageCircle className="h-4 w-4 text-[#1F7A43]" aria-label="WhatsApp" /> : <Mail className="h-4 w-4 text-sky-700" aria-label="Email" />;

/* ── Log ──────────────────────────────────────────────────── */

export function MessageLog() {
  const { params, set, page } = useListFilters();
  const [data, setData] = useState<Page<Message> | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<Message | null>(null);
  const tab = params.get("tab") || "";
  const q = params.get("q") || "";

  useEffect(() => {
    const p = new URLSearchParams({ page: String(page) });
    if (tab === "email" || tab === "whatsapp") p.set("channel", tab);
    if (tab === "failed") p.set("status", "failed");
    if (q) p.set("q", q);
    api<Page<Message>>(`/admin/messages?${p}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [page, tab, q]);

  return (
    <>
      <PageHeader
        title="Messages"
        subtitle="Every email and WhatsApp message sent from the dashboard."
        actions={
          <>
            <Link to="/templates">
              <Button variant="secondary">Templates</Button>
            </Link>
            <Link to="/messages/new">
              <Button variant="brand">
                <Plus className="h-4 w-4" aria-hidden="true" /> New message
              </Button>
            </Link>
          </>
        }
      />
      <Tabs
        value={tab}
        onChange={(v) => set("tab", v)}
        options={[
          { value: "", label: "All" },
          { value: "email", label: "Email" },
          { value: "whatsapp", label: "WhatsApp" },
          { value: "failed", label: "Failed" },
        ]}
      />
      <div className="mb-4 flex">
        <SearchBox value={q} placeholder="Search recipient or text…" onSearch={(v) => set("q", v)} />
      </div>
      <ErrorNote text={error} />
      <Card>
        {!data ? (
          <Spinner />
        ) : !data.items.length ? (
          <EmptyState
            title="No messages yet"
            text="Send a message to a lead, learner or a whole batch. It will be logged here."
            action={
              <Link to="/messages/new">
                <Button>New message</Button>
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {data.items.map((m) => (
              <li key={m._id}>
                <button onClick={() => setOpen(m)} className="flex w-full items-start gap-3 px-5 py-4 text-left hover:bg-slate-50">
                  <span className="mt-0.5">
                    <ChannelIcon channel={m.channel} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink">{m.toName || m.toEmail || m.toPhone}</span>
                      <span className="text-xs text-slate-500">{m.channel === "email" ? m.toEmail : m.toPhone}</span>
                      {m.status === "failed" && <Badge label="Failed" style="bg-red-100 text-red-700" />}
                    </span>
                    {m.subject && <span className="block truncate text-sm font-medium text-ink">{m.subject}</span>}
                    <span className="block truncate text-sm text-slate-600">{m.body}</span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-500">{formatDate(m.createdAt)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {data && <Pagination page={data.page} limit={data.limit} total={data.total} onPage={(p) => set("page", String(p))} />}
      </Card>
      {open && (
        <Modal title={open.subject || (open.channel === "whatsapp" ? "WhatsApp message" : "Email")} onClose={() => setOpen(null)} wide>
          <p className="text-sm text-slate-600">
            To {open.toName} {open.channel === "email" ? `<${open.toEmail}>` : open.toPhone} · {formatDate(open.createdAt)}
          </p>
          {open.status === "failed" && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Not sent: {open.error}</p>}
          {open.channel === "whatsapp" && (
            <p className="mt-3 text-xs text-slate-500">WhatsApp messages are opened in WhatsApp from the dashboard; "sent" means the chat was opened with this text.</p>
          )}
          <p className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-[15px] leading-relaxed text-ink">{open.body}</p>
          {open.contactId && (
            <Link to={`/contacts/${open.contactId}`} className="mt-4 inline-block text-sm font-medium text-orange-700 hover:underline">
              Open contact
            </Link>
          )}
        </Modal>
      )}
    </>
  );
}

/* ── Compose ──────────────────────────────────────────────── */

const RECIPIENT_KEYS = ["contactId", "submissionId", "enrollmentId", "memberId"] as const;

export function ComposeMessage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const linked = useMemo(() => {
    const r: Recipient = {};
    for (const k of RECIPIENT_KEYS) {
      const v = params.get(k);
      if (v) r[k] = v;
    }
    return Object.keys(r).length ? r : null;
  }, [params]);

  const [channel, setChannel] = useState<"email" | "whatsapp">(params.get("channel") === "whatsapp" ? "whatsapp" : "email");
  const [templates, setTemplates] = useState<Template[]>([]);
  const [templateId, setTemplateId] = useState("");
  const [manual, setManual] = useState({ name: "", email: "", phone: "" });
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [preview, setPreview] = useState<{ to: { name: string; email: string; phone: string }; subject: string; body: string } | null>(null);
  const [previewError, setPreviewError] = useState("");
  const [busy, setBusy] = useState(false);
  const recipient: Recipient = linked ?? manual;

  useEffect(() => {
    api<{ data: Template[] }>("/admin/templates")
      .then(({ data }) => {
        setTemplates(data);
        const wanted = params.get("template");
        const t = wanted && data.find((x) => x.name === wanted && x.channel === channel);
        if (t) {
          setTemplateId(t._id);
          setSubject(t.subject);
          setBody(t.body);
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live preview with placeholders filled for this recipient.
  const recipientKey = JSON.stringify(recipient);
  useEffect(() => {
    if (!linked && !manual.name && !manual.email && !manual.phone) {
      setPreview(null);
      return;
    }
    const t = setTimeout(() => {
      api<{ data: typeof preview }>("/admin/messages/preview", { method: "POST", body: { recipient, subject, body } })
        .then(({ data }) => {
          setPreview(data);
          setPreviewError("");
        })
        .catch((e) => setPreviewError(e.message));
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipientKey, subject, body]);

  const choose = (id: string) => {
    setTemplateId(id);
    const t = templates.find((x) => x._id === id);
    if (t) {
      setSubject(t.subject);
      setBody(t.body);
    }
  };

  const send = async () => {
    setBusy(true);
    try {
      const { data } = await api<{ data: Message }>("/admin/messages", { method: "POST", body: { channel, recipient, subject, body, templateId } });
      if (channel === "whatsapp" && data.link) {
        window.open(data.link, "_blank", "noopener");
        toast("Opened in WhatsApp. Press send there.");
      } else {
        toast(`Email sent to ${data.toEmail}`);
      }
      navigate(-1);
    } catch (e) {
      toast((e as Error).message, true);
    } finally {
      setBusy(false);
    }
  };

  const channelTemplates = templates.filter((t) => t.channel === channel);
  const to = preview?.to;
  const missing = channel === "email" ? to && !to.email : to && !to.phone;

  return (
    <>
      <BackLink to="/messages" label="Back" />
      <PageHeader title="New message" subtitle="Placeholders like {{name}} are filled in from the person's record." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Write</CardTitle>
          <div className="space-y-4 p-5">
            <div className="flex gap-2" role="radiogroup" aria-label="Channel">
              {(["email", "whatsapp"] as const).map((c) => (
                <button
                  key={c}
                  role="radio"
                  aria-checked={channel === c}
                  onClick={() => {
                    setChannel(c);
                    setTemplateId("");
                  }}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                    channel === c ? "border-orange-500 bg-orange-50 text-orange-800" : "border-line-strong text-slate-600 hover:border-slate-400"
                  }`}
                >
                  <ChannelIcon channel={c} /> {c === "email" ? "Email" : "WhatsApp"}
                </button>
              ))}
            </div>

            {linked ? (
              <div className="rounded-lg bg-slate-50 px-4 py-3 text-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">To</p>
                <p className="mt-1 font-semibold text-ink">{to?.name || "…"}</p>
                <p className="text-slate-600">{channel === "email" ? to?.email || "No email on record" : to?.phone || "No phone on record"}</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Name">
                  <Input value={manual.name} onChange={(e) => setManual({ ...manual, name: e.target.value })} />
                </Field>
                {channel === "email" ? (
                  <div className="sm:col-span-2">
                    <Field label="Email">
                      <Input type="email" value={manual.email} onChange={(e) => setManual({ ...manual, email: e.target.value })} />
                    </Field>
                  </div>
                ) : (
                  <div className="sm:col-span-2">
                    <Field label="WhatsApp number">
                      <Input type="tel" value={manual.phone} onChange={(e) => setManual({ ...manual, phone: e.target.value })} />
                    </Field>
                  </div>
                )}
              </div>
            )}

            <Field label="Template">
              <Select value={templateId} onChange={(e) => choose(e.target.value)}>
                <option value="">Write my own</option>
                {channelTemplates.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </Field>
            {channel === "email" && (
              <Field label="Subject">
                <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
              </Field>
            )}
            <Field label="Message">
              <Textarea rows={10} value={body} onChange={(e) => setBody(e.target.value)} />
            </Field>
          </div>
        </Card>
        <div className="space-y-4">
          <Card>
            <CardTitle>Preview</CardTitle>
            <div className="p-5">
              <ErrorNote text={previewError} />
              {preview ? (
                <>
                  {channel === "email" && <p className="mb-3 font-semibold text-ink">{preview.subject || <span className="text-slate-400">No subject</span>}</p>}
                  <p
                    className={`whitespace-pre-wrap text-[15px] leading-relaxed text-ink ${
                      channel === "whatsapp" ? "inline-block max-w-full rounded-2xl rounded-tl-sm bg-[#dcf8c6] px-4 py-3" : ""
                    }`}
                  >
                    {preview.body || <span className="text-slate-400">Your message will appear here.</span>}
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-500">Choose who it's for to see the message as they will get it.</p>
              )}
            </div>
          </Card>
          {missing && (
            <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {to?.name || "This person"} has no {channel === "email" ? "email" : "phone number"} on record.
            </p>
          )}
          <Button className="w-full" disabled={busy || !body.trim() || !!missing || (!linked && !preview)} onClick={send}>
            <Send className="h-4 w-4" aria-hidden="true" />
            {busy ? "Sending…" : channel === "email" ? "Send email" : "Open in WhatsApp"}
          </Button>
          {channel === "whatsapp" && (
            <p className="text-xs text-slate-500">WhatsApp opens with the message ready; press send in WhatsApp. It is logged here as sent.</p>
          )}
        </div>
      </div>
    </>
  );
}

/* ── Templates ────────────────────────────────────────────── */

export function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[] | null>(null);
  const [placeholders, setPlaceholders] = useState<[string, string][]>([]);
  const [editing, setEditing] = useState<Template | "new" | null>(null);
  const [error, setError] = useState("");
  const toast = useToast();

  const load = () =>
    api<{ data: Template[]; placeholders: [string, string][] }>("/admin/templates")
      .then((d) => {
        setTemplates(d.data);
        setPlaceholders(d.placeholders);
      })
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <BackLink to="/messages" label="Messages" />
      <PageHeader
        title="Templates"
        subtitle="Reusable emails and WhatsApp messages with placeholders."
        actions={
          <Button variant="brand" onClick={() => setEditing("new")}>
            <Plus className="h-4 w-4" aria-hidden="true" /> New template
          </Button>
        }
      />
      <ErrorNote text={error} />
      {!templates ? (
        <Spinner />
      ) : !templates.length ? (
        <Card>
          <EmptyState title="No templates" action={<Button onClick={() => setEditing("new")}>New template</Button>} />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {templates.map((t) => (
            <button key={t._id} onClick={() => setEditing(t)} className="text-left">
              <Card className="h-full p-5 transition hover:border-line-strong">
                <div className="flex items-center gap-2">
                  <ChannelIcon channel={t.channel} />
                  <p className="font-semibold text-ink">{t.name}</p>
                </div>
                {t.subject && <p className="mt-2 text-sm font-medium text-ink">{t.subject}</p>}
                <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm text-slate-600">{t.body}</p>
              </Card>
            </button>
          ))}
        </div>
      )}
      {editing && (
        <TemplateEditor
          template={editing === "new" ? null : editing}
          placeholders={placeholders}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
          onDeleted={() => {
            setEditing(null);
            toast("Template deleted");
            load();
          }}
        />
      )}
    </>
  );
}

function TemplateEditor({
  template,
  placeholders,
  onClose,
  onSaved,
  onDeleted,
}: {
  template: Template | null;
  placeholders: [string, string][];
  onClose: () => void;
  onSaved: () => void;
  onDeleted: () => void;
}) {
  const [form, setForm] = useState({
    name: template?.name || "",
    channel: template?.channel || ("email" as Template["channel"]),
    subject: template?.subject || "",
    body: template?.body || "",
  });
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const { busy, run } = useAction();

  const insert = (key: string) => {
    const el = bodyRef.current;
    const token = `{{${key}}}`;
    if (!el) return setForm((f) => ({ ...f, body: f.body + token }));
    const start = el.selectionStart ?? form.body.length;
    const end = el.selectionEnd ?? start;
    const next = form.body.slice(0, start) + token + form.body.slice(end);
    setForm((f) => ({ ...f, body: next }));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  return (
    <Modal title={template ? "Edit template" : "New template"} onClose={onClose} wide>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const out = await run(
            () => api(template ? `/admin/templates/${template._id}` : "/admin/templates", { method: template ? "PUT" : "POST", body: form }),
            "Template saved"
          );
          if (out) onSaved();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
          <Field label="Name">
            <Input required autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Channel">
            <Select value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value as Template["channel"] })}>
              <option value="email">Email</option>
              <option value="whatsapp">WhatsApp</option>
            </Select>
          </Field>
        </div>
        {form.channel === "email" && (
          <Field label="Subject">
            <Input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          </Field>
        )}
        <Field label="Message">
          <Textarea ref={bodyRef} required rows={9} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        </Field>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">Insert a placeholder</p>
          <div className="flex flex-wrap gap-1.5">
            {placeholders.map(([key, label]) => (
              <button
                key={key}
                type="button"
                title={label}
                onClick={() => insert(key)}
                className="rounded-md border border-line-strong bg-white px-2 py-1 font-mono text-xs text-slate-700 hover:border-orange-400 hover:text-orange-800"
              >
                {`{{${key}}}`}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {template ? (
            <button
              type="button"
              className="text-sm font-medium text-red-700 hover:underline"
              onClick={async () => {
                if (!window.confirm(`Delete "${template.name}"?`)) return;
                const out = await run(() => api(`/admin/templates/${template._id}`, { method: "DELETE" }));
                if (out) onDeleted();
              }}
            >
              Delete template
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save template"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
