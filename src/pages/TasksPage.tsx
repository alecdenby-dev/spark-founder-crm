import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Select } from "@/components/Select";
import { formatDateMedium } from "@/lib/dates";
import {
  fetchContactNames,
  fetchOpenTasksWithContacts,
  insertTask,
  updateTask,
} from "@/lib/apiCrmPlus";
import type { CrmTaskWithContact } from "@/lib/apiCrmPlus";

export function TasksPage() {
  const [tasks, setTasks] = useState<CrmTaskWithContact[]>([]);
  const [names, setNames] = useState<{ id: string; full_name: string }[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [contactId, setContactId] = useState("");
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    const [t, n] = await Promise.all([fetchOpenTasksWithContacts(120), fetchContactNames()]);
    setTasks(t);
    setNames(n);
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    reload()
      .then(() => {
        if (alive) setErr(null);
      })
      .catch((e: unknown) => {
        if (!alive) return;
        setErr(e instanceof Error ? e.message : "Could not load tasks.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reload]);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setErr("Task title is required.");
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      await insertTask({
        title: title.trim(),
        contact_id: contactId || null,
        due_date: due.trim() || null,
        is_done: false,
        source: "manual",
        notes: null,
      });
      setTitle("");
      setDue("");
      setContactId("");
      await reload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Could not add task.");
    } finally {
      setSaving(false);
    }
  }

  async function complete(id: string) {
    try {
      await updateTask(id, { is_done: true });
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Could not update task.");
    }
  }

  if (loading) {
    return <div className="text-sm text-neutral-600">Loading tasks…</div>;
  }

  return (
    <div className="space-y-8">
      <header className="rounded-2xl border border-northern-200/70 bg-gradient-to-br from-northern-50/80 via-white to-maple-50/40 p-6 shadow-soft">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-northern-800">
          Stay one step ahead
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">Tasks</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-700">
          Turn meeting outcomes into concrete next steps — follow-ups, pilot prep, investor updates.
          These are your founder to-dos, wired to people when it helps.
        </p>
      </header>

      {err ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {err}
        </div>
      ) : null}

      <section className="rounded-xl border border-neutral-200/90 bg-white/90 p-5 shadow-sm">
        <h2 className="text-sm font-bold text-neutral-900">Quick capture</h2>
        <form className="mt-3 flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end" onSubmit={addTask}>
          <div className="min-w-[200px] flex-1">
            <Input label="What needs doing?" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="md:w-44">
            <Input label="Due" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          </div>
          <Select label="For contact" value={contactId} onChange={(e) => setContactId(e.target.value)}>
            <option value="">— Anyone —</option>
            {names.map((n) => (
              <option key={n.id} value={n.id}>
                {n.full_name}
              </option>
            ))}
          </Select>
          <Button type="submit" disabled={saving}>
            {saving ? "Adding…" : "Add task"}
          </Button>
        </form>
      </section>

      <section className="rounded-xl border border-neutral-200/90 bg-white/90 shadow-sm">
        <div className="border-b border-neutral-100 px-5 py-3">
          <h2 className="text-sm font-bold text-neutral-900">Open</h2>
          <p className="text-xs text-neutral-600">{tasks.length} open task{tasks.length === 1 ? "" : "s"}</p>
        </div>
        <ul className="divide-y divide-neutral-100">
          {tasks.length === 0 ? (
            <li className="px-5 py-10 text-center text-sm text-neutral-600">
              You are all caught up — or tables are not migrated yet. Run{" "}
              <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs">schema_features_growth.sql</code> in
              Supabase.
            </li>
          ) : (
            tasks.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <div className="font-medium text-neutral-900">{t.title}</div>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-neutral-600">
                    {t.due_date ? (
                      <span className="font-medium text-neutral-800">Due {formatDateMedium(t.due_date)}</span>
                    ) : (
                      <span>No due date</span>
                    )}
                    {t.contact_id && t.contacts?.full_name ? (
                      <Link className="text-spark-800 hover:underline" to={`/contacts/${t.contact_id}`}>
                        {t.contacts.full_name}
                      </Link>
                    ) : null}
                    {t.source !== "manual" ? <span className="text-neutral-500">· {t.source}</span> : null}
                  </div>
                </div>
                <Button variant="ghost" onClick={() => void complete(t.id)}>
                  Done
                </Button>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
