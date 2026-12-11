import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Car, MapPin } from "lucide-react";

import { statusLabel } from "@/components/rescue/StatusBadge";
import { updatedAgo } from "@/lib/use-trip-simulation";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/types/rescue";

export function EtaCard({
  helperName,
  status,
  etaMinutes,
  remainingKm,
  updatedAt,
  className,
}: {
  helperName: string;
  status: RequestStatus;
  etaMinutes: number;
  remainingKm: number;
  updatedAt: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const arrived = status === "ARRIVED" || status === "IN_SERVICE" || status === "COMPLETED";

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-3xl border border-border bg-card p-5 shadow-lift",
        className,
      )}
      aria-live="polite"
    >
      <div className="min-w-0">
        <p className="truncate text-base font-bold text-card-foreground">{helperName}</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
          {arrived ? (
            <MapPin className="size-4 text-accent" aria-hidden="true" />
          ) : (
            <Car className="size-4 text-accent" aria-hidden="true" />
          )}
          {statusLabel(status)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{updatedAgo(updatedAt)}</p>
      </div>

      <div className="shrink-0 text-right">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={arrived ? "arrived" : etaMinutes}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            {...(reduce ? {} : { exit: { opacity: 0, y: -10 } })}
            transition={{ duration: 0.25 }}
            className="font-display text-3xl font-bold leading-none text-card-foreground sm:text-4xl"
          >
            {arrived ? "Here" : `${etaMinutes} min`}
          </motion.p>
        </AnimatePresence>
        <p className="mt-1.5 text-xs font-semibold text-muted-foreground">
          {arrived ? "At your location" : `${remainingKm.toFixed(1)} km away`}
        </p>
      </div>
    </div>
  );
}
