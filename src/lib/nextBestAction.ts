import type { Contact, Interaction } from "@/types";
import { followUpBucket } from "@/lib/followUp";

export function nextBestAction(
  contact: Contact,
  latestInteraction: Interaction | null
): string {
  const bucket = followUpBucket(contact.next_follow_up_date);
  if (bucket === "overdue") return "Follow-up overdue";
  if (bucket === "today") return "Follow up today";
  if (bucket === "this_week") return "Follow up this week";

  if (contact.current_status === "follow_up_needed") return "Follow-up needed";
  if (contact.current_status === "reached_out") return "Awaiting reply";
  if (contact.current_status === "replied") return "Book next touchpoint";
  if (contact.current_status === "meeting_done") return "Send recap + next step";
  if (contact.current_status === "active_conversation") return "Keep momentum";

  const step = latestInteraction?.next_step?.trim();
  if (step) return step.length > 48 ? `${step.slice(0, 47)}…` : step;

  if (contact.current_status === "no_contact") return "Initial outreach";
  if (contact.current_status === "paused") return "Paused — revisit later";
  if (contact.current_status === "closed") return "Closed loop";

  return "Review relationship";
}
