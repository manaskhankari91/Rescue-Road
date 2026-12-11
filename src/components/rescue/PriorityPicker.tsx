import { motion, useReducedMotion } from "motion/react";

import { PRIORITIES } from "@/data/mock";
import { cn } from "@/lib/utils";
import type { RequestPriority } from "@/types/rescue";

export function PriorityPicker({
  value,
  onChange,
}: {
  value: RequestPriority;
  onChange: (priority: RequestPriority) => void;
}) {
  const reduce = useReducedMotion();

  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Request urgency">
        {PRIORITIES.map((item) => {
          const selected = value === item.value;
          return (
            <motion.button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(item.value)}
              {...(reduce ? {} : { whileTap: { scale: 0.98 } })}
              className={cn(
                "focus-ring relative flex min-h-[76px] flex-col items-start justify-center gap-1 rounded-2xl border p-4 text-left transition-colors",
                selected
                  ? item.value === "emergency"
                    ? "border-destructive/60 bg-destructive/10"
                    : "border-accent bg-accent/10"
                  : "border-border bg-card hover:border-accent/50",
              )}
            >
              <span className="flex items-center gap-2 text-sm font-bold text-card-foreground">
                <span className={cn("size-2.5 rounded-full", item.dot)} aria-hidden="true" />
                {item.label}
              </span>
              <span className="text-xs text-muted-foreground">{item.description}</span>
            </motion.button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Emergency requests are prioritized for the nearest available helper.
      </p>
    </div>
  );
}
