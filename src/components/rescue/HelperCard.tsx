import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, MapPin, Phone, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getService } from "@/data/mock";
import type { Helper } from "@/types/rescue";

interface HelperCardProps {
  helper: Helper;
  index?: number;
  compact?: boolean;
  onCall?: (helper: Helper) => void;
  className?: string;
}

export function HelperCard({ helper, index = 0, compact = false, onCall, className }: HelperCardProps) {
  const reduce = useReducedMotion();
  const initials = helper.name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: reduce ? 0 : index * 0.05 }}
      {...(reduce ? {} : { whileHover: { y: -2 } })}
      className={cn(
        "flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-card",
        className,
      )}
    >
      <span
        className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-sm font-bold text-secondary-foreground"
        aria-hidden="true"
      >
        {initials}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <h3 className="truncate text-sm font-semibold text-card-foreground">{helper.name}</h3>
          {helper.verified ? (
            <BadgeCheck className="size-4 shrink-0 text-accent" aria-label="Verified helper" />
          ) : null}
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {helper.serviceTypes.map((type) => getService(type).name).join(" · ")}
        </p>
        {!compact ? (
          <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
            <MapPin className="size-3" aria-hidden="true" />
            {helper.currentLocation.label} · {helper.distanceKm} km
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <span className="flex items-center gap-1 text-sm font-semibold text-card-foreground">
          <Star className="size-3.5 fill-accent text-accent" aria-hidden="true" />
          {helper.rating.toFixed(1)}
        </span>
        <span className="text-xs font-medium text-muted-foreground">{helper.etaMinutes} min away</span>
        {onCall ? (
          <Button
            size="sm"
            variant="secondary"
            className="mt-1 h-8 rounded-full px-3"
            onClick={() => onCall(helper)}
          >
            <Phone className="size-3.5" aria-hidden="true" />
            Call
          </Button>
        ) : null}
      </div>
    </motion.article>
  );
}

export function HelperCardSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
      <div className="size-12 shrink-0 animate-pulse rounded-2xl bg-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-muted" />
        <div className="h-3 w-1/3 animate-pulse rounded-full bg-muted" />
      </div>
      <div className="h-3.5 w-10 animate-pulse rounded-full bg-muted" />
    </div>
  );
}
