import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { api, type Category, type EnrollmentStatus, type Stats, type Submission, type SubmissionStatus } from "./lib/api";
import {
  CATEGORY_LABEL,
  Card,
  CardTitle,
  EnrollmentBadge,
  ErrorNote,
  Input,
  Spinner,
  StatCard,
  SubmissionBadge,
  categoryOf,
  pageLabel,
  formatDay,
  timeAgo,
} from "./ui";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    api<{ data: Stats }>("/admin/stats")
      .then(({ data }) => setStats(data))
      .catch((e) => setError(e.message));
  }, []);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/enquiries?q=${encodeURIComponent(search.trim())}`);
  };

  if (error) return <ErrorNote text={error} />;
  if (!stats) return <Spinner />;

  const cats = Object.entries(stats.submissions) as [Category, { total: number; new: number }][];
  const newEnquiries = cats.reduce((n, [, c]) => n + c.new, 0);
  const totalEnquiries = cats.reduce((n, [, c]) => n + c.total, 0);
  const maxDay = Math.max(1, ...stats.days.map((d) => d.enquiries + d.enrollments));
  const maxCat = Math.max(1, ...cats.map(([, c]) => c.total));
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const last14 = stats.days.reduce((n, d) => n + d.enquiries + d.enrollments, 0);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-sm text-slate-500">{today}</p>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.02em] text-ink sm:text-4xl">{greeting()}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Today: {stats.today.enquiries} {stats.today.enquiries === 1 ? "enquiry" : "enquiries"} · {stats.today.enrollments}{" "}
            {stats.today.enrollments === 1 ? "enrollment" : "enrollments"}
          </p>
        </div>
        <form onSubmit={submitSearch} className="relative w-full sm:w-72">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <Input placeholder="Search enquiries" aria-label="Search enquiries" value={search} onChange={(e) => setSearch(e.target.value)} className="!pl-9" />
        </form>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/enquiries?status=new">
          <StatCard label="New enquiries" value={newEnquiries} note={`${totalEnquiries} in total`} accent={newEnquiries > 0} />
        </Link>
        <Link to="/leads">
          <StatCard label="Open leads" value={stats.leads.open} note={`${stats.leads.won} won so far`} />
        </Link>
        <Link to="/enrollments?status=new">
          <StatCard
            label="New enrollments"
            value={stats.enrollments.new}
            note={`${stats.enrollments.total} in total · ${stats.enrollments.custom} custom`}
            accent={stats.enrollments.new > 0}
          />
        </Link>
        <Link to="/certificates">
          <StatCard label="Certificates issued" value={stats.certificates.total} note="Verifiable online" />
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardTitle>Last 14 days · {last14} submissions</CardTitle>
          <div className="p-5">
            <div className="flex h-40 items-end gap-1.5" role="img" aria-label="Enquiries and enrollments per day for the last 14 days">
              {stats.days.map((d) => {
                const total = d.enquiries + d.enrollments;
                return (
                  <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end" title={`${d.date}: ${d.enquiries} enquiries, ${d.enrollments} enrollments`}>
                    <div className="flex flex-col overflow-hidden rounded-t" style={{ height: `${(total / maxDay) * 100}%`, minHeight: total ? 4 : 0 }}>
                      <div className="bg-indigo-500" style={{ flex: d.enrollments }} />
                      <div className="bg-orange-500" style={{ flex: d.enquiries }} />
                    </div>
                    {total === 0 && <div className="h-1 rounded bg-admin-muted" />}
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex justify-between text-xs text-slate-500">
              <span>{new Date(stats.days[0].date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
              <span>Today</span>
            </div>
            <div className="mt-4 flex gap-5 text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-orange-500" /> Enquiries
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" /> Enrollments
              </span>
            </div>
          </div>
        </Card>

        <Card>
          <CardTitle action={<Link to="/enquiries" className="hover:underline">All enquiries →</Link>}>Enquiries by form</CardTitle>
          <div className="space-y-4 p-5">
            {cats.map(([key, c]) => (
              <Link key={key} to={`/enquiries?category=${key}`} className="block">
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-ink">{CATEGORY_LABEL[key]}</span>
                  <span className="text-slate-500">
                    {c.total}
                    {c.new > 0 && <span className="ml-1.5 font-semibold text-orange-700">· {c.new} new</span>}
                  </span>
                </div>
                <span className="block h-2 rounded-full bg-admin-muted">
                  <span className="block h-full rounded-full bg-orange-500" style={{ width: `${(c.total / maxCat) * 100}%` }} />
                </span>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {stats.followUps.length > 0 && (
        <Card className="mt-6 overflow-hidden">
          <CardTitle action={<Link to="/leads?followUp=due">See all on the board</Link>}>Follow-ups due</CardTitle>
          <ul className="divide-y divide-line">
            {stats.followUps.map((f) => (
              <li key={f._id}>
                <Link to={`/enquiries/${f._id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-admin-bg">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-ink">{f.name}</span>
                    <span className="block truncate text-sm text-slate-600">{f.nextAction || "No next action written"}</span>
                  </span>
                  <SubmissionBadge status={f.status} />
                  <span className="w-28 text-right text-sm font-medium text-red-700">{formatDay(f.followUpOn)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="mt-6 overflow-hidden">
        <CardTitle>Latest activity</CardTitle>
        {stats.recent.length === 0 ? (
          <p className="px-5 py-8 text-sm text-slate-500">Nothing yet. Enquiries and enrollments appear here as soon as someone fills in a form on the website.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-[0.1em] text-slate-500">
                <tr className="border-b border-line">
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">What</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {stats.recent.map((r) => (
                  <tr
                    key={`${r.kind}-${r.id}`}
                    className="cursor-pointer hover:bg-admin-bg"
                    onClick={() => navigate(r.kind === "submission" ? `/enquiries/${r.id}` : `/enrollments/${r.id}`)}
                  >
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink">{r.name}</p>
                      <p className="text-xs text-slate-500">{r.email}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-700">
                      {r.kind === "submission"
                        ? CATEGORY_LABEL[categoryOf({ formType: r.label as Submission["formType"], source: r.source })]
                        : `Enrollment ${r.label}`}
                      {r.kind === "submission" && <p className="text-xs text-slate-500">{pageLabel(r.source)}</p>}
                      {r.kind === "enrollment" && r.source && <p className="max-w-[320px] truncate text-xs text-slate-500">{r.source}</p>}
                    </td>
                    <td className="px-5 py-3">
                      {r.kind === "submission" ? (
                        <SubmissionBadge status={r.status as SubmissionStatus} />
                      ) : (
                        <EnrollmentBadge status={r.status as EnrollmentStatus} />
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-slate-500">{timeAgo(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
