import { useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Select } from "@/components/Select";
import { Textarea } from "@/components/Textarea";
import type { Contact, ContactInsert, ContactType } from "@/types";
import {
  CONTACT_TYPE_LABEL,
  RELATIONSHIP_LABEL,
  STATUS_LABEL,
  STRATEGIC_LABEL,
} from "@/lib/labels";

const CONTACT_TYPES = Object.keys(CONTACT_TYPE_LABEL) as ContactType[];

type Props = {
  initial?: Contact | null;
  onCancel: () => void;
  onSaved: (c: Contact) => void;
  save: (row: ContactInsert) => Promise<Contact>;
};

export function ContactForm({ initial, onCancel, onSaved, save }: Props) {
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const defaults = useMemo(
    () => ({
      full_name: initial?.full_name ?? "",
      organization: initial?.organization ?? "",
      role_or_title: initial?.role_or_title ?? "",
      contact_type: (initial?.contact_type ?? "other") as ContactType,
      email: initial?.email ?? "",
      phone: initial?.phone ?? "",
      linkedin_or_website: initial?.linkedin_or_website ?? "",
      notes: initial?.notes ?? "",
      relationship_strength: initial?.relationship_strength ?? "cold",
      current_status: initial?.current_status ?? "no_contact",
      last_contact_date: initial?.last_contact_date ?? "",
      next_follow_up_date: initial?.next_follow_up_date ?? "",
      who_introduced_them: initial?.who_introduced_them ?? "",
      strategic_value: initial?.strategic_value ?? "medium",
      tags: (initial?.tags ?? []).join(", "),
      is_pinned: initial?.is_pinned ?? false,
    }),
    [initial]
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const tagsRaw = String(fd.get("tags") ?? "");
    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const row: ContactInsert = {
      full_name: String(fd.get("full_name") ?? "").trim(),
      organization: String(fd.get("organization") ?? "").trim() || null,
      role_or_title: String(fd.get("role_or_title") ?? "").trim() || null,
      contact_type: String(fd.get("contact_type")) as ContactInsert["contact_type"],
      email: String(fd.get("email") ?? "").trim() || null,
      phone: String(fd.get("phone") ?? "").trim() || null,
      linkedin_or_website:
        String(fd.get("linkedin_or_website") ?? "").trim() || null,
      notes: String(fd.get("notes") ?? "").trim() || null,
      relationship_strength: String(
        fd.get("relationship_strength")
      ) as ContactInsert["relationship_strength"],
      current_status: String(
        fd.get("current_status")
      ) as ContactInsert["current_status"],
      last_contact_date: String(fd.get("last_contact_date") ?? "").trim() || null,
      next_follow_up_date:
        String(fd.get("next_follow_up_date") ?? "").trim() || null,
      who_introduced_them:
        String(fd.get("who_introduced_them") ?? "").trim() || null,
      strategic_value: String(
        fd.get("strategic_value")
      ) as ContactInsert["strategic_value"],
      tags,
      is_pinned: fd.get("is_pinned") === "on",
    };

    if (!row.full_name) {
      setErr("Name is required.");
      setSaving(false);
      return;
    }

    try {
      const saved = await save(row);
      onSaved(saved);
    } catch (er: unknown) {
      setErr(er instanceof Error ? er.message : "Could not save contact.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-3" onSubmit={onSubmit}>
      {err ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {err}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          name="full_name"
          label="Full name"
          defaultValue={defaults.full_name}
          required
          autoFocus
        />
        <Input
          name="organization"
          label="Organization"
          defaultValue={defaults.organization}
        />
        <Input
          name="role_or_title"
          label="Role / title"
          defaultValue={defaults.role_or_title}
        />
        <Select
          name="contact_type"
          label="Contact type"
          defaultValue={defaults.contact_type}
        >
          {CONTACT_TYPES.map((t) => (
            <option key={t} value={t}>
              {CONTACT_TYPE_LABEL[t]}
            </option>
          ))}
        </Select>
        <Input name="email" label="Email" defaultValue={defaults.email} type="email" />
        <Input name="phone" label="Phone" defaultValue={defaults.phone} type="tel" />
        <Input
          name="linkedin_or_website"
          label="LinkedIn / website"
          defaultValue={defaults.linkedin_or_website}
        />
        <Select
          name="relationship_strength"
          label="Relationship strength"
          defaultValue={defaults.relationship_strength}
        >
          {Object.entries(RELATIONSHIP_LABEL).map(([k, lab]) => (
            <option key={k} value={k}>
              {lab}
            </option>
          ))}
        </Select>
        <Select
          name="current_status"
          label="Status"
          defaultValue={defaults.current_status}
        >
          {Object.entries(STATUS_LABEL).map(([k, lab]) => (
            <option key={k} value={k}>
              {lab}
            </option>
          ))}
        </Select>
        <Select
          name="strategic_value"
          label="Strategic value"
          defaultValue={defaults.strategic_value}
        >
          {Object.entries(STRATEGIC_LABEL).map(([k, lab]) => (
            <option key={k} value={k}>
              {lab}
            </option>
          ))}
        </Select>
        <Input
          name="last_contact_date"
          label="Last contact"
          type="date"
          defaultValue={defaults.last_contact_date}
        />
        <Input
          name="next_follow_up_date"
          label="Next follow-up"
          type="date"
          defaultValue={defaults.next_follow_up_date}
        />
      </div>

      <Input
        name="who_introduced_them"
        label="Who introduced them"
        defaultValue={defaults.who_introduced_them}
      />

      <Input
        name="tags"
        label="Tags (comma-separated)"
        defaultValue={defaults.tags}
        placeholder="e.g. venture13, pilot, hiring"
      />

      <label className="flex items-center gap-2 text-sm text-neutral-800">
        <input
          type="checkbox"
          name="is_pinned"
          defaultChecked={defaults.is_pinned}
          className="h-4 w-4 rounded border-neutral-300 text-spark-600 focus:ring-spark-600"
        />
        Pin / priority
      </label>

      <Textarea name="notes" label="Notes" defaultValue={defaults.notes} />

      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : initial ? "Save changes" : "Create contact"}
        </Button>
      </div>
    </form>
  );
}
