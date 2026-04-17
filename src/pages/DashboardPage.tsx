import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { formatDateMedium } from "@/lib/dates";
import { Badge } from "@/components/Badge";
import { FollowUpIndicator } from "@/components/FollowUpIndicator";
import { StatCard } from "@/components/StatCard";
import { fetchDashboardContacts } from "@/lib/api";
import { fetchDeals, fetchOpenTasks } from "@/lib/apiCrmPlus";
import { followUpBucket } from "@/lib/followUp";
import { CONTACT_TYPE_LABEL, INTERACTION_LABEL } from "@/lib/labels";
import { buildSuggestedActions } from "@/lib/suggestions";
import { formatMoneyCents } from "@/lib/money";
import type { Contact, ContactType } from "@/types";
import type { CrmTask, Deal } from "@/types/crmPlus";

function startOfToday(): Date {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function parseIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

const suggestionTone: Record<
  ReturnType<typeof buildSuggestedActions>[number]["tone"],
  string
> = {
  followup: "border-amber-200/90 bg-gradient-to-br from-amber-50 to-white shadow-sm",
  relationship: "border-spark-200/90 bg-gradient-to-br from-spark-50 to-white shadow-sm",
  pipeline: "border-northern-200/90 bg-gradient-to-br from-northern-50 to-white shadow-sm",
  spark: "border-maple-200/90 bg-gradient-to-br from-maple-50/80 to-white shadow-sm",
};

export function DashboardPage() {
  const [all, setAll] = useState<Contact[]>([]);
  const [recent, setRecent] = useState<
    Awaited<ReturnType<typeof fetchDashboardContacts>>["recent"]
  >([]);
  const [tasks, setTasks] = useState<CrmTask[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchDashboardContacts()
      .then((d) => {
        if (!alive) return;
        setAll(d.all);
        setRecent(d.recent);
      })
      .catch((e: unknown) =>
        setErr(e instanceof Error ? e.message : "Could not load dashboard.")
      );
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([fetchOpenTasks(8).catch(() => []), fetchDeals().catch(() => [])]).then(([t, ds]) => {
      if (!alive) return;
      setTasks(t as CrmTask[]);
      setDeals(ds as Deal[]);
    });
    return () => {
      alive = false;
    };
  }, []);

  const today = useMemo(() => startOfToday(), []);
  const weekEnd = useMemo(() => addDays(today, 7), [today]);

  const overdue = useMemo(
    () =>
      all.filter((c) => {
        if (!c.next_follow_up_date) return false;
        return parseIso(c.next_follow_up_date) < today;
      }),
    [all, today]
  );

  const dueSoon = useMemo(
    () =>
      all.filter((c) => {
        if (!c.next_follow_up_date) return false;
        const d = parseIso(c.next_follow_up_date);
        return d >= today && d <= weekEnd;
      }),
    [all, today, weekEnd]
  );

  const highValue = useMemo(
    () =>
      all.filter(
        (c) =>
          c.strategic_value === "high" || c.strategic_value === "critical"
      ),
    [all]
  );

  const activeConversations = useMemo(
    () => all.filter((c) => c.current_status === "active_conversation").length,
    [all]
  );

  const countsByType = useMemo(() => {
    const m = new Map<ContactType, number>();
    for (const c of all) m.set(c.contact_type, (m.get(c.contact_type) ?? 0) + 1);
    return m;
  }, [all]);

  const suggestions = useMemo(() => buildSuggestedActions(all), [all]);

  const openPipelineDeals = useMemo(
    () => deals.filter((d) => d.stage !== "won" && d.stage !== "lost"),
    [deals]
  );

  const pipelineValue = useMemo(
    () => openPipelineDeals.reduce((a, d) => a + d.value_cents, 0),
    [openPipelineDeals]
  );

  return (
    <div className="space-y-10">
      <header className="overflow-hidden rounded-2xl border border-spark-200/60 bg-gradient-to-br from-white via-spark-50/50 to-northern-50/40 p-6 shadow-soft md:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-spark-800">
              Spark founder CRM
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 md:text-3xl">
              Home — built for how you actually fundraise and partner
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-700 md:text-[15px]">
              Spark is the first student-dedicated, mobile-native job app with a simple apply flow — all in one place.
              This CRM keeps your relationships human: follow-ups in Canadian dollars, a pipeline for pilots, and
              templates that sound like you, not a robot.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/pipeline"
              className="rounded-lg bg-spark-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-spark-700"
            >
              Open pipeline
            </Link>
            <Link
              to="/tasks"
              className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-neutral-900 shadow ring-1 ring-neutral-200 hover:bg-neutral-50"
            >
              Tasks
            </Link>
            <Link
              to="/templates"
              className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-neutral-900 shadow ring-1 ring-neutral-200 hover:bg-neutral-50"
            >
              Templates
            </Link>
          </div>
        </div>
      </header>

      {err ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{err}</div>
      ) : null}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active conversations"
          value={activeConversations}
          hint="People you are actively talking to about Spark."
          tone="green"
        />
        <StatCard
          label="Overdue follow-ups"
          value={overdue.length}
          hint="Past next follow-up — clear these first."
          tone="rose"
        />
        <StatCard
          label="Due in 7 days"
          value={dueSoon.length}
          hint="This week’s calendar pressure."
          tone="amber"
        />
        <StatCard
          label="Open pipeline (CAD)"
          value={formatMoneyCents(pipelineValue)}
          hint={`${openPipelineDeals.length} open deal${openPipelineDeals.length === 1 ? "" : "s"} · schools, employers, capital`}
          tone="sky"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-600">Stay one step ahead</h2>
          <p className="text-sm text-neutral-700">
            Smart nudges from your live contact data — plus links into pipeline, tasks, and templates (no extra API
            keys).
          </p>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {suggestions.map((s) => (
              <li key={s.id}>
                <Link
                  to={s.href}
                  className={`block h-full rounded-xl border p-4 transition hover:ring-2 hover:ring-spark-300/40 ${suggestionTone[s.tone]}`}
                >
                  <div className="text-sm font-bold text-neutral-900">{s.title}</div>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-700">{s.detail}</p>
                  <span className="mt-3 inline-block text-xs font-semibold text-spark-800">Go →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-neutral-200/90 bg-white/95 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-neutral-900">Next tasks</h2>
            <Link to="/tasks" className="text-xs font-semibold text-spark-800 hover:underline">
              All tasks
            </Link>
          </div>
          <ul className="mt-3 space-y-3">
            {tasks.length === 0 ? (
              <li className="text-sm text-neutral-600">
                No open tasks — add one from{" "}
                <Link className="font-medium text-spark-800 underline" to="/tasks">
                  Tasks
                </Link>{" "}
                or a contact.
              </li>
            ) : (
              tasks.map((t) => (
                <li key={t.id} className="rounded-lg border border-neutral-100 bg-neutral-50/80 px-3 py-2">
                  <div className="text-sm font-medium text-neutral-900">{t.title}</div>
                  <div className="mt-1 text-xs text-neutral-600">
                    {t.due_date ? <>Due {formatDateMedium(t.due_date)}</> : <>No due date</>}
                    {t.contact_id ? (
                      <>
                        {" · "}
                        <Link className="text-spark-800 hover:underline" to={`/contacts/${t.contact_id}`}>
                          Contact
                        </Link>
                      </>
                    ) : null}
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-neutral-200/90 bg-white/95 shadow-sm">
          <div className="border-b border-neutral-100 px-4 py-3">
            <h2 className="text-sm font-bold text-neutral-900">Overdue</h2>
          </div>
          <ul className="divide-y divide-neutral-100">
            {overdue.length === 0 ? (
              <li className="px-4 py-6 text-sm text-neutral-600">None — breathe.</li>
            ) : (
              overdue.slice(0, 8).map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <Link
                      className="truncate font-medium text-neutral-900 hover:text-spark-800"
                      to={`/contacts/${c.id}`}
                    >
                      {c.full_name}
                    </Link>
                    <div className="truncate text-xs text-neutral-600">{c.organization ?? "—"}</div>
                  </div>
                  <FollowUpIndicator bucket={followUpBucket(c.next_follow_up_date)} />
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="rounded-xl border border-neutral-200/90 bg-white/95 shadow-sm">
          <div className="border-b border-neutral-100 px-4 py-3">
            <h2 className="text-sm font-bold text-neutral-900">Due this week</h2>
          </div>
          <ul className="divide-y divide-neutral-100">
            {dueSoon.length === 0 ? (
              <li className="px-4 py-6 text-sm text-neutral-600">Nothing scheduled.</li>
            ) : (
              dueSoon.slice(0, 8).map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <Link
                      className="truncate font-medium text-neutral-900 hover:text-spark-800"
                      to={`/contacts/${c.id}`}
                    >
                      {c.full_name}
                    </Link>
                    <div className="truncate text-xs font-medium text-neutral-700">
                      {formatDateMedium(c.next_follow_up_date)}
                    </div>
                  </div>
                  <FollowUpIndicator bucket={followUpBucket(c.next_follow_up_date)} />
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-neutral-200/90 bg-white/95 shadow-sm">
          <div className="border-b border-neutral-100 px-4 py-3">
            <h2 className="text-sm font-bold text-neutral-900">High-value relationships</h2>
          </div>
          <ul className="divide-y divide-neutral-100">
            {highValue.slice(0, 10).map((c) => (
              <li key={c.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <Link className="font-medium text-neutral-900 hover:text-spark-800" to={`/contacts/${c.id}`}>
                    {c.full_name}
                  </Link>
                  <Badge tone="green">{c.strategic_value === "critical" ? "Critical" : "High"}</Badge>
                </div>
                <div className="text-xs text-neutral-600">
                  {c.organization ?? "—"} · {CONTACT_TYPE_LABEL[c.contact_type]}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-neutral-200/90 bg-white/95 shadow-sm">
          <div className="border-b border-neutral-100 px-4 py-3">
            <h2 className="text-sm font-bold text-neutral-900">Contacts by type</h2>
          </div>
          <ul className="divide-y divide-neutral-100 px-4 py-2">
            {(Object.keys(CONTACT_TYPE_LABEL) as ContactType[]).map((t) => (
              <li key={t} className="flex items-center justify-between py-2 text-sm">
                <span className="text-neutral-700">{CONTACT_TYPE_LABEL[t]}</span>
                <span className="font-medium tabular-nums text-neutral-900">{countsByType.get(t) ?? 0}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-xl border border-neutral-200/90 bg-white/95 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 px-4 py-3">
          <h2 className="text-xs font-bold uppercase tracking-wide text-neutral-500">Recent interactions</h2>
          <Link to="/activity" className="text-xs font-semibold text-spark-800 hover:text-spark-900">
            View all →
          </Link>
        </div>
        <ul className="divide-y divide-neutral-100">
          {recent.length === 0 ? (
            <li className="px-4 py-6 text-sm text-neutral-600">No interactions logged yet.</li>
          ) : (
            recent.map((r) => (
              <li key={r.id} className="px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="neutral">{INTERACTION_LABEL[r.interaction_type]}</Badge>
                  <span className="text-xs font-medium text-neutral-700">{formatDateMedium(r.occurred_on)}</span>
                </div>
                <div className="mt-1 text-sm text-neutral-900">{r.summary}</div>
                <div className="mt-1 text-xs text-neutral-600">
                  <Link className="font-medium hover:text-spark-800" to={`/contacts/${r.contact.id}`}>
                    {r.contact.full_name}
                  </Link>
                  {r.contact.organization ? ` · ${r.contact.organization}` : ""}
                </div>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
