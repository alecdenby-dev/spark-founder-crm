import { useEffect, useState } from "react";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { fetchEmailTemplates } from "@/lib/apiCrmPlus";
import type { EmailTemplate } from "@/types/crmPlus";

export function TemplatesPage() {
  const [list, setList] = useState<EmailTemplate[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [pick, setPick] = useState<EmailTemplate | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchEmailTemplates()
      .then((rows) => {
        if (!alive) return;
        setList(rows);
      })
      .catch((e: unknown) => {
        if (!alive) return;
        setErr(e instanceof Error ? e.message : "Could not load templates.");
      });
    return () => {
      alive = false;
    };
  }, []);

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setToast(`Copied ${label}`);
      setTimeout(() => setToast(null), 2200);
    } catch {
      setToast("Copy failed — select text manually.");
      setTimeout(() => setToast(null), 2200);
    }
  }

  return (
    <div className="space-y-8">
      <header className="rounded-2xl border border-maple-200/70 bg-gradient-to-br from-maple-50/50 via-white to-spark-50/40 p-6 shadow-soft">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-maple-600">
          Outreach that sounds human
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">Email templates</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-700">
          Starter messages for schools, employers, and mentors — tuned for Spark: student-first, mobile-native job
          discovery, simple apply. Swap in names and send; no AI key required.
        </p>
      </header>

      {toast ? (
        <div className="rounded-lg border border-spark-200 bg-spark-50 px-4 py-2 text-sm text-spark-900">{toast}</div>
      ) : null}
      {err ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{err}</div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((tpl) => (
          <article
            key={tpl.id}
            className="flex flex-col rounded-xl border border-neutral-200/90 bg-white/95 p-5 shadow-sm transition hover:border-spark-200/80 hover:shadow-md"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h2 className="text-base font-bold text-neutral-900">{tpl.name}</h2>
              {tpl.use_case ? <Badge tone="neutral">{tpl.use_case}</Badge> : null}
            </div>
            <p className="mt-2 text-xs font-medium uppercase tracking-wide text-neutral-500">Subject</p>
            <p className="text-sm text-neutral-800">{tpl.subject}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="button" variant="ghost" onClick={() => void copy(tpl.subject, "subject")}>
                Copy subject
              </Button>
              <Button type="button" onClick={() => void copy(tpl.body, "body")}>
                Copy body
              </Button>
              <Button type="button" variant="ghost" onClick={() => setPick(tpl)}>
                Preview
              </Button>
            </div>
          </article>
        ))}
      </div>

      {list.length === 0 && !err ? (
        <p className="text-sm text-neutral-600">
          No templates yet — run seed in <code className="rounded bg-neutral-100 px-1.5">schema_features_growth.sql</code>.
        </p>
      ) : null}

      <Modal open={!!pick} title={pick?.name ?? ""} onClose={() => setPick(null)}>
        {pick ? (
          <div className="space-y-3 text-sm">
            <div>
              <div className="text-xs font-semibold uppercase text-neutral-500">Subject</div>
              <div className="mt-1 rounded-md bg-neutral-50 px-3 py-2 text-neutral-900">{pick.subject}</div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase text-neutral-500">Body</div>
              <pre className="mt-1 max-h-[50vh] overflow-auto whitespace-pre-wrap rounded-md bg-neutral-50 px-3 py-2 text-neutral-900">
                {pick.body}
              </pre>
            </div>
            <div className="flex gap-2">
              <Button type="button" onClick={() => void copy(pick.body, "body")}>
                Copy body
              </Button>
              <Button type="button" variant="ghost" onClick={() => void copy(pick.subject, "subject")}>
                Copy subject
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
