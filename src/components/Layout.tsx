import { type FormEvent, useEffect, useState } from "react";
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Button } from "@/components/Button";
import { useAuth, useIsAuthed } from "@/context/AuthContext";

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-white text-spark-900 shadow-sm ring-1 ring-spark-200/70"
      : "text-neutral-700 hover:bg-white/70 hover:text-neutral-900"
  }`;

function initials(email: string | undefined): string {
  if (!email) return "?";
  const part = email.split("@")[0] ?? "?";
  const bits = part.split(/[._-]/).filter(Boolean);
  if (bits.length >= 2) return (bits[0]![0]! + bits[1]![0]!).toUpperCase();
  return part.slice(0, 2).toUpperCase();
}

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const authed = useIsAuthed();
  const { signOut, anonDev, session } = useAuth();
  const [globalQ, setGlobalQ] = useState("");

  useEffect(() => {
    if (location.pathname !== "/contacts") return;
    const p = new URLSearchParams(location.search);
    const q = p.get("q");
    if (q) setGlobalQ(decodeURIComponent(q));
  }, [location.pathname, location.search]);

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const t = globalQ.trim();
    navigate(t ? `/contacts?q=${encodeURIComponent(t)}` : "/contacts");
  }

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-40 border-b border-spark-200/40 bg-gradient-to-r from-white via-spark-50/90 to-northern-50/80 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-spark-800">
                Spark
              </div>
              <div className="truncate text-sm font-bold text-neutral-900">
                Founder CRM
              </div>
            </div>
            <form
              onSubmit={onSearch}
              className="hidden min-w-0 flex-1 max-w-xl items-center gap-2 md:flex"
            >
              <input
                type="search"
                value={globalQ}
                onChange={(e) => setGlobalQ(e.target.value)}
                placeholder="Search people, orgs, notes…"
                className="w-full rounded-lg border border-neutral-200/90 bg-white/90 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 shadow-sm focus:border-spark-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-spark-400/30"
              />
              <Button type="submit" className="shrink-0">
                Search
              </Button>
            </form>
          </div>
          {authed && !anonDev && session?.user?.email ? (
            <div className="flex items-center gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-spark-100 text-xs font-bold text-spark-900 ring-1 ring-spark-200/80"
                title={session.user.email}
              >
                {initials(session.user.email)}
              </div>
              <div className="hidden min-w-0 text-right text-xs sm:block">
                <div className="truncate font-medium text-neutral-800">
                  {session.user.email}
                </div>
                <button
                  type="button"
                  className="text-spark-800 hover:underline"
                  onClick={() => void signOut()}
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : null}
        </div>
        <form onSubmit={onSearch} className="border-t border-neutral-100 px-4 py-2 md:hidden">
          <div className="mx-auto flex max-w-[1400px] gap-2">
            <input
              type="search"
              value={globalQ}
              onChange={(e) => setGlobalQ(e.target.value)}
              placeholder="Search…"
              className="flex-1 rounded-md border border-neutral-200 px-3 py-2 text-sm"
            />
            <Button type="submit">Go</Button>
          </div>
        </form>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="border-b border-spark-100/80 bg-gradient-to-b from-white to-spark-50/30 md:w-56 md:border-b-0 md:border-r md:border-spark-100/80">
          <nav className="flex flex-row gap-0.5 overflow-x-auto px-2 py-3 md:flex-col md:overflow-visible md:px-2">
            <NavLink to="/" end className={linkCls}>
              Home
            </NavLink>
            <NavLink to="/contacts" className={linkCls}>
              Contacts
            </NavLink>
            <NavLink to="/activity" className={linkCls}>
              Activity
            </NavLink>
            <div className="my-2 hidden border-t border-spark-200/50 md:block" />
            <div className="hidden px-2 pb-1 text-[10px] font-bold uppercase tracking-wide text-spark-800/80 md:block">
              Growth
            </div>
            <NavLink to="/pipeline" className={linkCls}>
              Pipeline
            </NavLink>
            <NavLink to="/tasks" className={linkCls}>
              Tasks
            </NavLink>
            <NavLink to="/templates" className={linkCls}>
              Templates
            </NavLink>
            <div className="my-2 hidden border-t border-spark-200/50 md:block" />
            <div className="hidden px-2 pb-1 text-[10px] font-bold uppercase tracking-wide text-neutral-500 md:block">
              Operations
            </div>
            <NavLink to="/company" className={linkCls}>
              Company
            </NavLink>
            <NavLink to="/finance" className={linkCls}>
              Finance
            </NavLink>
            <NavLink to="/support" className={linkCls}>
              Support
            </NavLink>
          </nav>
          {anonDev ? (
            <div className="hidden px-3 pb-3 text-[11px] text-amber-900 md:block">
              Dev: anon RLS
            </div>
          ) : null}
        </aside>

        <main className="min-h-[calc(100vh-3.5rem)] min-w-0 flex-1">
          <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
