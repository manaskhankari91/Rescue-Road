import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/**
 * Deliberately minimal, mobile-friendly earnings bar chart.
 * No chart library: just tokenised bars so it matches the RescueRoad design.
 */
export function EarningsChart({
  data,
  className,
}: {
  data: { label: string; amount: number }[];
  className?: string;
}) {
  const reduce = useReducedMotion();
  const max = Math.max(...data.map((point) => point.amount), 1);

  return (
    <div className={cn("rounded-3xl border border-border bg-card p-5 shadow-card", className)}>
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
          Last 7 days
        </h3>
        <p className="text-xs text-muted-foreground">Peak ₹{max.toLocaleString("en-IN")}</p>
      </div>

      <div className="mt-5 flex items-end gap-2 sm:gap-3">
        {data.map((point, index) => (
          <div key={point.label} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2">
            <span className="text-[10px] font-semibold tabular-nums text-muted-foreground">
              {Math.round(point.amount / 100) / 10}k
            </span>
            <div className="flex w-full items-end" style={{ height: 130 }}>
              <motion.div
                initial={reduce ? false : { height: 0 }}
                animate={{ height: Math.round((point.amount / max) * 130) }}
                transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : index * 0.05 }}
                className={cn(
                  "w-full rounded-t-xl",
                  index === data.length - 1 ? "gradient-accent" : "bg-accent/25",
                )}
                style={{ minHeight: 6 }}
                aria-hidden="true"
              />
            </div>
            <span className="text-[11px] font-semibold text-muted-foreground">{point.label}</span>
          </div>
        ))}
      </div>
      <p className="sr-only">
        {data.map((point) => `${point.label}: ₹${point.amount}`).join(", ")}
      </p>
    </div>
  );
}
