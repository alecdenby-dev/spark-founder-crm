import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Modal } from "@/components/Modal";
import { Select } from "@/components/Select";
import { Textarea } from "@/components/Textarea";
import {
  fetchContactsBrief,
  fetchSupportTickets,
  insertSupportTicket,
  updateSupportTicket,
} from "@/lib/apiOps";
import { formatDateMedium } from "@/lib/dates";
import type { Contact } from "@/types";
import type { SupportPriority, SupportTicket, SupportTicketStatus } from "@/types/ops";

const STATUSES: SupportTicketStatus[] = ["open", "pending", "resolved", "archived"];
const PRIOS: SupportPriority[] = ["low", "medium", "high", "urgent"];

export function SupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [contacts, setContacts] = useState<Pick<Contact, "id" | "full_name" | "organization">[]>(
    []
  );
  const [err, setErr] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [subj, setSubj] = useState("");
  const [cid, setCid] = useState("");
  const [prio, setPrio] = useState<SupportPriority>("medium");
  const [det, setDet] = useState("");
  const [creating, setCreating] = useState(false);

  const [resNotes, setResNotes] = useState("");
  const [detEdit, setDetEdit] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const reload = useCallback(async () => {
    setErr(null);
    const [t, c] = await Promise.all([fetchSupportTickets(), fetchContactsBrief()]);
    setTickets(t);
    setContacts(c);
  }, []);

  useEffect(() => {
    void reload().catch((e: unknown) =>
      setErr(e instanceof Error ? e.message : "Could not load support inbox.")
    );
  }, [reload]);

  const editing = editId ? tickets.find((t) => t.id === editId) : null;

  useEffect(() => {
    if (!editing) {
      setResNotes("");
      setDetEdit("");
      return;
    }
    setResNotes(editing.resolution_notes ?? "");
    setDetEdit(editing.details ?? "");
  }, [editing]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!subj.trim()) return;
    setCreating(true);
    try {
      await insertSupportTicket({
        subject: subj.trim(),
        contact_id: cid || null,
        status: "open",
        priority: prio,
        channel: "inbound",
        details: det.trim() || null,
        resolution_notes: null,
      });
      setCreateOpen(false);
      setSubj("");
      setCid("");
      setPrio("medium");
      setDet("");
      await reload();
    } catch (er: unknown) {
      setErr(er instanceof Error ? er.message : "Could not create ticket.");
    } finally {
      setCreating(false);
    }
  }

  async function patchTicket(id: string, patch: Partial<SupportTicket>) {
    try {
      const u = await updateSupportTicket(id, patch);
      setTickets((prev) => prev.map((t) => (t.id === id ? u : t)));
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Update failed.");
    }
  }

  async function saveEdit() {
    if (!editId) return;
    setSavingEdit(true);
    try {
      const u = await updateSupportTicket(editId, {
        details: detEdit.trim() || null,
        resolution_notes: resNotes.trim() || null,
      });
      setTickets((prev) => prev.map((t) => (t.id === editId ? u : t)));
      setEditId(null);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setSavingEdit(false);
    }
  }

  function contactLabel(id: string | null) {
    if (!id) return "—";
    const c = contacts.find((x) => x.id === id);
    return c ? `${c.full_name}${c.organization ? ` · ${c.organization}` : ""}` : id;
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 border-b border-neutral-200/90 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-900">Support</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Inbound issues and founder-side customer success — tie to a contact when relevant.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>New ticket</Button>
      </header>

      {err ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {err}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-neutral-200/90 bg-white shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="px-4 py-2.5">Subject</th>
              <th className="px-4 py-2.5">Contact</th>
              <th className="px-4 py-2.5">Priority</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {tickets.map((t) => (
              <tr key={t.id} className="hover:bg-neutral-50/80">
                <td className="px-4 py-2.5">
                  <button
                    type="button"
                    className="text-left font-medium text-spark-800 hover:underline"
                    onClick={() => setEditId(t.id)}
                  >
                    {t.subject}
                  </button>
                </td>
                <td className="px-4 py-2.5 text-neutral-700">
                  {t.contact_id ? (
                    <Link className="hover:underline" to={`/contacts/${t.contact_id}`}>
                      {contactLabel(t.contact_id)}
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-4 py-2.5">
                  <Select
                    value={t.priority}
                    onChange={(e) =>
                      void patchTicket(t.id, {
                        priority: e.target.value as SupportPriority,
                      })
                    }
                  >
                    {PRIOS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </Select>
                </td>
                <td className="px-4 py-2.5">
                  <Select
                    value={t.status}
                    onChange={(e) =>
                      void patchTicket(t.id, {
                        status: e.target.value as SupportTicketStatus,
                      })
                    }
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 text-xs text-neutral-600">
                  {formatDateMedium(t.updated_at.slice(0, 10))}
                </td>
              </tr>
            ))}
            {tickets.length === 0 ? (
              <tr>
                <td className="px-4 py-10 text-center text-neutral-600" colSpan={5}>
                  No tickets. Run{" "}
                  <code className="rounded bg-neutral-100 px-1">schema_extensions_ops.sql</code> if
                  this section errors.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <Modal open={createOpen} title="New support ticket" onClose={() => setCreateOpen(false)}>
        <form className="space-y-3" onSubmit={create}>
          <Input label="Subject" value={subj} onChange={(e) => setSubj(e.target.value)} required />
          <Select label="Related contact (optional)" value={cid} onChange={(e) => setCid(e.target.value)}>
            <option value="">—</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name}
                {c.organization ? ` (${c.organization})` : ""}
              </option>
            ))}
          </Select>
          <Select label="Priority" value={prio} onChange={(e) => setPrio(e.target.value as SupportPriority)}>
            {PRIOS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
          <Textarea label="Details" value={det} onChange={(e) => setDet(e.target.value)} rows={5} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={creating}>
              {creating ? "Creating…" : "Create"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(editId)}
        title={editing?.subject ?? "Ticket"}
        onClose={() => setEditId(null)}
      >
        {editing ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge tone="neutral">{editing.channel}</Badge>
              <span className="text-neutral-600">
                Opened {formatDateMedium(editing.created_at.slice(0, 10))}
              </span>
            </div>
            <Textarea label="Case details" value={detEdit} onChange={(e) => setDetEdit(e.target.value)} rows={6} />
            <Textarea
              label="Resolution / internal notes"
              value={resNotes}
              onChange={(e) => setResNotes(e.target.value)}
              rows={4}
            />
            <div className="flex justify-end gap-2 border-t border-neutral-100 pt-3">
              <Button type="button" variant="ghost" onClick={() => setEditId(null)}>
                Close
              </Button>
              <Button type="button" onClick={() => void saveEdit()} disabled={savingEdit}>
                {savingEdit ? "Saving…" : "Save"}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
