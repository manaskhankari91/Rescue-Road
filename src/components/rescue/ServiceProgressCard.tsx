import { motion, useReducedMotion } from "motion/react";
import { Wrench } from "lucide-react";

import { cn } from "@/lib/utils";

function timeLabel(iso?: string | null) {
  if (!iso) return "Just now";
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

/**
 * Shown while a request is IN_SERVICE. No fake percentage — the real service
 * duration is unknown, so we only communicate that work is underway.
 */
export function ServiceProgressCard({
  helperName,
  serviceName,
  problem,
  startedAt,
  className,
}: {
  helperName: string;
  serviceName: string;
  problem?: string | null;
  startedAt?: string | null;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <section
      className={cn("rounded-3xl border border-border bg-card p-5 shadow-card", className)}
      aria-live="polite"
    >
      <div className="flex items-start gap-4">
        <motion.span
          className="gradient-accent flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-glow"
          animate={reduce ? {} : { rotate: [0, 12, -8, 0] }}
          transition={reduce ? { duration: 0 } : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
        >
          <Wrench className="size-6 text-accent-foreground" />
        </motion.span>
        <div className="min-w-0">
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
            Service in progress
          </h2>
          <p className="mt-1 font-display text-lg font-bold text-card-foreground">
            {helperName} is working on your vehicle.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">Service is currently in progress</p>
        </div>
      </div>

      <dl className="mt-4 space-y-1 rounded-2xl bg-secondary p-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Service</dt>
          <dd className="font-semibold">{serviceName}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Problem</dt>
          <dd className="max-w-[60%] truncate font-semibold">{problem ?? "Not specified"}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Started</dt>
          <dd className="font-semibold">{timeLabel(startedAt)}</dd>
        </div>
      </dl>
    </section>
  );
}
