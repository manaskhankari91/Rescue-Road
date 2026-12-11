import { Download, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { rupees } from "@/lib/pricing";
import type { Invoice, Payment, ServiceRequest } from "@/types/rescue";
import { SERVICES } from "@/data/mock";

const PAYMENT_LABEL: Record<Payment["paymentStatus"], string> = {
  PENDING: "Pending",
  PROCESSING: "Processing",
  PAID: "Paid",
  PAID_CASH: "Paid in cash",
  FAILED: "Failed",
  REFUNDED: "Refunded",
};

/** Downloadable mock receipt for a completed + paid request. */
export function ReceiptDialog({
  open,
  onOpenChange,
  request,
  invoice,
  payment,
  helperName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: ServiceRequest;
  helperName?: string | null;
  invoice: Invoice | null;
  payment: Payment | null;
}) {
  const service = SERVICES.find((item) => item.type === request.serviceType);
  const total = invoice?.total ?? request.finalAmount ?? request.estimatedPrice ?? 0;

  const rows: { label: string; amount: number }[] = [
    { label: `${service?.name ?? "Service"} (base)`, amount: invoice?.baseAmount ?? total },
    ...(invoice?.additionalServices ?? []),
    ...(invoice?.parts ?? []),
  ];

  function download() {
    const lines = [
      "RescueRoad — Service Receipt (demo)",
      `Receipt ID: ${invoice?.id ?? request.id}`,
      `Date: ${new Date(request.completedAt ?? request.createdAt).toLocaleString("en-IN")}`,
      `Service: ${service?.name ?? request.serviceType}`,
      `Location: ${request.pickupLocation.label}`,
      `Provider: ${helperName ?? "—"}`,
      "",
      ...rows.map((row) => `${row.label}: ${rupees(row.amount)}`),
      `Total paid: ${rupees(total)}`,
      `Payment: ${payment ? PAYMENT_LABEL[payment.paymentStatus] : "—"}${
        payment?.paymentLabel ? ` (${payment.paymentLabel})` : ""
      }`,
      `Transaction ID: ${payment?.transactionId ?? "—"}`,
      "",
      "This is a demo receipt generated locally by RescueRoad.",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `rescueroad-receipt-${invoice?.id ?? request.id}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Service Receipt</DialogTitle>
          <DialogDescription>
            Receipt <span className="font-mono">{invoice?.id ?? request.id}</span> ·{" "}
            {new Date(request.completedAt ?? request.createdAt).toLocaleString("en-IN")}
          </DialogDescription>
        </DialogHeader>

        <dl className="space-y-2 text-sm">
          <Row label="Service" value={service?.name ?? request.serviceType} />
          <Row label="Provider" value={helperName ?? "—"} />
          <Row label="Location" value={request.pickupLocation.label} />
        </dl>

        <div className="rounded-2xl bg-secondary p-4 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-4 py-1">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="font-semibold tabular-nums">{rupees(row.amount)}</span>
            </div>
          ))}
          <div className="mt-2 flex justify-between gap-4 border-t border-border pt-2">
            <span className="font-bold">Total paid</span>
            <span className="font-display text-lg font-bold tabular-nums">{rupees(total)}</span>
          </div>
        </div>

        <dl className="space-y-2 text-sm">
          <Row
            label="Payment"
            value={`${payment ? PAYMENT_LABEL[payment.paymentStatus] : "—"}${
              payment?.paymentLabel ? ` · ${payment.paymentLabel}` : ""
            }`}
          />
          <Row label="Transaction ID" value={payment?.transactionId ?? "—"} mono />
        </dl>

        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
          Demo receipt generated locally. No real payment was processed and no payment details are
          stored.
        </p>

        <Button onClick={download} className="h-12 w-full rounded-2xl font-bold">
          <Download className="size-4" aria-hidden="true" />
          Download receipt
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={mono ? "font-mono text-xs" : "max-w-[60%] text-right font-semibold"}>
        {value}
      </dd>
    </div>
  );
}
