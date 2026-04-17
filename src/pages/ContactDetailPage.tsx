import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Modal } from "@/components/Modal";
import { NextBestActionChip } from "@/components/NextBestActionChip";
import { Select } from "@/components/Select";
import { Textarea } from "@/components/Textarea";
import { ContactForm } from "@/components/ContactForm";
import { FollowUpIndicator } from "@/components/FollowUpIndicator";
import {
  deleteContact,
  fetchContact,
  fetchInteractions,
  insertInteraction,
  updateContact,
} from "@/lib/api";
import {
  fetchTasksForContact,
  insertTask,
  updateTask,
} from "@/lib/apiCrmPlus";
import { addDaysLocalYmd, formatDateMedium, localTodayYmd } from "@/lib/dates";
import { followUpBucket } from "@/lib/followUp";
import {
  INTERACTION_LABEL,
  CONTACT_TYPE_LABEL,
  RELATIONSHIP_LABEL,
  STATUS_LABEL,
  STRATEGIC_LABEL,
} from "@/lib/labels";
import { nextBestAction } from "@/lib/nextBestAction";
import type { Contact, ContactUpdate, InteractionType } from "@/types";
import type { CrmTask } from "@/types/crmPlus";

const INTERACTION_TYPES = Object.keys(INTERACTION_LABEL) as InteractionType[];

export function ContactDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contact, setContact] = useState<Contact | null>(null);
  const [notes, setNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [iType, setIType] = useState<InteractionType>("note");
  const [iDate, setIDate] = useState(() => localTodayYmd());
  const [iSummary, setISummary] = useState("");
  const [iNext, setINext] = useState("");
  const [iOutcome, setIOutcome] = useState("");
  const [iSaving, setISaving] = useState(false);

  const [status, setStatus] = useState<Contact["current_status"]>("no_contact");
  const [nextFu, setNextFu] = useState("");
  const [quickErr, setQuickErr] = useState<string | null>(null);

  const [interactions, setInteractions] = useState<
    Awaited<ReturnType<typeof fetchInteractions>>
  >([]);

  const [crmTasks, setCrmTasks] = useState<CrmTask[]>([]);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDue, setTaskDue] = useState("");
  const [taskSaving, setTaskSaving] = useState(false);

  const reloadInteractions = useCallback(async () => {
    if (!id) return;
    const list = await fetchInteractions(id);
    setInteractions(list);
  }, [id]);

  const reloadTasks = useCallback(async () => {
    if (!id) return;
    try {
      const list = await fetchTasksForContact(id);
      setCrmTasks(list);
    } catch {
      setCrmTasks([]);
    }
  }, [id]);

  useEffect(() => {
    let alive = true;
    if (!id) return;
    Promise.all([fetchContact(id), fetchInteractions(id), fetchTasksForContact(id).catch(() => [])])
      .then(([c, ints, tlist]) => {
        if (!alive) return;
        if (!c) {
          setContact(null);
          setErr("Contact not found.");
          return;
        }
        setContact(c);
        setNotes(c.notes ?? "");
        setStatus(c.current_status);
        setNextFu(c.next_follow_up_date ?? "");
        setInteractions(ints);
        setCrmTasks(tlist as CrmTask[]);
      })
      .catch((e: unknown) => {
        if (!alive) return;
        setErr(e instanceof Error ? e.message : "Could not load contact.");
      });
    return () => {
      alive = false;
    };
  }, [id]);

  const latest = interactions[0] ?? null;
  const nba = useMemo(
    () => (contact ? nextBestAction(contact, latest) : ""),
    [contact, latest]
  );

  async function saveNotes() {
    if (!contact) return;
    setSavingNotes(true);
    setQuickErr(null);
    try {
      const updated = await updateContact(contact.id, { notes: notes || null });
      setContact(updated);
    } catch (e: unknown) {
      setQuickErr(e instanceof Error ? e.message : "Could not save notes.");
    } finally {
      setSavingNotes(false);
    }
  }

  async function saveQuick() {
    if (!contact) return;
    setQuickErr(null);
    try {
      const updated = await updateContact(contact.id, {
        current_status: status,
        next_follow_up_date: nextFu.trim() ? nextFu : null,
      });
      setContact(updated);
    } catch (e: unknown) {
      setQuickErr(e instanceof Error ? e.message : "Could not save updates.");
    }
  }

  async function addTaskForContact(e: React.FormEvent) {
    e.preventDefault();
    if (!contact || !taskTitle.trim()) return;
    setTaskSaving(true);
    setQuickErr(null);
    try {
      await insertTask({
        contact_id: contact.id,
        title: taskTitle.trim(),
        due_date: taskDue.trim() || null,
        is_done: false,
        source: "manual",
        notes: null,
      });
      setTaskTitle("");
      setTaskDue("");
      await reloadTasks();
    } catch (er: unknown) {
      setQuickErr(er instanceof Error ? er.message : "Could not add task.");
    } finally {
      setTaskSaving(false);
    }
  }

  async function togglePin() {
    if (!contact) return;
    const updated = await updateContact(contact.id, {
      is_pinned: !contact.is_pinned,
    });
    setContact(updated);
  }

  async function addInteraction(e: React.FormEvent) {
    e.preventDefault();
    if (!contact) return;
    if (!iSummary.trim()) {
      setQuickErr("Interaction summary is required.");
      return;
    }
    setQuickErr(null);
    setISaving(true);
    try {
      await insertInteraction({
        contact_id: contact.id,
        interaction_type: iType,
        occurred_on: iDate,
        summary: iSummary.trim(),
        next_step: iNext.trim() || null,
        outcome: iOutcome.trim() || null,
      });

      const last = contact.last_contact_date;
      const newer =
        !last || iDate > last ? iDate : last;
      const updated = await updateContact(contact.id, {
        last_contact_date: newer,
      });
      setContact(updated);
      setISummary("");
      setINext("");
      setIOutcome("");
      setIType("note");
      setIDate(localTodayYmd());
      await reloadInteractions();
    } catch (er: unknown) {
      setQuickErr(er instanceof Error ? er.message : "Could not add interaction.");
    } finally {
      setISaving(false);
    }
  }

  if (!id) return null;

  if (err && !contact) {
    return (
      <div className="space-y-3">
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {err}
        </div>
        <Link className="text-sm font-medium text-spark-800" to="/contacts">
          ← Back to contacts
        </Link>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="text-sm text-neutral-600">
        Loading…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link className="text-sm font-medium text-spark-800" to="/contacts">
            ← Contacts
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
              {contact.full_name}
            </h1>
            {contact.is_pinned ? <Badge tone="amber">Pinned</Badge> : null}
            <FollowUpIndicator bucket={followUpBucket(contact.next_follow_up_date)} />
          </div>
          <div className="mt-1 text-sm text-neutral-600">
            {contact.organization ?? "—"}
            {contact.role_or_title ? ` · ${contact.role_or_title}` : ""}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge tone="neutral">{CONTACT_TYPE_LABEL[contact.contact_type]}</Badge>
            <Badge tone="green">{STATUS_LABEL[contact.current_status]}</Badge>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => void togglePin()}>
            {contact.is_pinned ? "Unpin" : "Pin"}
          </Button>
          <Button variant="ghost" onClick={() => setEditOpen(true)}>
            Edit
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              if (!confirm("Delete this contact? This cannot be undone.")) return;
              try {
                await deleteContact(contact.id);
                void navigate("/contacts");
              } catch (e: unknown) {
                setQuickErr(e instanceof Error ? e.message : "Could not delete.");
              }
            }}
          >
            Delete
          </Button>
        </div>
      </div>

      {quickErr ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {quickErr}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <NextBestActionChip text={nba} />
      </div>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-neutral-200/90 bg-white p-4 shadow-sm lg:col-span-1">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Profile
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                Email
              </dt>
              <dd className="text-neutral-900">{contact.email ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                Phone
              </dt>
              <dd className="text-neutral-900">{contact.phone ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                Web
              </dt>
              <dd className="break-all text-neutral-900">
                {contact.linkedin_or_website ? (
                  <a
                    className="text-spark-800 hover:underline"
                    href={contact.linkedin_or_website}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {contact.linkedin_or_website}
                  </a>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                Introduced by
              </dt>
              <dd className="text-neutral-900">{contact.who_introduced_them ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                Last contact
              </dt>
              <dd className="text-neutral-900">
                {formatDateMedium(contact.last_contact_date)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                Relationship
              </dt>
              <dd className="text-neutral-900">
                {RELATIONSHIP_LABEL[contact.relationship_strength]}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                Strategic value
              </dt>
              <dd className="text-neutral-900">
                {STRATEGIC_LABEL[contact.strategic_value]}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                Tags
              </dt>
              <dd className="flex flex-wrap gap-1">
                {contact.tags?.length ? (
                  contact.tags.map((t) => (
                    <Badge key={t} tone="neutral">
                      {t}
                    </Badge>
                  ))
                ) : (
                  <span className="text-neutral-700">—</span>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-neutral-200/90 bg-white p-4 shadow-sm lg:col-span-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Quick updates
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Select
              label="Status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as Contact["current_status"])
              }
            >
              {Object.entries(STATUS_LABEL).map(([k, lab]) => (
                <option key={k} value={k}>
                  {lab}
                </option>
              ))}
            </Select>
            <div>
              <Input
                label="Next follow-up"
                type="date"
                value={nextFu}
                onChange={(e) => setNextFu(e.target.value)}
              />
              <div className="mt-2 flex flex-wrap gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  className="px-2 py-1 text-xs"
                  onClick={() => setNextFu(localTodayYmd())}
                >
                  Today
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="px-2 py-1 text-xs"
                  onClick={() => setNextFu(addDaysLocalYmd(localTodayYmd(), 3))}
                >
                  +3d
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="px-2 py-1 text-xs"
                  onClick={() => setNextFu(addDaysLocalYmd(localTodayYmd(), 7))}
                >
                  +1w
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="px-2 py-1 text-xs"
                  onClick={() => setNextFu("")}
                >
                  Clear
                </Button>
              </div>
            </div>
            <div className="flex items-end">
              <Button className="w-full" onClick={() => void saveQuick()}>
                Save status & follow-up
              </Button>
            </div>
          </div>

          <div className="mt-5 border-t border-neutral-100 pt-4">
            <h3 className="text-sm font-semibold text-neutral-900">Internal notes</h3>
            <p className="mt-1 text-xs text-neutral-600">
              Standing context on this relationship (separate from interaction log entries).
            </p>
            <div className="mt-2 space-y-2">
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={6} />
              <Button variant="ghost" onClick={() => void saveNotes()} disabled={savingNotes}>
                {savingNotes ? "Saving…" : "Save notes"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-northern-200/60 bg-gradient-to-br from-white to-northern-50/30 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wide text-northern-900">
            Tasks for this person
          </h2>
          <Link
            to="/tasks"
            className="text-xs font-semibold text-spark-800 hover:underline"
          >
            All tasks
          </Link>
        </div>
        <form className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end" onSubmit={addTaskForContact}>
          <div className="min-w-[200px] flex-1">
            <Input label="Title" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
          </div>
          <div className="sm:w-44">
            <Input label="Due" type="date" value={taskDue} onChange={(e) => setTaskDue(e.target.value)} />
          </div>
          <Button type="submit" disabled={taskSaving}>
            {taskSaving ? "Adding…" : "Add task"}
          </Button>
        </form>
        <ul className="mt-4 divide-y divide-neutral-100 rounded-lg border border-neutral-100 bg-white/80">
          {crmTasks.filter((t) => !t.is_done).length === 0 ? (
            <li className="px-3 py-4 text-sm text-neutral-600">No open tasks.</li>
          ) : (
            crmTasks
              .filter((t) => !t.is_done)
              .map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <div>
                    <div className="text-sm font-medium text-neutral-900">{t.title}</div>
                    <div className="text-xs text-neutral-600">
                      {t.due_date ? `Due ${formatDateMedium(t.due_date)}` : "No due date"}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    className="shrink-0 text-xs"
                    onClick={async () => {
                      try {
                        await updateTask(t.id, { is_done: true });
                        await reloadTasks();
                      } catch (er: unknown) {
                        setQuickErr(er instanceof Error ? er.message : "Could not update task.");
                      }
                    }}
                  >
                    Done
                  </Button>
                </li>
              ))
          )}
        </ul>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-neutral-200/90 bg-white p-4 shadow-sm">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Log interaction
          </h2>
          <p className="mt-1 text-xs text-neutral-600">
            <span className="font-medium text-neutral-800">Occurred on</span> defaults to{" "}
            <strong>today</strong> in your timezone. Change it if you are backdating a touchpoint.
          </p>
          <form className="mt-3 space-y-3" onSubmit={addInteraction}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Select label="Type" value={iType} onChange={(e) => setIType(e.target.value as InteractionType)}>
                {INTERACTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {INTERACTION_LABEL[t]}
                  </option>
                ))}
              </Select>
              <div>
                <Input label="Occurred on" type="date" value={iDate} onChange={(e) => setIDate(e.target.value)} />
                <div className="mt-2 flex flex-wrap gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    className="px-2 py-1 text-xs"
                    onClick={() => setIDate(localTodayYmd())}
                  >
                    Today
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="px-2 py-1 text-xs"
                    onClick={() => setIDate(addDaysLocalYmd(localTodayYmd(), -1))}
                  >
                    Yesterday
                  </Button>
                </div>
              </div>
            </div>
            <Textarea
              label="Summary"
              value={iSummary}
              onChange={(e) => setISummary(e.target.value)}
              placeholder="What happened?"
            />
            <Textarea
              label="Next step"
              value={iNext}
              onChange={(e) => setINext(e.target.value)}
              placeholder="Your next move with them"
            />
            <Input
              label="Outcome (optional)"
              value={iOutcome}
              onChange={(e) => setIOutcome(e.target.value)}
            />
            <Button type="submit" disabled={iSaving}>
              {iSaving ? "Saving…" : "Add to timeline"}
            </Button>
          </form>
        </div>

        <div className="rounded-lg border border-neutral-200/90 bg-white shadow-sm">
          <div className="border-b border-neutral-100 px-4 py-3">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Interaction timeline
            </h2>
            <p className="mt-1 text-xs text-neutral-600">Newest first.</p>
          </div>
          <ul className="max-h-[560px] divide-y divide-neutral-100 overflow-y-auto">
            {interactions.length === 0 ? (
              <li className="px-4 py-6 text-sm text-neutral-600">No interactions yet.</li>
            ) : (
              interactions.map((it) => (
                <li key={it.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">{INTERACTION_LABEL[it.interaction_type]}</Badge>
                    <span className="text-xs font-medium text-neutral-700">
                      {formatDateMedium(it.occurred_on)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-neutral-900">{it.summary}</p>
                  {it.next_step ? (
                    <p className="mt-2 text-xs text-neutral-700">
                      <span className="font-semibold text-neutral-900">Next step:</span>{" "}
                      {it.next_step}
                    </p>
                  ) : null}
                  {it.outcome ? (
                    <p className="mt-1 text-xs text-neutral-600">
                      <span className="font-semibold text-neutral-800">Outcome:</span>{" "}
                      {it.outcome}
                    </p>
                  ) : null}
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      <Modal open={editOpen} title="Edit contact" onClose={() => setEditOpen(false)}>
        <ContactForm
          initial={contact}
          onCancel={() => setEditOpen(false)}
          onSaved={(c) => {
            setContact(c);
            setStatus(c.current_status);
            setNextFu(c.next_follow_up_date ?? "");
            setNotes(c.notes ?? "");
            setEditOpen(false);
          }}
          save={async (row) => {
            const patch: ContactUpdate = {
              full_name: row.full_name,
              organization: row.organization,
              role_or_title: row.role_or_title,
              contact_type: row.contact_type,
              email: row.email,
              phone: row.phone,
              linkedin_or_website: row.linkedin_or_website,
              notes: row.notes,
              relationship_strength: row.relationship_strength,
              current_status: row.current_status,
              last_contact_date: row.last_contact_date,
              next_follow_up_date: row.next_follow_up_date,
              who_introduced_them: row.who_introduced_them,
              strategic_value: row.strategic_value,
              tags: row.tags,
              is_pinned: row.is_pinned,
            };
            return updateContact(contact.id, patch);
          }}
        />
      </Modal>
    </div>
  );
}
