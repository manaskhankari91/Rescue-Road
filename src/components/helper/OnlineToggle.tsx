import { motion, useReducedMotion } from "motion/react";

import { useRescue } from "@/lib/rescue-store";
import { cn } from "@/lib/utils";

/** Animated Online/Offline availability control for the helper. */
export function OnlineToggle({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const { helperOnline, setHelperOnline, helperSuspended } = useRescue();

  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3", className)}>
      <div>
        <p className="flex items-center gap-2 text-sm font-bold text-surface-foreground">
          <span className="relative flex size-2.5">
            {helperOnline ? (
              <span className="pulse-ring absolute inline-flex size-2.5 rounded-full bg-success" />
            ) : null}
            <span
              className={cn(
                "relative inline-flex size-2.5 rounded-full",
                helperOnline ? "bg-success" : "bg-muted-foreground",
              )}
            />
          </span>
          {helperOnline ? "Online" : "Offline"}
        </p>
        <p className="mt-1 text-xs text-surface-foreground/70">
          {helperSuspended
            ? "Your account is suspended by the RescueRoad team. Contact support to restore access."
            : helperOnline
              ? "You're available for nearby assistance requests."
              : "You're offline. You won't receive new assistance requests."}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={helperOnline}
        aria-label="Availability"
        disabled={helperSuspended}
        onClick={() => setHelperOnline(!helperOnline)}
        className={cn(
          "focus-ring relative flex h-11 w-40 items-center rounded-full border p-1 transition-colors",
          helperOnline
            ? "border-success/50 bg-success/20"
            : "border-surface-foreground/20 bg-surface-foreground/10",
        )}
      >
        <motion.span
          layout={!reduce}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          className={cn(
            "absolute h-9 w-[76px] rounded-full",
            helperOnline ? "gradient-accent left-1 shadow-glow" : "left-[calc(100%-80px)] bg-surface-foreground/20",
          )}
          aria-hidden="true"
        />
        <span
          className={cn(
            "relative z-10 flex-1 text-center text-xs font-bold transition-colors",
            helperOnline ? "text-accent-foreground" : "text-surface-foreground/60",
          )}
        >
          Online
        </span>
        <span
          className={cn(
            "relative z-10 flex-1 text-center text-xs font-bold transition-colors",
            helperOnline ? "text-surface-foreground/60" : "text-surface-foreground",
          )}
        >
          Offline
        </span>
      </button>
    </div>
  );
}
