import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/Badge";
import { fetchRecentInteractions } from "@/lib/api";
import { formatDateMedium } from "@/lib/dates";
import { INTERACTION_LABEL } from "@/lib/labels";

export function ActivityPage() {
  const [rows, setRows] = useState<
    Awaited<ReturnType<typeof fetchRecentInteractions>>
  >([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchRecentInteractions(120)
      .then((d) => {
        if (!alive) return;
        setRows(d);
      })
      .catch((e: unknown) => {
        if (!alive) return;
        setErr(e instanceof Error ? e.message : "Could not load activity.");
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1 border-b border-neutral-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-900">
            Activity
          </h1>
          <p className="text-sm text-neutral-600">
            Every logged touchpoint across contacts, newest first.
          </p>
        </div>
        <Link
          to="/contacts"
          className="text-sm font-medium text-spark-800 hover:text-spark-900"
        >
          ← Contacts
        </Link>
      </header>

      {err ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {err}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="px-4 py-2.5">When</th>
              <th className="px-4 py-2.5">Type</th>
              <th className="px-4 py-2.5">Summary</th>
              <th className="px-4 py-2.5">Contact</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.length === 0 ? (
              <tr>
                <td className="px-4 py-10 text-center text-neutral-600" colSpan={4}>
                  No interactions yet. Log one from any contact record.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="hover:bg-neutral-50/80">
                  <td className="whitespace-nowrap px-4 py-2.5 text-neutral-700">
                    {formatDateMedium(r.occurred_on)}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge tone="neutral">{INTERACTION_LABEL[r.interaction_type]}</Badge>
                  </td>
                  <td className="max-w-md px-4 py-2.5 text-neutral-900">{r.summary}</td>
                  <td className="px-4 py-2.5">
                    <Link
                      className="font-medium text-spark-800 hover:underline"
                      to={`/contacts/${r.contact.id}`}
                    >
                      {r.contact.full_name}
                    </Link>
                    <div className="text-xs text-neutral-500">
                      {r.contact.organization ?? "—"}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
