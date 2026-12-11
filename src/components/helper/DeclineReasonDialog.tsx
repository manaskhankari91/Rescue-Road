import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DECLINE_REASONS } from "@/data/mock";
import { cn } from "@/lib/utils";
import type { DeclineReason } from "@/types/rescue";

/**
 * Optional decline feedback. The decline itself already happened — this only
 * captures a mock reason and can always be skipped.
 */
export function DeclineReasonDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (reason: DeclineReason) => void;
}) {
  const [selected, setSelected] = useState<DeclineReason | null>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-3xl">
        <DialogHeader>
          <DialogTitle>Why are you declining?</DialogTitle>
          <DialogDescription>Optional — it helps us send you better requests.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-2">
          {DECLINE_REASONS.map((reason) => (
            <button
              key={reason.value}
              type="button"
              onClick={() => setSelected(reason.value)}
              className={cn(
                "focus-ring rounded-2xl border p-3 text-left text-sm font-semibold transition-colors",
                selected === reason.value
                  ? "border-accent bg-accent/10"
                  : "border-border bg-card hover:bg-secondary",
              )}
            >
              {reason.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="h-11 flex-1 rounded-2xl border border-border font-semibold text-muted-foreground"
          >
            Skip
          </Button>
          <Button
            disabled={!selected}
            onClick={() => selected && onSubmit(selected)}
            className="gradient-accent h-11 flex-1 rounded-2xl font-bold text-accent-foreground"
          >
            Submit
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
