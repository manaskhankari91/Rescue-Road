import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import type { ReactNode } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import type { PaymentStatus, ProviderStatus } from "@/types/rescue";

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn("rounded-3xl border border-border bg-card p-4 shadow-card sm:p-5", className)}
    >
      {title ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-card-foreground">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Pill({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "success" | "warning" | "danger" | "accent";
  children: ReactNode;
}) {
  const tones: Record<string, string> = {
    neutral: "border-border bg-secondary text-muted-foreground",
    success: "border-success/40 bg-success/15 text-foreground",
    warning: "border-warning/40 bg-warning/15 text-warning-foreground",
    danger: "border-destructive/35 bg-destructive/10 text-foreground",
    accent: "border-accent/40 bg-accent/15 text-accent-foreground",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

const PROVIDER_TONE: Record<ProviderStatus, "success" | "warning" | "danger" | "neutral"> = {
  VERIFIED: "success",
  PENDING: "warning",
  REJECTED: "neutral",
  SUSPENDED: "danger",
};

const PROVIDER_LABEL: Record<ProviderStatus, string> = {
  VERIFIED: "Verified",
  PENDING: "Pending",
  REJECTED: "Rejected",
  SUSPENDED: "Suspended",
};

export function ProviderStatusPill({ status }: { status: ProviderStatus }) {
  return <Pill tone={PROVIDER_TONE[status]}>{PROVIDER_LABEL[status]}</Pill>;
}

const PAYMENT_TONE: Record<PaymentStatus, "success" | "warning" | "danger" | "neutral"> = {
  PAID: "success",
  PAID_CASH: "success",
  PENDING: "warning",
  PROCESSING: "warning",
  FAILED: "danger",
  REFUNDED: "neutral",
};

const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  PAID: "Paid",
  PAID_CASH: "Paid in cash",
  PENDING: "Pending",
  PROCESSING: "Processing",
  FAILED: "Failed",
  REFUNDED: "Refunded",
};

export function PaymentStatusPill({ status }: { status: PaymentStatus }) {
  return <Pill tone={PAYMENT_TONE[status]}>{PAYMENT_LABEL[status]}</Pill>;
}

/** Horizontally scrollable table wrapper so admin tables work on mobile. */
export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[640px] border-separate border-spacing-y-2 text-left text-sm">
        {children}
      </table>
    </div>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={cn(
        "px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <td
      className={cn(
        "bg-secondary/50 px-3 py-3 align-middle first:rounded-l-2xl last:rounded-r-2xl",
        className,
      )}
    >
      {children}
    </td>
  );
}

export function AdminButton({
  children,
  onClick,
  tone = "primary",
  disabled,
  type = "button",
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  tone?: "primary" | "ghost" | "danger";
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}) {
  const tones: Record<string, string> = {
    primary: "gradient-accent text-accent-foreground shadow-glow",
    ghost: "border border-border bg-card text-card-foreground hover:bg-secondary",
    danger: "border border-destructive/40 bg-destructive/10 text-foreground hover:bg-destructive/15",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "focus-ring inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-opacity disabled:opacity-50",
        tones[tone],
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Right-hand detail drawer used for request / provider / customer details. */
export function DetailDrawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-foreground/50"
          onClick={onClose}
        >
          <motion.aside
            role="dialog"
            aria-label={title}
            initial={reduce ? false : { x: 420 }}
            animate={{ x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: 420 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="h-full w-full max-w-md overflow-y-auto border-l border-border bg-background p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-foreground">{title}</h2>
              <button
                type="button"
                aria-label="Close details"
                onClick={onClose}
                className="focus-ring rounded-full border border-border p-2 text-muted-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            {children}
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function KeyValue({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/60 py-2 last:border-b-0">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className="text-right text-sm font-semibold text-foreground">{value}</span>
    </div>
  );
}

/**
 * Destructive-action guard. Every irreversible admin action (suspend, reject,
 * refund, hide, deactivate) routes through this so nothing happens on a
 * single stray click.
 */
export function ConfirmAction({
  label,
  title,
  description,
  confirmLabel,
  onConfirm,
  tone = "danger",
  className,
}: {
  label: ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  tone?: "primary" | "ghost" | "danger";
  className?: string;
}) {
  const tones: Record<string, string> = {
    primary: "gradient-accent text-accent-foreground shadow-glow",
    ghost: "border border-border bg-card text-card-foreground hover:bg-secondary",
    danger: "border border-destructive/40 bg-destructive/10 text-foreground hover:bg-destructive/15",
  };
  return (
    <AlertDialog>
      <AlertDialogTrigger
        className={cn(
          "focus-ring inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-opacity",
          tones[tone],
          className,
        )}
      >
        {label}
      </AlertDialogTrigger>
      <AlertDialogContent className="rounded-3xl">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11 rounded-2xl font-semibold">Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="h-11 rounded-2xl bg-destructive font-semibold text-destructive-foreground hover:bg-destructive/90"
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
