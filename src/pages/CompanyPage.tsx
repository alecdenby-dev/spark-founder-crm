import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Modal } from "@/components/Modal";
import { Textarea } from "@/components/Textarea";
import {
  deleteShareholder,
  fetchCompanyProfile,
  fetchShareholders,
  insertShareholder,
  saveCompanyProfile,
} from "@/lib/apiOps";
import { formatDateMedium } from "@/lib/dates";
import { formatMoneyCents, parseDollarsToCents } from "@/lib/money";
import type { CompanyProfile, Shareholder } from "@/types/ops";

export function CompanyPage() {
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [legalName, setLegalName] = useState("");
  const [brandName, setBrandName] = useState("Spark");
  const [jurisdiction, setJurisdiction] = useState("");
  const [fiscalEnd, setFiscalEnd] = useState("");
  const [breakdown, setBreakdown] = useState("");
  const [holders, setHolders] = useState<Shareholder[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [shOpen, setShOpen] = useState(false);
  const [shSaving, setShSaving] = useState(false);

  const [shName, setShName] = useState("");
  const [shEmail, setShEmail] = useState("");
  const [shClass, setShClass] = useState("");
  const [shShares, setShShares] = useState("");
  const [shPct, setShPct] = useState("");
  const [shInvest, setShInvest] = useState("");
  const [shDate, setShDate] = useState("");
  const [shNotes, setShNotes] = useState("");

  const reload = useCallback(async () => {
    setErr(null);
    const [p, h] = await Promise.all([fetchCompanyProfile(), fetchShareholders()]);
    setProfile(p);
    if (p) {
      setLegalName(p.legal_name ?? "");
      setBrandName(p.brand_name ?? "Spark");
      setJurisdiction(p.jurisdiction ?? "");
      setFiscalEnd(p.fiscal_year_end ?? "");
      setBreakdown(p.company_breakdown ?? "");
    }
    setHolders(h);
  }, []);

  useEffect(() => {
    void reload().catch((e: unknown) =>
      setErr(e instanceof Error ? e.message : "Could not load company data.")
    );
  }, [reload]);

  async function saveProfile() {
    setSaving(true);
    setErr(null);
    try {
      const p = await saveCompanyProfile({
        legal_name: legalName.trim() || null,
        brand_name: brandName.trim() || "Spark",
        jurisdiction: jurisdiction.trim() || null,
        fiscal_year_end: fiscalEnd.trim() || null,
        company_breakdown: breakdown.trim() || null,
      });
      setProfile(p);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function addShareholder(e: React.FormEvent) {
    e.preventDefault();
    if (!shName.trim()) return;
    setShSaving(true);
    setErr(null);
    try {
      await insertShareholder({
        full_name: shName.trim(),
        email: shEmail.trim() || null,
        share_class: shClass.trim() || null,
        shares: shShares.trim() || null,
        ownership_pct: shPct.trim() || null,
        amount_invested_cents: shInvest.trim()
          ? parseDollarsToCents(shInvest)
          : null,
        investment_date: shDate.trim() || null,
        notes: shNotes.trim() || null,
        sort_order: holders.length,
      });
      setShOpen(false);
      setShName("");
      setShEmail("");
      setShClass("");
      setShShares("");
      setShPct("");
      setShInvest("");
      setShDate("");
      setShNotes("");
      await reload();
    } catch (er: unknown) {
      setErr(er instanceof Error ? er.message : "Could not add shareholder.");
    } finally {
      setShSaving(false);
    }
  }

  if (!profile && !err) {
    return (
      <div className="text-sm text-neutral-600">
        Loading company…
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-medium">Company tables not found</p>
        <p className="mt-1 text-amber-800">
          Run <code className="rounded bg-white px-1">supabase/schema_extensions_ops.sql</code> in
          your Supabase SQL editor, then refresh this page.
        </p>
        {err ? <p className="mt-2 text-red-800">{err}</p> : null}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="border-b border-neutral-200/90 pb-5">
        <h1 className="text-lg font-semibold tracking-tight text-neutral-900">Company</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Legal entity, operating narrative, and cap table snapshot (shareholders).
        </p>
      </header>

      {err ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {err}
        </div>
      ) : null}

      <section className="rounded-lg border border-neutral-200/90 bg-white p-6 shadow-sm">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Operating profile
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Legal name" value={legalName} onChange={(e) => setLegalName(e.target.value)} />
          <Input label="Brand name" value={brandName} onChange={(e) => setBrandName(e.target.value)} />
          <Input
            label="Jurisdiction"
            value={jurisdiction}
            onChange={(e) => setJurisdiction(e.target.value)}
            placeholder="e.g. Ontario, Canada"
          />
          <Input
            label="Fiscal year end"
            value={fiscalEnd}
            onChange={(e) => setFiscalEnd(e.target.value)}
            placeholder="MM-DD"
          />
        </div>
        <div className="mt-4">
          <Textarea
            label="Company breakdown & narrative"
            value={breakdown}
            onChange={(e) => setBreakdown(e.target.value)}
            rows={10}
            placeholder="Segments, product, GTM, org design — your internal operating picture."
          />
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4">
          <span className="text-xs text-neutral-500">
            Last saved{" "}
            {formatDateMedium(
              profile.updated_at.includes("T")
                ? profile.updated_at.slice(0, 10)
                : profile.updated_at
            )}
          </span>
          <Button onClick={() => void saveProfile()} disabled={saving}>
            {saving ? "Saving…" : "Save company"}
          </Button>
        </div>
      </section>

      <section className="rounded-lg border border-neutral-200/90 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Shareholders
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Cap table-style list (not legal advice — for internal tracking only).
            </p>
          </div>
          <Button onClick={() => setShOpen(true)}>Add shareholder</Button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Class</th>
                <th className="px-3 py-2">Shares</th>
                <th className="px-3 py-2">%</th>
                <th className="px-3 py-2">Invested</th>
                <th className="px-3 py-2 w-24" />
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {holders.map((h) => (
                <tr key={h.id} className="hover:bg-neutral-50/80">
                  <td className="px-3 py-2 font-medium text-neutral-900">{h.full_name}</td>
                  <td className="px-3 py-2 text-neutral-700">{h.share_class ?? "—"}</td>
                  <td className="px-3 py-2 tabular-nums text-neutral-800">{h.shares ?? "—"}</td>
                  <td className="px-3 py-2 tabular-nums text-neutral-800">{h.ownership_pct ?? "—"}</td>
                  <td className="px-3 py-2 tabular-nums text-neutral-800">
                    {h.amount_invested_cents != null
                      ? formatMoneyCents(h.amount_invested_cents)
                      : "—"}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      className="text-xs font-medium text-red-700 hover:underline"
                      onClick={() => {
                        if (!confirm(`Remove ${h.full_name} from this list?`)) return;
                        void deleteShareholder(h.id).then(reload).catch((e: unknown) =>
                          setErr(e instanceof Error ? e.message : "Delete failed.")
                        );
                      }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
              {holders.length === 0 ? (
                <tr>
                  <td className="px-3 py-8 text-center text-neutral-600" colSpan={6}>
                    No shareholders yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={shOpen} title="Add shareholder" onClose={() => setShOpen(false)}>
        <form className="space-y-3" onSubmit={addShareholder}>
          <Input label="Full name" value={shName} onChange={(e) => setShName(e.target.value)} required />
          <Input label="Email" type="email" value={shEmail} onChange={(e) => setShEmail(e.target.value)} />
          <Input label="Share class" value={shClass} onChange={(e) => setShClass(e.target.value)} />
          <Input label="Shares (#)" value={shShares} onChange={(e) => setShShares(e.target.value)} />
          <Input label="Ownership % (optional)" value={shPct} onChange={(e) => setShPct(e.target.value)} />
          <Input
            label="Amount invested (USD)"
            value={shInvest}
            onChange={(e) => setShInvest(e.target.value)}
            placeholder="0"
          />
          <Input label="Investment date" type="date" value={shDate} onChange={(e) => setShDate(e.target.value)} />
          <Textarea label="Notes" value={shNotes} onChange={(e) => setShNotes(e.target.value)} rows={3} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setShOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={shSaving}>
              {shSaving ? "Saving…" : "Add"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
