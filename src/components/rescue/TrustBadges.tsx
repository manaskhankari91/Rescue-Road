import { BadgeCheck, Star, Wrench, Zap } from "lucide-react";

import { FAST_RESPONSE_THRESHOLD_MINUTES } from "@/data/mock";
import { cn } from "@/lib/utils";
import type { Helper } from "@/types/rescue";

/** Consistent provider trust signals, reused across customer + helper screens. */
export function TrustBadges({
  helper,
  className,
  compact = false,
}: {
  helper: Helper;
  className?: string;
  compact?: boolean;
}) {
  const fast = helper.etaMinutes <= FAST_RESPONSE_THRESHOLD_MINUTES;

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {helper.verified ? (
        <Badge tone="success" icon={BadgeCheck} label="Verified Provider" />
      ) : null}
      <Badge tone="accent" icon={Star} label={`${helper.rating.toFixed(1)} Rating`} />
      {compact ? null : (
        <Badge
          tone="muted"
          icon={Wrench}
          label={`${helper.totalJobs.toLocaleString("en-IN")} Jobs Completed`}
        />
      )}
      {fast ? <Badge tone="muted" icon={Zap} label="Fast Response" /> : null}
    </ul>
  );
}

function Badge({
  icon: Icon,
  label,
  tone,
}: {
  icon: typeof Star;
  label: string;
  tone: "success" | "accent" | "muted";
}) {
  return (
    <li
      className={cn(
        "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold",
        tone === "success"
          ? "bg-success/15 text-success"
          : tone === "accent"
            ? "bg-accent/15 text-accent"
            : "bg-secondary text-muted-foreground",
      )}
    >
      <Icon className={cn("size-3.5", tone === "accent" ? "fill-accent" : "")} aria-hidden="true" />
      {label}
    </li>
  );
}
