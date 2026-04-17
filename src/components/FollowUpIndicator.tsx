import type { FollowUpBucket } from "@/lib/followUp";
import { Badge } from "@/components/Badge";

export function FollowUpIndicator({ bucket }: { bucket: FollowUpBucket }) {
  if (bucket === "none") return null;
  if (bucket === "overdue")
    return <Badge tone="red">Overdue</Badge>;
  if (bucket === "today")
    return <Badge tone="amber">Due today</Badge>;
  if (bucket === "this_week")
    return <Badge tone="blue">This week</Badge>;
  return <Badge tone="neutral">Later</Badge>;
}
