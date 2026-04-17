import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Modal } from "@/components/Modal";
import { Select } from "@/components/Select";
import { Textarea } from "@/components/Textarea";
import {
  deleteBudgetAllocation,
  deleteBudgetCategory,
  deleteBudgetSpend,
  fetchBudgetAllocations,
  fetchBudgetCategories,
  fetchBudgetSpends,
  insertBudgetAllocation,
  insertBudgetCategory,
  insertBudgetSpend,
} from "@/lib/apiOps";
import { formatDateMedium, localTodayYmd } from "@/lib/dates";
import { formatMoneyCents, parseDollarsToCents } from "@/lib/money";
import type { BudgetAllocation, BudgetCategory, BudgetSpend } from "@/types/ops";

export function FinancePage() {
  const [cats, setCats] = useState<BudgetCategory[]>([]);
  const [allocs, setAllocs] = useState<BudgetAllocation[]>([]);
  const [spends, setSpends] = useState<BudgetSpend[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const [catOpen, setCatOpen] = useState(false);
  const [catName, setCatName] = useState("");
  const [catPlan, setCatPlan] = useState("");
  const [catNotes, setCatNotes] = useState("");

  const [alOpen, setAlOpen] = useState(false);
  const [alCat, setAlCat] = useState("");
  const [alName, setAlName] = useState("");
  const [alAmt, setAlAmt] = useState("");
  const [alNotes, setAlNotes] = useState("");

  const [spCat, setSpCat] = useState("");
  const [spAlloc, setSpAlloc] = useState("");
  const [spDate, setSpDate] = useState(() => localTodayYmd());
  const [spAmt, setSpAmt] = useState("");
  const [spMemo, setSpMemo] = useState("");
  const [spSaving, setSpSaving] = useState(false);

  const reload = useCallback(async () => {
    setErr(null);
    const [c, a, s] = await Promise.all([
      fetchBudgetCategories(),
      fetchBudgetAllocations(),
      fetchBudgetSpends(250),
    ]);
    setCats(c);
    setAllocs(a);
    setSpends(s);
  }, []);

  useEffect(() => {
    if (cats.length === 0) return;
    setSpCat((prev) => (prev && cats.some((x) => x.id === prev) ? prev : cats[0]!.id));
    setAlCat((prev) => (prev && cats.some((x) => x.id === prev) ? prev : cats[0]!.id));
  }, [cats]);

  useEffect(() => {
    void reload().catch((e: unknown) =>
      setErr(e instanceof Error ? e.message : "Could not load finance data.")
    );
  }, [reload]);

  const totals = useMemo(() => {
    const plan = cats.reduce((sum, c) => sum + (c.annual_plan_cents ?? 0), 0);
    const allocated = allocs.reduce((sum, a) => sum + (a.allocated_cents ?? 0), 0);
    const spent = spends.reduce((sum, s) => sum + (s.amount_cents ?? 0), 0);
    return { plan, allocated, spent };
  }, [cats, allocs, spends]);

  const allocsByCat = useMemo(() => {
    const m = new Map<string, BudgetAllocation[]>();
    for (const a of allocs) {
      const arr = m.get(a.category_id) ?? [];
      arr.push(a);
      m.set(a.category_id, arr);
    }
    return m;
  }, [allocs]);

  const allocOptionsForSpend = useMemo(() => {
    if (!spCat) return [];
    return allocs.filter((a) => a.category_id === spCat);
  }, [allocs, spCat]);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    try {
      await insertBudgetCategory({
        name: catName.trim(),
        annual_plan_cents: parseDollarsToCents(catPlan || "0"),
        sort_order: cats.length,
        notes: catNotes.trim() || null,
      });
      setCatOpen(false);
      setCatName("");
      setCatPlan("");
      setCatNotes("");
      await reload();
    } catch (er: unknown) {
      setErr(er instanceof Error ? er.message : "Could not add category.");
    }
  }

  async function addAllocation(e: React.FormEvent) {
    e.preventDefault();
    if (!alCat) return;
    try {
      await insertBudgetAllocation({
        category_id: alCat,
        name: alName.trim(),
        allocated_cents: parseDollarsToCents(alAmt || "0"),
        sort_order: allocs.filter((x) => x.category_id === alCat).length,
        notes: alNotes.trim() || null,
      });
      setAlOpen(false);
      setAlName("");
      setAlAmt("");
      setAlNotes("");
      await reload();
    } catch (er: unknown) {
      setErr(er instanceof Error ? er.message : "Could not add allocation.");
    }
  }

  async function addSpend(e: React.FormEvent) {
    e.preventDefault();
    if (!spCat || !spAmt.trim()) return;
    setSpSaving(true);
    setErr(null);
    try {
      await insertBudgetSpend({
        category_id: spCat,
        allocation_id: spAlloc || null,
        spent_on: spDate,
        amount_cents: parseDollarsToCents(spAmt),
        memo: spMemo.trim() || null,
      });
      setSpAmt("");
      setSpMemo("");
      setSpDate(localTodayYmd());
      await reload();
    } catch (er: unknown) {
      setErr(er instanceof Error ? er.message : "Could not log spend.");
    } finally {
      setSpSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 border-b border-neutral-200/90 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-900">Finance</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Annual plan by category, internal allocations, and cash-out actuals.
          </p>
        </div>
        <Button onClick={() => setCatOpen(true)}>New budget category</Button>
      </header>

      {err ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {err}
        </div>
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-neutral-200/90 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Annual plan (sum)
          </div>
          <div className="mt-1 text-2xl font-semibold text-neutral-900">
            {formatMoneyCents(totals.plan)}
          </div>
        </div>
        <div className="rounded-lg border border-neutral-200/90 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Allocated (sum)
          </div>
          <div className="mt-1 text-2xl font-semibold text-spark-900">
            {formatMoneyCents(totals.allocated)}
          </div>
        </div>
        <div className="rounded-lg border border-neutral-200/90 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Spent (logged)
          </div>
          <div className="mt-1 text-2xl font-semibold text-neutral-900">
            {formatMoneyCents(totals.spent)}
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-neutral-200/90 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Budget categories & allocations
          </h2>
          <Button variant="ghost" onClick={() => setAlOpen(true)} disabled={!cats.length}>
            New allocation
          </Button>
        </div>
        <div className="mt-4 space-y-6">
          {cats.map((c) => {
            const sub = allocsByCat.get(c.id) ?? [];
            const subSum = sub.reduce((s, a) => s + a.allocated_cents, 0);
            return (
              <div key={c.id} className="rounded-md border border-neutral-100 bg-neutral-50/50 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-neutral-900">{c.name}</div>
                    <div className="text-xs text-neutral-600">
                      Plan {formatMoneyCents(c.annual_plan_cents)} · Allocated{" "}
                      {formatMoneyCents(subSum)}
                    </div>
                    {c.notes ? (
                      <p className="mt-2 max-w-2xl text-sm text-neutral-700">{c.notes}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="text-xs font-medium text-red-700 hover:underline"
                    onClick={() => {
                      if (
                        !confirm(
                          `Delete category “${c.name}” and its allocations/spend rows?`
                        )
                      )
                        return;
                      void deleteBudgetCategory(c.id).then(reload).catch((e: unknown) =>
                        setErr(e instanceof Error ? e.message : "Delete failed.")
                      );
                    }}
                  >
                    Delete category
                  </button>
                </div>
                {sub.length ? (
                  <ul className="mt-3 divide-y divide-neutral-200 border-t border-neutral-200/80 pt-2 text-sm">
                    {sub.map((a) => (
                      <li key={a.id} className="flex justify-between gap-2 py-1.5">
                        <span className="text-neutral-800">{a.name}</span>
                        <span className="flex items-center gap-2 tabular-nums text-neutral-700">
                          {formatMoneyCents(a.allocated_cents)}
                          <button
                            type="button"
                            className="text-xs text-red-600 hover:underline"
                            onClick={() =>
                              void deleteBudgetAllocation(a.id)
                                .then(reload)
                                .catch((e: unknown) =>
                                  setErr(e instanceof Error ? e.message : "Failed.")
                                )
                            }
                          >
                            ×
                          </button>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-neutral-500">No allocations under this category.</p>
                )}
              </div>
            );
          })}
          {cats.length === 0 ? (
            <p className="text-sm text-neutral-600">
              No categories yet. Add one to start budgeting. (Run{" "}
              <code className="rounded bg-neutral-100 px-1">schema_extensions_ops.sql</code> if
              tables are missing.)
            </p>
          ) : null}
        </div>
      </section>

      <section className="rounded-lg border border-neutral-200/90 bg-white p-6 shadow-sm">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Log spend (actual)
        </h2>
        <form className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-6" onSubmit={addSpend}>
          <div className="md:col-span-2">
            <Select label="Category" value={spCat} onChange={(e) => { setSpCat(e.target.value); setSpAlloc(""); }}>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select
              label="Allocation (optional)"
              value={spAlloc}
              onChange={(e) => setSpAlloc(e.target.value)}
            >
              <option value="">—</option>
              {allocOptionsForSpend.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
          </div>
          <Input label="Date" type="date" value={spDate} onChange={(e) => setSpDate(e.target.value)} />
          <Input
            label="Amount (USD)"
            value={spAmt}
            onChange={(e) => setSpAmt(e.target.value)}
            required
          />
          <div className="md:col-span-4">
            <Input label="Memo" value={spMemo} onChange={(e) => setSpMemo(e.target.value)} />
          </div>
          <div className="flex items-end md:col-span-2">
            <Button type="submit" className="w-full" disabled={spSaving}>
              {spSaving ? "Saving…" : "Log spend"}
            </Button>
          </div>
        </form>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Amount</th>
                <th className="px-3 py-2">Memo</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {spends.map((s) => {
                const cn = cats.find((c) => c.id === s.category_id)?.name ?? "—";
                const an = s.allocation_id
                  ? allocs.find((a) => a.id === s.allocation_id)?.name ?? "—"
                  : "—";
                return (
                  <tr key={s.id} className="hover:bg-neutral-50/80">
                    <td className="px-3 py-2 text-neutral-800">{formatDateMedium(s.spent_on)}</td>
                    <td className="px-3 py-2 font-medium tabular-nums text-neutral-900">
                      {formatMoneyCents(s.amount_cents)}
                    </td>
                    <td className="px-3 py-2 text-neutral-700">
                      <span className="text-xs text-neutral-500">
                        {cn} / {an}
                      </span>
                      {s.memo ? <div>{s.memo}</div> : null}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        className="text-xs text-red-600 hover:underline"
                        onClick={() =>
                          void deleteBudgetSpend(s.id)
                            .then(reload)
                            .catch((e: unknown) =>
                              setErr(e instanceof Error ? e.message : "Failed.")
                            )
                        }
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
              {spends.length === 0 ? (
                <tr>
                  <td className="px-3 py-8 text-center text-neutral-600" colSpan={4}>
                    No spend lines yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={catOpen} title="New budget category" onClose={() => setCatOpen(false)}>
        <form className="space-y-3" onSubmit={addCategory}>
          <Input label="Name" value={catName} onChange={(e) => setCatName(e.target.value)} required />
          <Input
            label="Annual plan (USD)"
            value={catPlan}
            onChange={(e) => setCatPlan(e.target.value)}
            placeholder="0"
          />
          <Textarea label="Notes" value={catNotes} onChange={(e) => setCatNotes(e.target.value)} rows={3} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setCatOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>

      <Modal open={alOpen} title="New allocation" onClose={() => setAlOpen(false)}>
        <form className="space-y-3" onSubmit={addAllocation}>
          <Select label="Category" value={alCat} onChange={(e) => setAlCat(e.target.value)}>
            {cats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Input label="Allocation name" value={alName} onChange={(e) => setAlName(e.target.value)} required />
          <Input
            label="Budgeted amount (USD)"
            value={alAmt}
            onChange={(e) => setAlAmt(e.target.value)}
            required
          />
          <Textarea label="Notes" value={alNotes} onChange={(e) => setAlNotes(e.target.value)} rows={2} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setAlOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
