import { cn } from "@/lib/utils";
import { rupees } from "@/lib/pricing";
import type { LineItem } from "@/types/rescue";

/**
 * The single reusable money surface for RescueRoad.
 * Used for the pre-request estimate, the helper's final amount and receipts —
 * no screen renders its own fare rows.
 */
export function PriceBreakdown({
  title = "Estimated Fare",
  rows,
  total,
  totalLabel = "Estimated total",
  footnote,
  emphasis = false,
  className,
}: {
  title?: string;
  rows: LineItem[];
  total: number;
  totalLabel?: string;
  footnote?: string;
  /** Large amount typography for final / payable amounts. */
  emphasis?: boolean;
  className?: string;
}) {
  return (
    <section
      className={cn("rounded-3xl border border-border bg-card p-5 shadow-card", className)}
      aria-label={title}
    >
      <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">{title}</h3>

      <dl className="mt-4 space-y-2 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="font-semibold tabular-nums">{rupees(row.amount)}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex items-end justify-between gap-4 border-t border-border pt-4">
        <span className="text-sm font-bold">{totalLabel}</span>
        <span
          className={cn(
            "font-display font-bold tabular-nums",
            emphasis ? "text-3xl" : "text-xl",
          )}
        >
          {rupees(total)}
        </span>
      </div>

      {footnote ? <p className="mt-3 text-xs text-muted-foreground">{footnote}</p> : null}
    </section>
  );
}

/** Compact "starting price" chip used right after service selection. */
export function StartingPriceCard({
  startingPrice,
  note,
  className,
}: {
  startingPrice: number;
  note?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-3 rounded-3xl border border-border bg-card p-5 shadow-card",
        className,
      )}
    >
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Estimated starting price
        </p>
        <p className="mt-1 font-display text-3xl font-bold tabular-nums">
          {rupees(startingPrice)}+
        </p>
      </div>
      {note ? <p className="max-w-[60%] text-xs text-muted-foreground">{note}</p> : null}
    </div>
  );
}
