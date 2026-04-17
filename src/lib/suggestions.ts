import type { Contact } from "@/types";
import { followUpBucket } from "@/lib/followUp";
import { STATUS_LABEL } from "@/lib/labels";

export type SuggestedAction = {
  id: string;
  title: string;
  detail: string;
  href: string;
  tone: "followup" | "relationship" | "pipeline" | "spark";
};

export function buildSuggestedActions(contacts: Contact[]): SuggestedAction[] {
  const out: SuggestedAction[] = [];
  const overdue = contacts.filter((c) => followUpBucket(c.next_follow_up_date) === "overdue");
  const warmHigh = contacts.filter(
    (c) =>
      (c.relationship_strength === "warm" ||
        c.relationship_strength === "active" ||
        c.relationship_strength === "strong") &&
      (c.strategic_value === "high" || c.strategic_value === "critical")
  );
  const stalled = contacts.filter(
    (c) => c.current_status === "reached_out" || c.current_status === "replied"
  );

  if (overdue.length) {
    const c = overdue[0]!;
    out.push({
      id: "ov-1",
      title: `${overdue.length} follow-up${overdue.length > 1 ? "s" : ""} overdue`,
      detail: `Start with ${c.full_name}${c.organization ? ` (${c.organization})` : ""}.`,
      href: `/contacts/${c.id}`,
      tone: "followup",
    });
  }

  if (warmHigh.length) {
    const c = warmHigh[0]!;
    out.push({
      id: "wh-1",
      title: "Nurture a high-leverage relationship",
      detail: `${c.full_name} is ${c.relationship_strength} / ${c.strategic_value} value — book a touchpoint.`,
      href: `/contacts/${c.id}`,
      tone: "relationship",
    });
  }

  if (stalled.length) {
    const c = stalled[0]!;
    out.push({
      id: "st-1",
      title: "Unstick outbound conversations",
      detail: `${c.full_name} is “${STATUS_LABEL[c.current_status]}” — add a note or move the deal.`,
      href: `/contacts/${c.id}`,
      tone: "pipeline",
    });
  }

  out.push({
    id: "spark-1",
    title: "Tell the Spark story on mobile-first apply",
    detail:
      "Students live on their phones — rehearse your one-liner: discovery → simple apply → employer signal back.",
    href: "/templates",
    tone: "spark",
  });

  out.push({
    id: "pipe-1",
    title: "Line up partnerships in the pipeline",
    detail: "Drop schools and employers into stages so nothing falls through the cracks.",
    href: "/pipeline",
    tone: "pipeline",
  });

  return out.slice(0, 6);
}
