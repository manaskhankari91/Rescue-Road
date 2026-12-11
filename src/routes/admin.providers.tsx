import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { useState } from "react";

import { AdminPageHeading, EmptyState } from "@/components/layout/AdminShell";
import {
  AdminButton,
  ConfirmAction,
  DetailDrawer,
  KeyValue,
  Panel,
  Pill,
  ProviderStatusPill,
  TableWrap,
  Td,
  Th,
} from "@/components/admin/AdminUI";
import { SegmentedTabs } from "@/components/helper/SegmentedTabs";
import { PROVIDER_DOCUMENTS, PROVIDER_METRICS, maskPhone } from "@/data/admin-mock";
import { NEARBY_HELPERS, SERVICES } from "@/data/mock";
import { rupees } from "@/lib/pricing";
import { useRescue } from "@/lib/rescue-store";
import type { ProviderStatus } from "@/types/rescue";

type Filter = "all" | ProviderStatus;

export const Route = createFileRoute("/admin/providers")({
  validateSearch: (search: Record<string, unknown>) => ({
    provider: typeof search["provider"] === "string" ? search["provider"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Provider Management — RescueRoad Admin" },
      {
        name: "description",
        content: "Verify, suspend and review roadside assistance providers on RescueRoad.",
      },
      { property: "og:title", content: "Provider Management — RescueRoad Admin" },
      { property: "og:description", content: "Provider verification and performance oversight." },
    ],
  }),
  component: AdminProviders,
});

function AdminProviders() {
  const { provider: selectedId } = Route.useSearch();
  const navigate = useNavigate();
  const { providerStatus, setProviderStatus, requests, payments } = useRescue();
  const [filter, setFilter] = useState<Filter>("all");

  const rows = NEARBY_HELPERS.filter(
    (helper) => filter === "all" || providerStatus(helper.id) === filter,
  );
  const selected = NEARBY_HELPERS.find((helper) => helper.id === selectedId) ?? null;

  const jobsFor = (helperId: string) =>
    requests.filter((req) => req.helperId === helperId && req.status === "COMPLETED");
  const earningsFor = (helperId: string) =>
    payments
      .filter(
        (payment) =>
          payment.helperId === helperId &&
          (payment.paymentStatus === "PAID" || payment.paymentStatus === "PAID_CASH"),
      )
      .reduce((sum, payment) => sum + Math.round(payment.amount * 0.75), 0);

  const close = () => navigate({ to: "/admin/providers", search: { provider: undefined } });

  return (
    <div>
      <AdminPageHeading
        title="Providers"
        description="Verification, performance and account status for every service partner."
      />

      <SegmentedTabs
        className="mb-4"
        ariaLabel="Filter providers"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "All" },
          { value: "PENDING", label: "Pending" },
          { value: "VERIFIED", label: "Verified" },
          { value: "SUSPENDED", label: "Suspended" },
          { value: "REJECTED", label: "Rejected" },
        ]}
      />

      <Panel>
        {rows.length === 0 ? (
          <EmptyState title="No providers in this view" />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Provider</Th>
                <Th>Services</Th>
                <Th>Rating</Th>
                <Th>Jobs</Th>
                <Th>Status</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {rows.map((helper) => (
                <tr key={helper.id}>
                  <Td>
                    <span className="font-bold text-foreground">{helper.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {maskPhone(helper.phone)}
                    </span>
                  </Td>
                  <Td className="text-xs text-muted-foreground">
                    {helper.serviceTypes
                      .map(
                        (type) =>
                          SERVICES.find((service) => service.type === type)?.name ?? type,
                      )
                      .join(", ")}
                  </Td>
                  <Td className="tabular-nums">{helper.rating.toFixed(1)}</Td>
                  <Td className="tabular-nums">{helper.totalJobs + jobsFor(helper.id).length}</Td>
                  <Td>
                    <ProviderStatusPill status={providerStatus(helper.id)} />
                  </Td>
                  <Td className="text-right">
                    <AdminButton
                      tone="ghost"
                      onClick={() =>
                        navigate({ to: "/admin/providers", search: { provider: helper.id } })
                      }
                    >
                      Review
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
        title={selected?.name ?? "Provider"}
        onClose={close}
      >
        {selected ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <ProviderStatusPill status={providerStatus(selected.id)} />
              <Pill tone="accent">
                <Star className="size-3.5" aria-hidden="true" />
                {selected.rating.toFixed(1)}
              </Pill>
            </div>

            <Panel title="Profile">
              <KeyValue label="Business" value={selected.serviceDetails} />
              <KeyValue label="Phone" value={maskPhone(selected.phone)} />
              
              <KeyValue
                label="Services"
                value={selected.serviceTypes
                  .map((type) => SERVICES.find((service) => service.type === type)?.name ?? type)
                  .join(", ")}
              />
              <KeyValue label="Lifetime jobs" value={String(selected.totalJobs)} />
              <KeyValue label="Session payouts" value={rupees(earningsFor(selected.id))} />
            </Panel>

            <Panel title="Performance">
              <KeyValue
                label="Acceptance rate"
                value={`${PROVIDER_METRICS[selected.id]?.acceptanceRate ?? 0}%`}
              />
              <KeyValue
                label="Cancellation rate"
                value={`${PROVIDER_METRICS[selected.id]?.cancellationRate ?? 0}%`}
              />
              <KeyValue
                label="Avg response"
                value={`${PROVIDER_METRICS[selected.id]?.responseMinutes ?? 0} min`}
              />
            </Panel>

            <Panel title="Documents (demo only)">
              <ul className="space-y-2">
                {PROVIDER_DOCUMENTS.map((doc) => (
                  <li key={doc.label} className="flex items-center justify-between text-sm">
                    <span className="text-card-foreground">{doc.label}</span>
                    <Pill tone="success">{doc.status}</Pill>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">
                No real KYC is performed — these are placeholders for a future verification service.
              </p>
            </Panel>

            <div className="flex flex-wrap gap-2">
              <AdminButton onClick={() => setProviderStatus(selected.id, "VERIFIED")}>
                Approve
              </AdminButton>
              <AdminButton tone="ghost" onClick={() => setProviderStatus(selected.id, "PENDING")}>
                Move to pending
              </AdminButton>
              <ConfirmAction
                tone="ghost"
                label="Reject"
                title="Reject this provider?"
                description="They will not be able to accept assistance requests until they are verified again."
                confirmLabel="Reject provider"
                onConfirm={() => setProviderStatus(selected.id, "REJECTED")}
              />
              <ConfirmAction
                label="Suspend"
                title="Suspend provider?"
                description="This provider will no longer be able to go online or accept new assistance requests."
                confirmLabel="Suspend provider"
                onConfirm={() => setProviderStatus(selected.id, "SUSPENDED")}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Suspended and unverified providers stop receiving new assistance requests
              immediately.
            </p>
          </div>
        ) : null}
      </DetailDrawer>
    </div>
  );
}
