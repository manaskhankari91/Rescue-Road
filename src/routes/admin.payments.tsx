import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { AdminPageHeading, EmptyState } from "@/components/layout/AdminShell";
import {
  AdminButton,
  ConfirmAction,
  Panel,
  PaymentStatusPill,
  TableWrap,
  Td,
  Th,
} from "@/components/admin/AdminUI";
import { SegmentedTabs } from "@/components/helper/SegmentedTabs";
import { PLATFORM_BASELINE, requestCode } from "@/data/admin-mock";
import { getHelper } from "@/data/mock";
import { rupees } from "@/lib/pricing";
import { useRescue } from "@/lib/rescue-store";

type Filter = "all" | "paid" | "pending" | "failed" | "refunded";

export const Route = createFileRoute("/admin/payments")({
  head: () => ({
    meta: [
      { title: "Payments & Refunds — RescueRoad Admin" },
      {
        name: "description",
        content: "Track transactions, provider payouts, failed payments and simulated refunds.",
      },
      { property: "og:title", content: "Payments & Refunds — RescueRoad Admin" },
      { property: "og:description", content: "Transaction oversight for the RescueRoad platform." },
    ],
  }),
  component: AdminPayments,
});

function AdminPayments() {
  const { payments, customers, refundPayment } = useRescue();
  const [filter, setFilter] = useState<Filter>("all");

  const rows = payments
    .filter((payment) => {
      if (filter === "all") return true;
      if (filter === "paid")
        return payment.paymentStatus === "PAID" || payment.paymentStatus === "PAID_CASH";
      if (filter === "pending")
        return payment.paymentStatus === "PENDING" || payment.paymentStatus === "PROCESSING";
      if (filter === "refunded") return payment.paymentStatus === "REFUNDED";
      return payment.paymentStatus === "FAILED";
    })
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const collected = payments
    .filter((p) => p.paymentStatus === "PAID" || p.paymentStatus === "PAID_CASH")
    .reduce((sum, p) => sum + p.amount, 0);
  const platformFee = Math.round(collected * 0.25);

  return (
    <div>
      <AdminPageHeading
        title="Payments"
        description="All amounts are simulated — no real payment provider is connected."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Collected" value={rupees(collected)} hint="Paid + cash" />
        <Metric label="Platform revenue" value={rupees(platformFee)} hint="25% commission" />
        <Metric
          label="Pending"
          value={rupees(
            payments
              .filter((p) => p.paymentStatus === "PENDING" || p.paymentStatus === "PROCESSING")
              .reduce((sum, p) => sum + p.amount, 0),
          )}
          hint={`${PLATFORM_BASELINE.successfulTransactions} successful today`}
        />
        <Metric
          label="Failed"
          value={String(payments.filter((p) => p.paymentStatus === "FAILED").length)}
          hint="Needs customer retry"
        />
      </div>

      <SegmentedTabs
        className="my-4"
        ariaLabel="Filter payments"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "All" },
          { value: "paid", label: "Paid" },
          { value: "pending", label: "Pending" },
          { value: "failed", label: "Failed" },
          { value: "refunded", label: "Refunded" },
        ]}
      />

      <Panel>
        {rows.length === 0 ? (
          <EmptyState title="No transactions in this view" />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Transaction</Th>
                <Th>Request</Th>
                <Th>Customer</Th>
                <Th>Provider</Th>
                <Th>Method</Th>
                <Th className="text-right">Amount</Th>
                <Th>Status</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {rows.map((payment) => (
                <tr key={payment.id}>
                  <Td>
                    <span className="font-bold text-foreground">
                      {payment.transactionId ?? "—"}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {new Date(payment.createdAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </Td>
                  <Td>{requestCode(payment.requestId)}</Td>
                  <Td>
                    {customers.find((c) => c.id === payment.customerId)?.name ?? "Demo customer"}
                  </Td>
                  <Td>{payment.helperId ? (getHelper(payment.helperId)?.name ?? "—") : "—"}</Td>
                  <Td className="text-xs text-muted-foreground">
                    {payment.paymentLabel ?? "Not selected"}
                  </Td>
                  <Td className="text-right tabular-nums">{rupees(payment.amount)}</Td>
                  <Td>
                    <PaymentStatusPill status={payment.paymentStatus} />
                  </Td>
                  <Td className="text-right">
                    {payment.paymentStatus === "PAID" || payment.paymentStatus === "PAID_CASH" ? (
                      <ConfirmAction
                        tone="ghost"
                        label="Refund"
                        title="Refund this payment?"
                        description={`${rupees(payment.amount)} will be marked as refunded for ${requestCode(payment.requestId)}. This cannot be undone.`}
                        confirmLabel="Refund payment"
                        onConfirm={() => {
                          refundPayment(payment.requestId);
                          toast.success(`Refund issued for ${requestCode(payment.requestId)}`);
                        }}
                      />
                    ) : null}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Panel>
    </div>
  );
}

function Metric({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-4 shadow-card">
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-xl font-bold text-card-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
