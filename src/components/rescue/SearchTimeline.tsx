import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export interface TimelineStep {
  label: string;
  state: "done" | "active" | "pending";
}

export function SearchTimeline({ steps }: { steps: TimelineStep[] }) {
  const reduce = useReducedMotion();

  return (
    <ol className="space-y-3.5">
      {steps.map((step) => (
        <motion.li
          key={step.label}
          layout={!reduce}
          className="flex items-center gap-3"
          aria-current={step.state === "active" ? "step" : undefined}
        >
          <span
            className={cn(
              "flex size-5 shrink-0 items-center justify-center rounded-full border",
              step.state === "done"
                ? "border-accent bg-accent text-accent-foreground"
                : step.state === "active"
                  ? "border-accent bg-accent/20"
                  : "border-border bg-muted",
            )}
            aria-hidden="true"
          >
            {step.state === "done" ? <Check className="size-3" /> : null}
            {step.state === "active" ? (
              <span className="relative flex size-2">
                <span className="pulse-ring absolute inline-flex size-2 rounded-full bg-accent" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
            ) : null}
          </span>
          <span
            className={cn(
              "text-sm",
              step.state === "pending" ? "text-muted-foreground" : "font-semibold text-foreground",
            )}
          >
            {step.label}
          </span>
        </motion.li>
      ))}
    </ol>
  );
}
