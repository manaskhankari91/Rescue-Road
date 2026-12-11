import { LifeBuoy, Link2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * Mock "share your rescue" sheet. No clipboard permissions are used — the copy
 * action is simulated, and `shareUrl` is ready for a real link later.
 */
export function ShareRequestDialog({
  open,
  onOpenChange,
  helperName,
  etaLabel,
  locationLabel,
  shareUrl,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  helperName: string;
  etaLabel: string;
  locationLabel: string;
  shareUrl?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-3xl">
        <DialogHeader>
          <DialogTitle>Share your rescue status</DialogTitle>
          <DialogDescription>
            Let someone you trust know that help is on the way.
          </DialogDescription>
        </DialogHeader>

        <div className="gradient-hero relative overflow-hidden rounded-3xl p-5 shadow-lift">
          <div className="gradient-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-surface-foreground/70">
              <LifeBuoy className="size-4 text-accent" aria-hidden="true" />
              RescueRoad
            </p>
            <p className="mt-3 font-display text-lg font-bold text-surface-foreground">{helperName}</p>
            <dl className="mt-3 space-y-1 text-sm text-surface-foreground/80">
              <div className="flex justify-between gap-3">
                <dt>ETA</dt>
                <dd className="font-semibold text-surface-foreground">{etaLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Location</dt>
                <dd className="font-semibold text-surface-foreground">{locationLabel}</dd>
              </div>
            </dl>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:flex-row">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="h-12 flex-1 rounded-2xl border border-border font-semibold"
          >
            Close
          </Button>
          <Button
            onClick={() => {
              // Simulated for the demo; swap in navigator.share / clipboard later.
              void shareUrl;
              toast.success("Share link copied", {
                description: "Anyone with the link can follow your rescue status.",
              });
              onOpenChange(false);
            }}
            className="gradient-accent h-12 flex-1 rounded-2xl font-bold text-accent-foreground"
          >
            <Link2 className="size-4" aria-hidden="true" />
            Copy Share Link
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
