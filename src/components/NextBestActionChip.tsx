import { Badge } from "@/components/Badge";

export function NextBestActionChip({ text }: { text: string }) {
  const label = `Next: ${text}`;
  return (
    <span title={text}>
      <Badge tone="green">{label}</Badge>
    </span>
  );
}
