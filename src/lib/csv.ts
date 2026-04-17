import type { Contact } from "@/types";

function csvEscape(s: string): string {
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function downloadContactsCsv(rows: Contact[], filename = "spark-contacts.csv") {
  const headers = [
    "full_name",
    "organization",
    "role_or_title",
    "contact_type",
    "email",
    "phone",
    "relationship_strength",
    "current_status",
    "last_contact_date",
    "next_follow_up_date",
    "strategic_value",
    "tags",
    "notes",
  ];

  const lines = [
    headers.join(","),
    ...rows.map((c) =>
      [
        csvEscape(c.full_name),
        csvEscape(c.organization ?? ""),
        csvEscape(c.role_or_title ?? ""),
        csvEscape(c.contact_type),
        csvEscape(c.email ?? ""),
        csvEscape(c.phone ?? ""),
        csvEscape(c.relationship_strength),
        csvEscape(c.current_status),
        csvEscape(c.last_contact_date ?? ""),
        csvEscape(c.next_follow_up_date ?? ""),
        csvEscape(c.strategic_value),
        csvEscape((c.tags ?? []).join("; ")),
        csvEscape(c.notes ?? ""),
      ].join(",")
    ),
  ];

  const blob = new Blob([lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
