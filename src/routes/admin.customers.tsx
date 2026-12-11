import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { AdminPageHeading, EmptyState } from "@/components/layout/AdminShell";
import {
  AdminButton,
  ConfirmAction,
  DetailDrawer,
  KeyValue,
  Panel,
  Pill,
  TableWrap,
  Td,
  Th,
} from "@/components/admin/AdminUI";
import { SegmentedTabs } from "@/components/helper/SegmentedTabs";
import { StatusBadge } from "@/components/rescue/StatusBadge";
import { maskPhone, requestCode } from "@/data/admin-mock";
import { rupees } from "@/lib/pricing";
import { useRescue } from "@/lib/rescue-store";

type Filter = "all" | "active" | "suspended";

export const Route = createFileRoute("/admin/customers")({
  validateSearch: (search: Record<string, unknown>) => ({
    customer: typeof search["customer"] === "string" ? search["customer"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Customer Management — RescueRoad Admin" },
      {
        name: "description",
        content: "Review customer accounts, request history and account status on RescueRoad.",
      },
      { property: "og:title", content: "Customer Management — RescueRoad Admin" },
      { property: "og:description", content: "Customer accounts and activity oversight." },
    ],
  }),
  component: AdminCustomers,
});

function AdminCustomers() {
  const { customer: selectedId } = Route.useSearch();
  const navigate = useNavigate();
  const { customers, setCustomerStatus, requests } = useRescue();
  const [filter, setFilter] = useState<Filter>("all");

  const rows = customers.filter((customer) => filter === "all" || customer.status === filter);
  const selected = customers.find((customer) => customer.id === selectedId) ?? null;
  const history = selected
    ? requests.filter((req) => req.customerId === selected.id).slice(0, 6)
    : [];

  const close = () => navigate({ to: "/admin/customers", search: { customer: undefined } });

  return (
    <div>
      <AdminPageHeading
        title="Customers"
        description="Accounts, spend and request history across the platform."
      />

      <SegmentedTabs
        className="mb-4"
        ariaLabel="Filter customers"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "All" },
          { value: "active", label: "Active" },
          { value: "suspended", label: "Suspended" },
        ]}
      />

      <Panel>
        {rows.length === 0 ? (
          <EmptyState title="No customers in this view" />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Customer</Th>
                <Th>Joined</Th>
                <Th>Requests</Th>
                <Th className="text-right">Spent</Th>
                <Th>Status</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {rows.map((customer) => (
                <tr key={customer.id}>
                  <Td>
                    <span className="font-bold text-foreground">{customer.name}</span>
                    <span className="block text-xs text-muted-foreground">{customer.email}</span>
                  </Td>
                  <Td className="text-xs text-muted-foreground">
                    {new Date(customer.joinedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </Td>
                  <Td className="tabular-nums">
                    {customer.requests}
                    <span className="block text-xs text-muted-foreground">
                      {customer.completed} done · {customer.cancelled} cancelled
                    </span>
                  </Td>
                  <Td className="text-right tabular-nums">{rupees(customer.totalSpent)}</Td>
                  <Td>
                    <Pill tone={customer.status === "active" ? "success" : "danger"}>
                      {customer.status === "active" ? "Active" : "Suspended"}
                    </Pill>
                  </Td>
                  <Td className="text-right">
                    <AdminButton
                      tone="ghost"
                      onClick={() =>
                        navigate({ to: "/admin/customers", search: { customer: customer.id } })
                      }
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
        title={selected?.name ?? "Customer"}
        onClose={close}
      >
        {selected ? (
          <div className="space-y-4">
            <Panel title="Account">
              <KeyValue label="Email" value={selected.email} />
              <KeyValue label="Phone" value={maskPhone(selected.phone)} />
              <KeyValue label="Avg rating given" value={selected.rating.toFixed(1)} />
              <KeyValue label="Total spent" value={rupees(selected.totalSpent)} />
              <KeyValue
                label="Status"
                value={selected.status === "active" ? "Active" : "Suspended"}
              />
            </Panel>

            <Panel title="Recent requests">
              {history.length === 0 ? (
                <p className="text-sm text-muted-foreground">No requests recorded in this demo.</p>
              ) : (
                <ul className="space-y-2">
                  {history.map((req) => (
                    <li
                      key={req.id}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-secondary/60 px-3 py-2"
                    >
                      <div>
                        <p className="text-sm font-bold text-card-foreground">
                          {requestCode(req.id)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {req.pickupLocation.label}
                        </p>
                      </div>
                      <StatusBadge status={req.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            {selected.status === "active" ? (
              <ConfirmAction
                className="w-full"
                label="Suspend account"
                title="Suspend customer?"
                description="This customer will not be able to create new assistance requests until reactivated."
                confirmLabel="Suspend customer"
                onConfirm={() => setCustomerStatus(selected.id, "suspended")}
              />
            ) : (
              <AdminButton
                className="w-full"
                onClick={() => setCustomerStatus(selected.id, "active")}
              >
                Reactivate account
              </AdminButton>
            )}
            <p className="text-xs text-muted-foreground">
              Contact details are masked. Only aggregated activity is shown to administrators.
            </p>
          </div>
        ) : null}
      </DetailDrawer>
    </div>
  );
}
