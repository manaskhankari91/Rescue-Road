import { motion, useReducedMotion } from "motion/react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  index = 0,
  className,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  index?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: reduce ? 0 : index * 0.06 }}
      className={cn("rounded-3xl border border-border bg-card p-4 shadow-card sm:p-5", className)}
    >
      <span className="flex size-9 items-center justify-center rounded-2xl bg-accent/15">
        <Icon className="size-4.5 text-accent" aria-hidden="true" />
      </span>
      <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl font-bold text-card-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </motion.div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-3xl border border-border bg-card p-5">
      <div className="size-9 animate-pulse rounded-2xl bg-muted" />
      <div className="mt-3 h-3 w-2/3 animate-pulse rounded-full bg-muted" />
      <div className="mt-2 h-6 w-1/2 animate-pulse rounded-full bg-muted" />
    </div>
  );
}
