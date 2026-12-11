import { useMemo, useState } from "react";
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
import {
  ADDITIONAL_SERVICE_OPTIONS,
  FINAL_PRICE_DISCLAIMER,
  PART_OPTIONS,
  helperEarningFromTotal,
  rupees,
  sumItems,
} from "@/lib/pricing";
import { useRescue } from "@/lib/rescue-store";
import { cn } from "@/lib/utils";
import type { LineItem, ServiceRequest } from "@/types/rescue";

/**
 * Helper confirms the final amount before the job closes.
 * The customer's payment screen only ever shows this confirmed total.
 */
export function FinalAmountDialog({
  open,
  onOpenChange,
  request,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: ServiceRequest;
}) {
  const { completeJobWithInvoice } = useRescue();
  const [extraServices, setExtraServices] = useState<string[]>([]);
  const [parts, setParts] = useState<string[]>([]);

  const baseAmount = request.estimatedPrice ?? 299;
  const selectedServices = useMemo(
    () => ADDITIONAL_SERVICE_OPTIONS.filter((item) => extraServices.includes(item.label)),
    [extraServices],
  );
  const selectedParts = useMemo(
    () => PART_OPTIONS.filter((item) => parts.includes(item.label)),
    [parts],
  );
  const total = baseAmount + sumItems(selectedServices) + sumItems(selectedParts);
  const earning = helperEarningFromTotal(total);

  function toggle(list: string[], setList: (value: string[]) => void, label: string) {
    setList(list.includes(label) ? list.filter((item) => item !== label) : [...list, label]);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Confirm final amount</DialogTitle>
          <DialogDescription>
            Add anything extra you did, then confirm the amount the customer will pay.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between rounded-2xl bg-secondary px-4 py-3 text-sm">
          <span className="text-muted-foreground">Base service amount</span>
          <span className="font-semibold tabular-nums">{rupees(baseAmount)}</span>
        </div>

        <OptionGroup
          title="Additional services"
          options={ADDITIONAL_SERVICE_OPTIONS}
          selected={extraServices}
          onToggle={(label) => toggle(extraServices, setExtraServices, label)}
        />
        <OptionGroup
          title="Parts used"
          options={PART_OPTIONS}
          selected={parts}
          onToggle={(label) => toggle(parts, setParts, label)}
        />

        <div className="rounded-2xl border border-border p-4">
          <div className="flex items-end justify-between gap-4">
            <span className="text-sm font-bold">Customer pays</span>
            <span className="font-display text-2xl font-bold tabular-nums">{rupees(total)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">You earn</span>
            <span className="font-bold text-success tabular-nums">{rupees(earning)}</span>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{FINAL_PRICE_DISCLAIMER}</p>
        </div>

        <DialogFooter className="gap-2 sm:flex-row">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="h-12 flex-1 rounded-2xl border border-border font-semibold text-muted-foreground"
          >
            Not yet
          </Button>
          <Button
            onClick={() => {
              completeJobWithInvoice(request.id, {
                additionalServices: selectedServices,
                parts: selectedParts,
              });
              onOpenChange(false);
              toast.success("Service completed", {
                description: `${rupees(total)} sent to the customer for payment · you earn ${rupees(earning)}.`,
              });
            }}
            className="gradient-accent h-12 flex-1 rounded-2xl font-bold text-accent-foreground"
          >
            Confirm {rupees(total)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OptionGroup({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: LineItem[];
  selected: string[];
  onToggle: (label: string) => void;
}) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option.label);
          return (
            <button
              key={option.label}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(option.label)}
              className={cn(
                "focus-ring rounded-full border px-3 py-2 text-xs font-bold transition-colors",
                active
                  ? "gradient-accent border-transparent text-accent-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-secondary",
              )}
            >
              {option.label} · +{rupees(option.amount)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
