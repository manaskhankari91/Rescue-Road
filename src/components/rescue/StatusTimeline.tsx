import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";

import { TIMELINE_STEPS, statusIndex } from "@/lib/request-machine";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/types/rescue";

/** Customer-facing progress timeline driven by the shared request status. */
export function StatusTimeline({
  status,
  className,
}: {
  status: RequestStatus;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const current = statusIndex(status);

  return (
    <ol className={cn("space-y-4", className)} aria-live="polite">
      {TIMELINE_STEPS.map((step, index) => {
        const stepIndex = statusIndex(step.status);
        const done = current > stepIndex;
        const active = current === stepIndex || (index === 1 && status === "MATCHED");
        return (
          <li key={step.status} className="relative flex items-start gap-3">
            {index < TIMELINE_STEPS.length - 1 ? (
              <span
                className={cn(
                  "absolute left-[11px] top-6 h-[calc(100%+0.35rem)] w-0.5 rounded-full",
                  done ? "bg-accent" : "bg-border",
                )}
                aria-hidden="true"
              />
            ) : null}
            <motion.span
              initial={false}
              animate={reduce ? {} : { scale: active ? 1.12 : 1 }}
              transition={{ duration: 0.25 }}
              className={cn(
                "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold",
                done
                  ? "gradient-accent border-transparent text-accent-foreground"
                  : active
                    ? "border-accent bg-accent/15 text-accent-foreground"
                    : "border-border bg-muted text-muted-foreground",
              )}
              aria-hidden="true"
            >
              {done ? <Check className="size-3.5" /> : active ? <span className="size-2 rounded-full bg-accent" /> : ""}
            </motion.span>
            <span
              className={cn(
                "pt-0.5 text-sm",
                done || active ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
