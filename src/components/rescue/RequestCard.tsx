import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { ChevronRight, MapPin, Receipt, Star } from "lucide-react";
import { useState } from "react";

import { ReceiptDialog } from "@/components/rescue/ReceiptDialog";
import { ServiceIcon } from "@/components/rescue/service-icons";
import { StatusBadge } from "@/components/rescue/StatusBadge";
import { getService, NEARBY_HELPERS } from "@/data/mock";
import { rupees } from "@/lib/pricing";
import { useRescue } from "@/lib/rescue-store";
import { cn } from "@/lib/utils";
import type { ServiceRequest } from "@/types/rescue";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function RequestCard({
  request,
  index = 0,
  className,
}: {
  request: ServiceRequest;
  index?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const { invoiceFor, paymentFor } = useRescue();
  const [receiptOpen, setReceiptOpen] = useState(false);
  const service = getService(request.serviceType);
  const helper = NEARBY_HELPERS.find((h) => h.id === request.helperId) ?? null;
  const payment = paymentFor(request.id);
  const paid = payment?.paymentStatus === "PAID" || payment?.paymentStatus === "PAID_CASH";
  const amount = request.finalAmount ?? request.estimatedPrice;

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: reduce ? 0 : index * 0.05 }}
      className={cn("rounded-2xl border border-border bg-card shadow-card", className)}
    >
      <Link
        to={
          request.status === "SEARCHING"
            ? "/searching"
            : request.helperId && request.status !== "COMPLETED" && request.status !== "CANCELLED"
              ? "/track"
              : "/requests"
        }
        className="focus-ring flex items-start gap-4 rounded-2xl p-4 transition-colors hover:bg-secondary/60"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary">
          <ServiceIcon type={request.serviceType} className="size-5 text-accent" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-card-foreground">{service.name}</h3>
            <StatusBadge status={request.status} />
          </div>
          <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
            <MapPin className="size-3 shrink-0" aria-hidden="true" />
            {request.pickupLocation.label}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatDate(request.createdAt)}
            {helper ? ` · ${helper.name}` : ""}
            {amount ? ` · ${rupees(amount)}${request.finalAmount ? "" : "+"}` : ""}
          </p>
          <p className="mt-1 font-mono text-[11px] uppercase text-muted-foreground/80">
            {request.id}
          </p>
          {request.rating ? (
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-card-foreground">
              <Star className="size-3 fill-accent text-accent" aria-hidden="true" />
              You rated {request.rating}.0
            </p>
          ) : null}
        </div>

        <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>

      {payment ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3">
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-bold",
              paid
                ? "bg-success/15 text-success"
                : payment.paymentStatus === "FAILED"
                  ? "bg-destructive/15 text-destructive"
                  : "bg-warning/20 text-warning-foreground",
            )}
          >
            {paid
              ? payment.paymentStatus === "PAID_CASH"
                ? "Paid in cash"
                : "Paid"
              : payment.paymentStatus === "FAILED"
                ? "Payment failed"
                : "Payment pending"}
          </span>
          {paid ? (
            <button
              type="button"
              onClick={() => setReceiptOpen(true)}
              className="focus-ring flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-bold text-accent hover:underline"
            >
              <Receipt className="size-3.5" aria-hidden="true" />
              View receipt
            </button>
          ) : (
            <Link to="/track" className="focus-ring text-xs font-bold text-accent hover:underline">
              Complete payment
            </Link>
          )}
        </div>
      ) : null}

      <ReceiptDialog
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        request={request}
        invoice={invoiceFor(request.id)}
        payment={payment}
        helperName={helper?.name ?? request.helperId ?? null}
      />
    </motion.div>
  );
}

export function RequestCardSkeleton() {
  return (
    <div className="flex gap-4 rounded-2xl border border-border bg-card p-4">
      <div className="size-11 animate-pulse rounded-2xl bg-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 w-2/5 animate-pulse rounded-full bg-muted" />
        <div className="h-3 w-3/5 animate-pulse rounded-full bg-muted" />
        <div className="h-3 w-1/4 animate-pulse rounded-full bg-muted" />
      </div>
    </div>
  );
}
