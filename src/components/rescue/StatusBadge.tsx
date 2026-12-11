import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/types/rescue";

const STATUS_META: Record<RequestStatus, { label: string; className: string }> = {
  SEARCHING: { label: "Searching", className: "bg-warning/15 text-warning-foreground border-warning/40" },
  MATCHED: { label: "Helper found", className: "bg-accent/15 text-accent-foreground border-accent/40" },
  ACCEPTED: { label: "Accepted", className: "bg-accent/15 text-accent-foreground border-accent/40" },
  ARRIVING: { label: "On the way", className: "bg-chart-2/15 text-foreground border-chart-2/40" },
  ARRIVED: { label: "Arrived", className: "bg-chart-2/20 text-foreground border-chart-2/50" },
  IN_SERVICE: { label: "In service", className: "bg-primary/10 text-foreground border-primary/30" },
  COMPLETED: { label: "Completed", className: "bg-success/15 text-foreground border-success/40" },
  CANCELLED: { label: "Cancelled", className: "bg-destructive/10 text-foreground border-destructive/30" },
};

export function StatusBadge({ status, className }: { status: RequestStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        meta.className,
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function statusLabel(status: RequestStatus): string {
  return STATUS_META[status].label;
}
