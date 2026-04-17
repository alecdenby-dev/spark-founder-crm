import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/Button";
import { FollowUpIndicator } from "@/components/FollowUpIndicator";
import { Input } from "@/components/Input";
import { Modal } from "@/components/Modal";
import { NextBestActionChip } from "@/components/NextBestActionChip";
import { Select } from "@/components/Select";
import { ContactForm } from "@/components/ContactForm";
import { useDebounce } from "@/hooks/useDebounce";
import { fetchContacts, insertContact } from "@/lib/api";
import { downloadContactsCsv } from "@/lib/csv";
import { formatDateMedium } from "@/lib/dates";
import { followUpBucket } from "@/lib/followUp";
import { nextBestAction } from "@/lib/nextBestAction";
import {
  CONTACT_TYPE_LABEL,
  RELATIONSHIP_LABEL,
  STATUS_LABEL,
  STRATEGIC_LABEL,
} from "@/lib/labels";
import type {
  Contact,
  ContactStatus,
  ContactType,
  RelationshipStrength,
  StrategicValue,
} from "@/types";

const TYPES = Object.keys(CONTACT_TYPE_LABEL) as ContactType[];
const STRENGTHS = Object.keys(RELATIONSHIP_LABEL) as RelationshipStrength[];
const STATUSES = Object.keys(STATUS_LABEL) as ContactStatus[];
const STRATEGIC = Object.keys(STRATEGIC_LABEL) as StrategicValue[];

export function ContactsPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [rows, setRows] = useState<Contact[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [exporting, setExporting] = useState(false);
  const debounced = useDebounce(search, 250);
  const [contactType, setContactType] = useState<"" | ContactType>("");
  const [strength, setStrength] = useState<"" | RelationshipStrength>("");
  const [status, setStatus] = useState<"" | ContactStatus>("");
  const [strategic, setStrategic] = useState<"" | StrategicValue>("");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [sort, setSort] = useState<"next_follow_up" | "last_contact">(
    "next_follow_up"
  );
  const [groupOrg, setGroupOrg] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const q = params.get("q");
    if (q === null) return;
    try {
      setSearch(decodeURIComponent(q));
    } catch {
      setSearch(q);
    }
  }, [params]);

  useEffect(() => {
    let alive = true;
    setErr(null);
    fetchContacts({
      search: debounced,
      contactTypes: contactType ? [contactType] : [],
      strengths: strength ? [strength] : [],
      statuses: status ? [status] : [],
      strategic: strategic ? [strategic] : [],
      overdueOnly,
      sort,
    })
      .then((d) => {
        if (!alive) return;
        setRows(d);
      })
      .catch((e: unknown) => {
        if (!alive) return;
        setErr(e instanceof Error ? e.message : "Could not load contacts.");
      });
    return () => {
      alive = false;
    };
  }, [debounced, contactType, strength, status, strategic, overdueOnly, sort]);

  const grouped = useMemo(() => {
    if (!groupOrg) return null;
    const m = new Map<string, Contact[]>();
    for (const c of rows) {
      const key = (c.organization ?? "").trim() || "No organization";
      const arr = m.get(key) ?? [];
      arr.push(c);
      m.set(key, arr);
    }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [groupOrg, rows]);

  async function exportCsv() {
    setExporting(true);
    setErr(null);
    try {
      const data = await fetchContacts({
        search: debounced,
        contactTypes: contactType ? [contactType] : [],
        strengths: strength ? [strength] : [],
        statuses: status ? [status] : [],
        strategic: strategic ? [strategic] : [],
        overdueOnly,
        sort,
      });
      downloadContactsCsv(data);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Export failed.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 border-b border-neutral-200/90 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-neutral-900">Contacts</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Pipeline-style list — filter, export, open a record in one click.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" disabled={exporting} onClick={() => void exportCsv()}>
            {exporting ? "Exporting…" : "Export CSV"}
          </Button>
          <Button onClick={() => setModalOpen(true)}>Add contact</Button>
        </div>
      </div>

      {err ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {err}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 rounded-lg border border-neutral-200/90 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Input
            label="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, organization, notes…"
          />
        </div>
        <Select
          label="Type"
          value={contactType}
          onChange={(e) => setContactType(e.target.value as "" | ContactType)}
        >
          <option value="">All</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {CONTACT_TYPE_LABEL[t]}
            </option>
          ))}
        </Select>
        <Select
          label="Relationship"
          value={strength}
          onChange={(e) => setStrength(e.target.value as "" | RelationshipStrength)}
        >
          <option value="">All</option>
          {STRENGTHS.map((t) => (
            <option key={t} value={t}>
              {RELATIONSHIP_LABEL[t]}
            </option>
          ))}
        </Select>
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as "" | ContactStatus)}
        >
          <option value="">All</option>
          {STATUSES.map((t) => (
            <option key={t} value={t}>
              {STATUS_LABEL[t]}
            </option>
          ))}
        </Select>
        <Select
          label="Strategic value"
          value={strategic}
          onChange={(e) => setStrategic(e.target.value as "" | StrategicValue)}
        >
          <option value="">All</option>
          {STRATEGIC.map((t) => (
            <option key={t} value={t}>
              {STRATEGIC_LABEL[t]}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="inline-flex items-center gap-2 text-neutral-800">
          <input
            type="checkbox"
            checked={overdueOnly}
            onChange={(e) => setOverdueOnly(e.target.checked)}
            className="h-4 w-4 rounded border-neutral-300 text-spark-600 focus:ring-spark-600"
          />
          Overdue follow-ups only
        </label>
        <label className="inline-flex items-center gap-2 text-neutral-800">
          <input
            type="checkbox"
            checked={groupOrg}
            onChange={(e) => setGroupOrg(e.target.checked)}
            className="h-4 w-4 rounded border-neutral-300 text-spark-600 focus:ring-spark-600"
          />
          Group by organization
        </label>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-neutral-600">Sort</span>
          <Select
            value={sort}
            onChange={(e) =>
              setSort(e.target.value as "next_follow_up" | "last_contact")
            }
          >
            <option value="next_follow_up">Next follow-up</option>
            <option value="last_contact">Last contact</option>
          </Select>
        </div>
      </div>

      {!groupOrg ? (
        <div className="overflow-hidden rounded-lg border border-neutral-200/90 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-neutral-200 text-sm">
            <thead className="bg-neutral-50/90 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-4 py-2.5">Contact</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">Follow-up</th>
                <th className="px-4 py-2.5">Next action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-[#f9fafb]">
                  <td className="px-4 py-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {c.is_pinned ? (
                        <span className="text-amber-600" title="Pinned">
                          ★
                        </span>
                      ) : null}
                      <Link
                        className="font-medium text-neutral-900 hover:text-spark-800"
                        to={`/contacts/${c.id}`}
                      >
                        {c.full_name}
                      </Link>
                    </div>
                    <div className="text-xs text-neutral-600">
                      {c.organization ?? "—"}
                      {c.role_or_title ? ` · ${c.role_or_title}` : ""}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-neutral-700">
                    {CONTACT_TYPE_LABEL[c.contact_type]}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-neutral-800">
                        {formatDateMedium(c.next_follow_up_date)}
                      </span>
                      <FollowUpIndicator bucket={followUpBucket(c.next_follow_up_date)} />
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <NextBestActionChip text={nextBestAction(c, null)} />
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <td className="px-4 py-10 text-center text-neutral-600" colSpan={4}>
                    No contacts match these filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-6">
          {(grouped ?? []).map(([org, list]) => (
            <div key={org} className="rounded-lg border border-neutral-200">
              <div className="border-b border-neutral-100 bg-neutral-50 px-4 py-2 text-sm font-semibold text-neutral-900">
                {org}
              </div>
              <ul className="divide-y divide-neutral-100">
                {list.map((c) => (
                  <li key={c.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <Link className="font-medium text-neutral-900 hover:text-spark-800" to={`/contacts/${c.id}`}>
                        {c.full_name}
                      </Link>
                      <div className="text-xs text-neutral-600">
                        {CONTACT_TYPE_LABEL[c.contact_type]}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <FollowUpIndicator bucket={followUpBucket(c.next_follow_up_date)} />
                      <NextBestActionChip text={nextBestAction(c, null)} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title="New contact"
        onClose={() => setModalOpen(false)}
      >
        <ContactForm
          onCancel={() => setModalOpen(false)}
          onSaved={(c) => {
            setModalOpen(false);
            void navigate(`/contacts/${c.id}`);
          }}
          save={(row) => insertContact(row)}
        />
      </Modal>
    </div>
  );
}
