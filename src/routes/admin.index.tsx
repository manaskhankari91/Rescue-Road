import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  Timer,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react";

import { AdminPageHeading } from "@/components/layout/AdminShell";
import { Panel, Pill, TableWrap, Td, Th } from "@/components/admin/AdminUI";
import { StatCard } from "@/components/helper/StatCard";
import { EarningsChart } from "@/components/helper/EarningsChart";
import { StatusBadge } from "@/components/rescue/StatusBadge";
import { PLATFORM_BASELINE, REVENUE_SERIES, requestCode } from "@/data/admin-mock";
import { SERVICES, getHelper } from "@/data/mock";
import { rupees } from "@/lib/pricing";
import { useRescue } from "@/lib/rescue-store";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — RescueRoad" },
      {
        name: "description",
        content: "Platform overview: live requests, providers online, revenue and response times.",
      },
      { property: "og:title", content: "Admin Dashboard — RescueRoad" },
      {
        property: "og:description",
        content: "Live marketplace health for RescueRoad roadside assistance.",
      },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const { requests, customers, payments, activityLog, providerStatuses, helperOnline } =
    useRescue();

  const live = requests.filter(
    (req) => req.status !== "COMPLETED" && req.status !== "CANCELLED",
  );
  const completedSession = requests.filter((req) => req.status === "COMPLETED").length;
  const verifiedProviders = Object.values(providerStatuses).filter(
    (status) => status === "VERIFIED",
  ).length;
  const sessionRevenue = payments
    .filter((payment) => payment.paymentStatus === "PAID" || payment.paymentStatus === "PAID_CASH")
    .reduce((sum, payment) => sum + payment.amount, 0);
  const pendingVerifications = Object.values(providerStatuses).filter(
    (status) => status === "PENDING",
  ).length;

  const byService = SERVICES.map((service) => ({
    ...service,
    count: requests.filter((req) => req.serviceType === service.type).length,
  })).sort((a, b) => b.count - a.count);

  return (
    <div>
      <AdminPageHeading
        title="Control Center"
        description="Everything happening on RescueRoad right now."
        action={
          <Pill tone="accent">
            <Activity className="size-3.5" aria-hidden="true" />
            Live data
          </Pill>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Active requests"
          value={String(live.length)}
          hint={`${PLATFORM_BASELINE.activeRequests} across all cities`}
          icon={Activity}
          index={0}
        />
        <StatCard
          label="Completed"
          value={String(PLATFORM_BASELINE.completedToday + completedSession)}
          hint="Today"
          icon={CheckCircle2}
          index={1}
        />
        <StatCard
          label="Providers online"
          value={String(PLATFORM_BASELINE.onlineHelpers + (helperOnline ? 1 : 0))}
          hint={`${verifiedProviders} verified partners`}
          icon={Wrench}
          index={2}
        />
        <StatCard
          label="Customers"
          value={PLATFORM_BASELINE.customers.toLocaleString("en-IN")}
          hint={`${customers.filter((c) => c.status === "active").length} managed in demo`}
          icon={Users}
          index={3}
        />
        <StatCard
          label="Revenue today"
          value={rupees(PLATFORM_BASELINE.revenueToday + sessionRevenue)}
          hint="Platform + provider payouts"
          icon={TrendingUp}
          index={4}
        />
        <StatCard
          label="Avg response"
          value={`${PLATFORM_BASELINE.avgResponseMinutes} min`}
          hint="Request to acceptance"
          icon={Timer}
          index={5}
        />
        <StatCard
          label="Pending payments"
          value={rupees(PLATFORM_BASELINE.pendingPayments)}
          hint={`${payments.filter((p) => p.paymentStatus === "PENDING").length} in session`}
          icon={CreditCard}
          index={6}
        />
        <StatCard
          label="Verifications"
          value={String(pendingVerifications)}
          hint="Awaiting review"
          icon={BadgeCheck}
          index={7}
        />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <EarningsChart data={REVENUE_SERIES} />

          <Panel
            title="Live requests"
            action={
              <Link
                to="/admin/live"
                search={{ request: undefined }}
                className="focus-ring rounded-full text-xs font-bold text-accent"
              >
                Open monitor →
              </Link>
            }
          >
            {live.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active requests right now.</p>
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Request</Th>
                    <Th>Service</Th>
                    <Th>Provider</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {live.slice(0, 6).map((req) => (
                    <tr key={req.id}>
                      <Td>
                        <span className="font-bold text-foreground">{requestCode(req.id)}</span>
                        <span className="block text-xs text-muted-foreground">
                          {req.pickupLocation.label}
                        </span>
                      </Td>
                      <Td>
                        {SERVICES.find((service) => service.type === req.serviceType)?.name ??
                          req.serviceType}
                      </Td>
                      <Td>{req.helperId ? (getHelper(req.helperId)?.name ?? "—") : "Unassigned"}</Td>
                      <Td>
                        <StatusBadge status={req.status} />
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            )}
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Requests by service">
            <ul className="space-y-3">
              {byService.map((service) => {
                const max = Math.max(...byService.map((entry) => entry.count), 1);
                return (
                  <li key={service.type}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-card-foreground">{service.name}</span>
                      <span className="tabular-nums text-muted-foreground">{service.count}</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-secondary">
                      <div
                        className="gradient-accent h-2 rounded-full"
                        style={{ width: `${Math.max(4, (service.count / max) * 100)}%` }}
                        aria-hidden="true"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title="Recent activity">
            <ol className="space-y-3">
              {activityLog.slice(0, 7).map((entry) => (
                <li key={entry.id} className="flex gap-3">
                  <span
                    className="mt-1.5 size-2 shrink-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-card-foreground">{entry.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(entry.at).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {" · "}
                      {entry.kind}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </div>
  );
}
