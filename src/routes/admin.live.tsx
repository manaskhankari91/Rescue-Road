import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { AdminPageHeading, EmptyState } from "@/components/layout/AdminShell";
import {
  AdminButton,
  DetailDrawer,
  KeyValue,
  Panel,
  PaymentStatusPill,
  TableWrap,
  Td,
  Th,
} from "@/components/admin/AdminUI";
import { SegmentedTabs } from "@/components/helper/SegmentedTabs";
import { StatusBadge } from "@/components/rescue/StatusBadge";
import { maskPhone, requestCode } from "@/data/admin-mock";
import { SERVICES, getHelper } from "@/data/mock";
import { RESCUE_CONFIG } from "@/lib/config";
import { rupees } from "@/lib/pricing";
import { useRescue } from "@/lib/rescue-store";
import type { RequestStatus } from "@/types/rescue";

type Filter = "live" | "searching" | "completed" | "cancelled" | "all";

export const Route = createFileRoute("/admin/live")({
  validateSearch: (search: Record<string, unknown>) => ({
    request: typeof search["request"] === "string" ? search["request"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Live Request Monitor — RescueRoad Admin" },
      {
        name: "description",
        content: "Monitor every roadside assistance request, its provider and current status.",
      },
      { property: "og:title", content: "Live Request Monitor — RescueRoad Admin" },
      { property: "og:description", content: "Real-time request oversight for administrators." },
    ],
  }),
  component: AdminLive,
});

const LIVE_STATUSES: RequestStatus[] = [
  "SEARCHING",
  "MATCHED",
  "ACCEPTED",
  "ARRIVING",
  "ARRIVED",
  "IN_SERVICE",
];

function AdminLive() {
  const { request: selectedId } = Route.useSearch();
  const navigate = useNavigate();
  const { requests, customers, paymentFor, invoiceFor, cancelRequest, platformSettings } =
    useRescue();
  const [filter, setFilter] = useState<Filter>("live");

  const rows = requests
    .filter((req) => {
      if (filter === "all") return true;
      if (filter === "live") return LIVE_STATUSES.includes(req.status);
      if (filter === "searching") return req.status === "SEARCHING";
      if (filter === "completed") return req.status === "COMPLETED";
      return req.status === "CANCELLED";
    })
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const selected = requests.find((req) => req.id === selectedId) ?? null;
  const customer = selected ? customers.find((c) => c.id === selected.customerId) : null;
  const helper = selected?.helperId ? getHelper(selected.helperId) : null;
  const payment = selected ? paymentFor(selected.id) : null;
  const invoice = selected ? invoiceFor(selected.id) : null;

  const close = () => navigate({ to: "/admin/live", search: { request: undefined } });

  return (
    <div>
      <AdminPageHeading
        title="Live Requests"
        description={`Matching priority: ${platformSettings.matchingPriority} · radius ${platformSettings.defaultServiceRadiusKm} km`}
      />

      <SegmentedTabs
        className="mb-4"
        ariaLabel="Filter requests"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "live", label: "Live" },
          { value: "searching", label: "Searching" },
          { value: "completed", label: "Completed" },
          { value: "cancelled", label: "Cancelled" },
          { value: "all", label: "All" },
        ]}
      />

      <Panel>
        {rows.length === 0 ? (
          <EmptyState title="No requests in this view" hint="Try a different filter." />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Request</Th>
                <Th>Service</Th>
                <Th>Customer</Th>
                <Th>Provider</Th>
                <Th>Status</Th>
                <Th className="text-right">Amount</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {rows.map((req) => (
                <tr key={req.id}>
                  <Td>
                    <span className="font-bold text-foreground">{requestCode(req.id)}</span>
                    <span className="block text-xs text-muted-foreground">
                      {new Date(req.createdAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {" · "}
                      {req.pickupLocation.label}
                    </span>
                  </Td>
                  <Td>
                    {SERVICES.find((service) => service.type === req.serviceType)?.name ??
                      req.serviceType}
                  </Td>
                  <Td>
                    {customers.find((c) => c.id === req.customerId)?.name ?? "Demo customer"}
                  </Td>
                  <Td>{req.helperId ? (getHelper(req.helperId)?.name ?? "—") : "Unassigned"}</Td>
                  <Td>
                    <StatusBadge status={req.status} />
                  </Td>
                  <Td className="text-right tabular-nums">
                    {rupees(req.finalAmount ?? req.estimatedPrice ?? 0)}
                  </Td>
                  <Td className="text-right">
                    <AdminButton
                      tone="ghost"
                      onClick={() => navigate({ to: "/admin/live", search: { request: req.id } })}
                    >
                      Details
                    </AdminButton>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Panel>

      <DetailDrawer
        open={Boolean(selected)}
        title={selected ? requestCode(selected.id) : "Request"}
        onClose={close}
      >
        {selected ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selected.status} />
              {payment ? <PaymentStatusPill status={payment.paymentStatus} /> : null}
            </div>

            <Panel title="Request">
              <KeyValue
                label="Service"
                value={
                  SERVICES.find((service) => service.type === selected.serviceType)?.name ??
                  selected.serviceType
                }
              />
              <KeyValue label="Problem" value={selected.problemType ?? "—"} />
              <KeyValue label="Priority" value={selected.priority} />
              <KeyValue label="Pickup" value={selected.pickupLocation.label} />
              <KeyValue label="Drop" value={selected.destinationLocation?.label ?? "—"} />
              <KeyValue
                label="Vehicle"
                value={
                  selected.vehicleDetails
                    ? `${selected.vehicleDetails.make} ${selected.vehicleDetails.model} · ${selected.vehicleDetails.plate}`
                    : "Not provided"
                }
              />
            </Panel>

            <Panel title="People">
              <KeyValue label="Customer" value={customer?.name ?? "Demo customer"} />
              <KeyValue
                label="Contact"
                value={customer ? maskPhone(customer.phone) : "•••• ••••"}
              />
              <KeyValue label="Provider" value={helper?.name ?? "Unassigned"} />
              <KeyValue label="ETA" value={selected.etaMinutes ? `${selected.etaMinutes} min` : "—"} />
            </Panel>

            <Panel title="Money">
              <KeyValue label="Estimate" value={rupees(selected.estimatedPrice ?? 0)} />
              <KeyValue
                label="Final"
                value={selected.finalAmount ? rupees(selected.finalAmount) : "Pending"}
              />
              <KeyValue
                label="Provider payout"
                value={
                  invoice
                    ? rupees(Math.round(invoice.total * RESCUE_CONFIG.helperEarningShare))
                    : "—"
                }
              />
              <KeyValue label="Transaction" value={payment?.transactionId ?? "—"} />
            </Panel>

            {LIVE_STATUSES.includes(selected.status) ? (
              <AdminButton
                tone="danger"
                className="w-full"
                onClick={() => {
                  cancelRequest(selected.id);
                  close();
                }}
              >
                Cancel request (admin override)
              </AdminButton>
            ) : null}
          </div>
        ) : null}
      </DetailDrawer>
    </div>
  );
}
