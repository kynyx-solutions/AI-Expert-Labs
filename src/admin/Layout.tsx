import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Award,
  BriefcaseBusiness,
  FlaskConical,
  Columns3,
  FileText,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PanelsTopLeft,
  Search,
  Settings as SettingsIcon,
  SquareArrowOutUpRight,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react";
import { useAuth } from "./lib/auth";
import { api, type Stats } from "./lib/api";

type Item = { to: string; label: string; Icon: typeof Inbox; badge?: "enquiries" | "enrollments" | "followUps"; match: (p: string) => boolean };

const starts = (...prefixes: string[]) => (p: string) => prefixes.some((x) => p === x || p.startsWith(`${x}/`));

const GROUPS: { title: string; items: Item[] }[] = [
  { title: "Overview", items: [{ to: "/", label: "Dashboard", Icon: LayoutDashboard, match: (p) => p === "/" }] },
  {
    title: "Sales",
    items: [
      { to: "/leads", label: "Leads", Icon: Columns3, badge: "followUps", match: starts("/leads") },
      { to: "/enquiries", label: "Enquiries", Icon: Inbox, badge: "enquiries", match: starts("/enquiries") },
      { to: "/contacts", label: "Learners & clients", Icon: UsersRound, match: starts("/contacts") },
    ],
  },
  {
    title: "Academy",
    items: [
      { to: "/enrollments", label: "Enrollments", Icon: GraduationCap, badge: "enrollments", match: starts("/enrollments") },
      { to: "/batches", label: "Batches & fees", Icon: WalletCards, match: starts("/batches") },
      { to: "/certificates", label: "Certificates", Icon: Award, match: starts("/certificates") },
    ],
  },
  { title: "Outreach", items: [{ to: "/messages", label: "Messages", Icon: MessageSquare, match: starts("/messages", "/templates") }] },
  {
    title: "Website",
    items: [
      { to: "/work", label: "Work", Icon: BriefcaseBusiness, match: starts("/work") },
      { to: "/lab", label: "Lab", Icon: FlaskConical, match: starts("/lab") },
      { to: "/blog", label: "Blog", Icon: FileText, match: starts("/blog") },
      { to: "/content", label: "Content", Icon: PanelsTopLeft, match: starts("/content") },
      { to: "/seo", label: "SEO", Icon: Search, match: starts("/seo") },
    ],
  },
];

export function Layout({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState({ enquiries: 0, enrollments: 0, followUps: 0 });

  // Refresh the "new" badges when the page changes (e.g. after working an enquiry)
  useEffect(() => {
    api<{ data: Stats }>("/admin/stats")
      .then(({ data }) =>
        setCounts({
          enquiries: Object.values(data.submissions).reduce((n, c) => n + c.new, 0),
          enrollments: data.enrollments.new,
          followUps: data.followUps?.length ?? 0,
        })
      )
      .catch(() => {});
  }, [location.pathname]);

  useEffect(() => setOpen(false), [location.pathname]);

  const sidebar = (
    <nav className="flex h-full flex-col bg-navy text-slate-300">
      <Link to="/" className="flex items-center gap-3 px-6 pb-4 pt-6">
        <img src="/logo.png" alt="" className="h-10 w-10 rounded-lg bg-white object-contain p-1" />
        <div>
          <p className="font-display text-lg font-semibold text-white">AIxperts Labs</p>
          <p className="text-[10px] font-semibold tracking-[0.25em] text-orange-400">ADMIN</p>
        </div>
      </Link>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {GROUPS.map((g) => (
          <div key={g.title} className="mt-4">
            <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">{g.title}</p>
            {g.items.map(({ to, label, Icon, badge, match }) => {
              const active = match(location.pathname);
              const n = badge ? counts[badge] : 0;
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? "page" : undefined}
                  className={`mb-0.5 flex items-center gap-3 rounded-lg border-l-2 px-3 py-1.5 text-[15px] transition ${
                    active ? "border-orange-500 bg-white/[0.07] text-white" : "border-transparent hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1">{label}</span>
                  {n > 0 && <span className="text-xs font-semibold text-orange-400">{badge === "followUps" ? `${n} due` : `${n} new`}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mx-4 space-y-3 border-t border-white/10 px-2 py-4 text-sm">
        <Link
          to="/settings"
          aria-current={location.pathname.startsWith("/settings") ? "page" : undefined}
          className={`flex items-center gap-2 hover:text-white ${location.pathname.startsWith("/settings") ? "text-white" : ""}`}
        >
          <SettingsIcon className="h-4 w-4" aria-hidden="true" /> Settings
        </Link>
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white">
          <SquareArrowOutUpRight className="h-4 w-4" aria-hidden="true" /> View website
        </a>
        <p className="truncate text-slate-400" title={session?.email}>
          {session?.email}
        </p>
        <button onClick={logout} className="flex items-center gap-2 hover:text-white">
          <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">{sidebar}</aside>

      {/* Phone: top bar + slide-in menu */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
        <span className="font-display text-lg font-semibold text-ink">AIxperts Admin</span>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-1 text-ink">
          <Menu />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-6 z-10 text-slate-300" aria-label="Close menu">
              <X />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-[1180px] px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
