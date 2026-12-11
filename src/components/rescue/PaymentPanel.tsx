import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Banknote,
  Check,
  CreditCard,
  Loader2,
  Smartphone,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { rupees } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import type { Payment, PaymentMethod } from "@/types/rescue";

const UPI_APPS = ["Google Pay", "PhonePe", "Paytm", "Other UPI"];

/**
 * Demo payment surface. Payment methods are UI only — no payment provider is
 * contacted and no payment credentials are ever collected or stored.
 */
export function PaymentPanel({
  amount,
  payment,
  onPay,
  onRetry,
  onViewReceipt,
  className,
}: {
  amount: number;
  payment: Payment | null;
  onPay: (method: PaymentMethod, label: string, simulateFailure: boolean) => void;
  onRetry: () => void;
  onViewReceipt: () => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [method, setMethod] = useState<PaymentMethod>("upi");
  const [upiApp, setUpiApp] = useState(UPI_APPS[0]!);
  const [simulateFailure, setSimulateFailure] = useState(false);

  const status = payment?.paymentStatus ?? "PENDING";
  const label = method === "upi" ? upiApp : method === "card" ? "Demo card •••• 4242" : "Cash";

  if (status === "PROCESSING") {
    return (
      <section className={cn("rounded-4xl border border-border bg-card p-8 text-center shadow-card", className)}>
        <Loader2 className="mx-auto size-10 animate-spin text-accent" aria-hidden="true" />
        <p className="mt-4 font-display text-lg font-bold">Processing payment…</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Simulated payment for {rupees(amount)} — this is a demo, no real money moves.
        </p>
      </section>
    );
  }

  if (status === "PAID" || status === "PAID_CASH") {
    return (
      <section
        className={cn("rounded-4xl border border-success/40 bg-card p-8 text-center shadow-card", className)}
      >
        <motion.span
          initial={reduce ? false : { scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/15"
        >
          <Check className="size-8 text-success" aria-hidden="true" />
        </motion.span>
        <h3 className="mt-4 font-display text-xl font-bold">
          {status === "PAID_CASH" ? "Cash payment recorded" : "Payment Successful"}
        </h3>
        <p className="mt-1 font-display text-3xl font-bold tabular-nums">{rupees(amount)}</p>
        {payment?.transactionId ? (
          <p className="mt-2 text-xs text-muted-foreground">
            Transaction ID <span className="font-mono">{payment.transactionId}</span> · demo only
          </p>
        ) : null}
        <Button
          onClick={onViewReceipt}
          className="gradient-accent mt-5 h-12 rounded-2xl px-6 font-bold text-accent-foreground shadow-glow"
        >
          View Receipt
        </Button>
      </section>
    );
  }

  return (
    <section className={cn("rounded-4xl border border-border bg-card p-6 shadow-card", className)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
            Final amount
          </h3>
          <p className="mt-1 font-display text-4xl font-bold tabular-nums">{rupees(amount)}</p>
        </div>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-bold",
            status === "FAILED" ? "bg-destructive/15 text-destructive" : "bg-warning/20 text-warning-foreground",
          )}
        >
          {status === "FAILED" ? "Payment failed" : "Payment Pending"}
        </span>
      </div>

      <AnimatePresence>
        {status === "FAILED" ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="mt-4 rounded-2xl border border-destructive/40 bg-destructive/10 p-4"
          >
            <p className="flex items-center gap-2 text-sm font-bold text-destructive">
              <AlertTriangle className="size-4" aria-hidden="true" />
              Payment Failed
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              We couldn't process your payment. Your completed service is safe — try again or pick
              another method.
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <Button
                onClick={() => onPay(method, label, false)}
                className="h-11 flex-1 rounded-2xl font-bold"
              >
                Try Again
              </Button>
              <Button
                variant="ghost"
                onClick={onRetry}
                className="h-11 flex-1 rounded-2xl border border-border font-semibold"
              >
                Choose Another Method
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="mt-5 space-y-3">
        <MethodOption
          active={method === "upi"}
          onSelect={() => setMethod("upi")}
          icon={Smartphone}
          title="UPI"
          subtitle="Pay instantly from any UPI app"
        >
          <div className="mt-3 flex flex-wrap gap-2">
            {UPI_APPS.map((app) => (
              <button
                key={app}
                type="button"
                aria-pressed={upiApp === app}
                onClick={() => {
                  setMethod("upi");
                  setUpiApp(app);
                }}
                className={cn(
                  "focus-ring rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                  upiApp === app
                    ? "gradient-accent border-transparent text-accent-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-secondary",
                )}
              >
                {app}
              </button>
            ))}
          </div>
        </MethodOption>

        <MethodOption
          active={method === "card"}
          onSelect={() => setMethod("card")}
          icon={CreditCard}
          title="Credit / Debit Card"
          subtitle="Demo card only — never enter real card details"
        >
          <p className="mt-3 rounded-2xl bg-secondary px-3 py-2 font-mono text-sm">
            •••• •••• •••• 4242
            <span className="ml-2 font-sans text-xs font-semibold text-muted-foreground">
              Demo card
            </span>
          </p>
        </MethodOption>

        <MethodOption
          active={method === "cash"}
          onSelect={() => setMethod("cash")}
          icon={Banknote}
          title="Cash"
          subtitle="Pay cash directly to the service provider"
        >
          <p className="mt-3 text-sm text-muted-foreground">
            Pay {rupees(amount)} directly to the service provider, then mark it as paid.
          </p>
        </MethodOption>
      </div>

      <Button
        onClick={() => onPay(method, label, simulateFailure)}
        className="gradient-accent mt-5 h-14 w-full rounded-2xl text-base font-bold text-accent-foreground shadow-glow active:scale-[0.99]"
      >
        {method === "cash" ? "Mark as Paid" : `Pay ${rupees(amount)}`}
      </Button>

      <label className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <input
          type="checkbox"
          checked={simulateFailure}
          onChange={(event) => setSimulateFailure(event.target.checked)}
          className="size-3.5 accent-current"
        />
        Simulate a failed payment (demo/testing)
      </label>
      <p className="mt-2 text-center text-[11px] text-muted-foreground">
        Demo payments only — RescueRoad never collects or stores payment credentials.
      </p>
    </section>
  );
}

function MethodOption({
  active,
  onSelect,
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  active: boolean;
  onSelect: () => void;
  icon: typeof CreditCard;
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border p-4 transition-colors",
        active ? "border-accent bg-accent/10" : "border-border bg-card",
      )}
    >
      <button
        type="button"
        aria-pressed={active}
        onClick={onSelect}
        className="focus-ring flex w-full items-center gap-3 rounded-2xl text-left"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary">
          <Icon className="size-5 text-accent" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">{title}</span>
          <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>
        </span>
        <span
          className={cn(
            "flex size-5 items-center justify-center rounded-full border",
            active ? "border-accent bg-accent text-accent-foreground" : "border-border",
          )}
          aria-hidden="true"
        >
          {active ? <Check className="size-3" /> : null}
        </span>
      </button>
      {active ? children : null}
    </div>
  );
}
