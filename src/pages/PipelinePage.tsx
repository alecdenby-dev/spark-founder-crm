import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Select } from "@/components/Select";
import { Textarea } from "@/components/Textarea";
import { formatDateMedium } from "@/lib/dates";
import {
  fetchContactNames,
  fetchDeals,
  insertDeal,
  moveDealStage,
} from "@/lib/apiCrmPlus";
import { formatMoneyCents, parseDollarsToCents } from "@/lib/money";
import { DEAL_STAGE_LABEL, DEAL_STAGE_ORDER } from "@/lib/labelsCrm";
import type { Deal, DealStage } from "@/types/crmPlus";

export function PipelinePage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [names, setNames] = useState<{ id: string; full_name: string }[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [newTitle, setNewTitle] = useState("");
  const [newContactId, setNewContactId] = useState("");
  const [newStage, setNewStage] = useState<DealStage>("lead");
  const [newValue, setNewValue] = useState("");
  const [newExpected, setNewExpected] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    const [d, n] = await Promise.all([fetchDeals(), fetchContactNames()]);
    setDeals(d);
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
        setErr(e instanceof Error ? e.message : "Could not load pipeline.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reload]);

  const nameById = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of names) m.set(r.id, r.full_name);
    return m;
  }, [names]);

  const byStage = useMemo(() => {
    const m = new Map<DealStage, Deal[]>();
    for (const s of DEAL_STAGE_ORDER) m.set(s, []);
    for (const d of deals) {
      const list = m.get(d.stage) ?? [];
      list.push(d);
      m.set(d.stage, list);
    }
    return m;
  }, [deals]);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) {
      setErr("Deal title is required.");
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      await insertDeal({
        title: newTitle.trim(),
        contact_id: newContactId || null,
        stage: newStage,
        value_cents: parseDollarsToCents(newValue),
        probability: null,
        expected_close: newExpected.trim() || null,
        notes: newNotes.trim() || null,
      });
      setNewTitle("");
      setNewContactId("");
      setNewStage("lead");
      setNewValue("");
      setNewExpected("");
      setNewNotes("");
      await reload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Could not create deal.");
    } finally {
      setSaving(false);
    }
  }

  async function onStageChange(id: string, stage: DealStage) {
    try {
      const updated = await moveDealStage(id, stage);
      setDeals((prev) => prev.map((d) => (d.id === id ? updated : d)));
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Could not move deal.");
    }
  }

  if (loading) {
    return <div className="text-sm text-neutral-600">Loading pipeline…</div>;
  }

  return (
    <div className="space-y-8">
      <header className="rounded-2xl border border-spark-200/60 bg-gradient-to-br from-white via-spark-50/40 to-northern-50/50 p-6 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-spark-800">
              Partnerships & revenue
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
              Pipeline
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-700">
              Track schools, employers, and investors the same way you would in a grown-up CRM —
              stages, expected close, and deal value in{" "}
              <span className="font-semibold text-spark-900">CAD</span>. Nothing falls through
              the cracks while you ship Spark for students.
            </p>
          </div>
          <Link
            to="/templates"
            className="shrink-0 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-spark-900 shadow ring-1 ring-spark-200/80 hover:bg-spark-50"
          >
            Email templates →
          </Link>
        </div>
      </header>

      {err ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {err}
        </div>
      ) : null}

      <section className="rounded-xl border border-neutral-200/90 bg-white/90 p-5 shadow-sm backdrop-blur">
        <h2 className="text-sm font-bold text-neutral-900">New deal</h2>
        <p className="mt-1 text-xs text-neutral-600">
          Drop in a partnership conversation — link a contact when you have one.
        </p>
        <form className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4" onSubmit={onCreate}>
          <Input label="Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
          <Select label="Contact" value={newContactId} onChange={(e) => setNewContactId(e.target.value)}>
            <option value="">— Optional —</option>
            {names.map((n) => (
              <option key={n.id} value={n.id}>
                {n.full_name}
              </option>
            ))}
          </Select>
          <Select label="Stage" value={newStage} onChange={(e) => setNewStage(e.target.value as DealStage)}>
            {DEAL_STAGE_ORDER.map((s) => (
              <option key={s} value={s}>
                {DEAL_STAGE_LABEL[s]}
              </option>
            ))}
          </Select>
          <Input
            label="Value (CAD)"
            inputMode="decimal"
            placeholder="0"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
          />
          <Input
            label="Expected close"
            type="date"
            value={newExpected}
            onChange={(e) => setNewExpected(e.target.value)}
          />
          <div className="md:col-span-2">
            <Textarea label="Notes" rows={2} value={newNotes} onChange={(e) => setNewNotes(e.target.value)} />
          </div>
          <div className="flex items-end md:col-span-2 lg:col-span-1">
            <Button type="submit" className="w-full" disabled={saving}>
              {saving ? "Saving…" : "Add to pipeline"}
            </Button>
          </div>
        </form>
      </section>

      <section className="overflow-x-auto pb-2">
        <div className="flex min-w-[920px] gap-3">
          {DEAL_STAGE_ORDER.map((stage) => (
            <div
              key={stage}
              className="flex w-52 shrink-0 flex-col rounded-xl border border-neutral-200/80 bg-white/95 shadow-sm"
            >
              <div className="border-b border-neutral-100 bg-gradient-to-r from-spark-50/80 to-transparent px-3 py-2.5">
                <div className="text-xs font-bold uppercase tracking-wide text-neutral-600">
                  {DEAL_STAGE_LABEL[stage]}
                </div>
                <div className="text-[11px] text-neutral-500">
                  {(byStage.get(stage) ?? []).length} deal
                  {(byStage.get(stage) ?? []).length === 1 ? "" : "s"}
                </div>
              </div>
              <ul className="flex max-h-[min(70vh,640px)] flex-col gap-2 overflow-y-auto p-2">
                {(byStage.get(stage) ?? []).map((d) => (
                  <li
                    key={d.id}
                    className="rounded-lg border border-neutral-200/90 bg-gradient-to-b from-white to-neutral-50/80 p-3 shadow-sm"
                  >
                    <div className="font-semibold text-neutral-900">{d.title}</div>
                    <div className="mt-1 text-xs text-neutral-600">
                      {d.contact_id ? (
                        <Link className="font-medium text-spark-800 hover:underline" to={`/contacts/${d.contact_id}`}>
                          {nameById.get(d.contact_id) ?? "Contact"}
                        </Link>
                      ) : (
                        "No contact linked"
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge tone="green">{formatMoneyCents(d.value_cents)}</Badge>
                      {d.expected_close ? (
                        <span className="text-[11px] text-neutral-600">
                          Close {formatDateMedium(d.expected_close)}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-2">
                      <Select
                        label="Move to"
                        value={d.stage}
                        onChange={(e) => void onStageChange(d.id, e.target.value as DealStage)}
                      >
                        {DEAL_STAGE_ORDER.map((s) => (
                          <option key={s} value={s}>
                            {DEAL_STAGE_LABEL[s]}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
