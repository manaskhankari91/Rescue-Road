import { Check } from "lucide-react";
import { FinalAmountDialog } from "@/components/helper/FinalAmountDialog";
import { rupees } from "@/lib/pricing";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { HELPER_JOB_STEPS } from "@/lib/request-machine";
import { useRescue } from "@/lib/rescue-store";
import { cn } from "@/lib/utils";
import type { ServiceRequest } from "@/types/rescue";

/**
 * Helper-side job progression. Only the single next action is offered:
 * Start Trip → I've Arrived → Start Service → Complete Service.
 */
export function JobStatusControl({ request }: { request: ServiceRequest }) {
  const reduce = useReducedMotion();
  const { advanceStatus } = useRescue();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const currentIndex = Math.max(
    0,
    HELPER_JOB_STEPS.findIndex((step) => step.status === request.status),
  );
  const next = HELPER_JOB_STEPS[currentIndex + 1];

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-card">
      <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Job status</h3>

      <ol className="mt-4 space-y-3">
        {HELPER_JOB_STEPS.map((step, index) => {
          const done = index <= currentIndex;
          const active = index === currentIndex;
          return (
            <li key={step.status} className="flex items-center gap-3">
              <motion.span
                initial={false}
                animate={reduce ? {} : { scale: active ? 1.1 : 1 }}
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold",
                  done
                    ? "gradient-accent border-transparent text-accent-foreground"
                    : "border-border bg-muted text-muted-foreground",
                )}
                aria-hidden="true"
              >
                {done ? <Check className="size-3.5" /> : index + 1}
              </motion.span>
              <span className={done ? "text-sm font-semibold" : "text-sm text-muted-foreground"}>
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>

      {next ? (
        <Button
          onClick={() => {
            if (next.status === "COMPLETED") {
              setConfirmOpen(true);
              return;
            }
            advanceStatus(request.id, next.status);
            toast.success(next.label, { description: next.toast });
          }}
          className="gradient-accent mt-5 h-16 w-full rounded-2xl text-lg font-bold text-accent-foreground shadow-glow active:scale-[0.99]"
        >
          {next.action}
        </Button>
      ) : (
        <div className="mt-5 space-y-3">
          <p className="rounded-2xl bg-success/15 p-3 text-sm font-semibold">
            Service completed — thanks for helping!
          </p>
          <dl className="rounded-2xl border border-border p-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Customer pays</dt>
              <dd className="font-semibold tabular-nums">
                {rupees(request.finalAmount ?? request.estimatedPrice ?? 299)}
              </dd>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <dt className="text-muted-foreground">You earned</dt>
              <dd className="font-display text-lg font-bold text-success tabular-nums">
                {rupees(request.helperEarning ?? 0)}
              </dd>
            </div>
          </dl>
        </div>
      )}

      <FinalAmountDialog open={confirmOpen} onOpenChange={setConfirmOpen} request={request} />
    </div>
  );
}
