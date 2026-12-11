import { createFileRoute } from "@tanstack/react-router";

import { AdminPageHeading } from "@/components/layout/AdminShell";
import { Panel, Pill } from "@/components/admin/AdminUI";
import { EarningsChart } from "@/components/helper/EarningsChart";
import {
  PLATFORM_BASELINE,
  RESPONSE_SERIES,
  REVENUE_SERIES,
  SERVICE_MIX,
} from "@/data/admin-mock";
import { SERVICES } from "@/data/mock";
import { rupees } from "@/lib/pricing";
import { useRescue } from "@/lib/rescue-store";

export const Route = createFileRoute("/admin/analytics")({
  head: () => ({
    meta: [
      { title: "Platform Analytics — RescueRoad Admin" },
      {
        name: "description",
        content: "Revenue trends, demand hotspots, service mix and response-time analytics.",
      },
      { property: "og:title", content: "Platform Analytics — RescueRoad Admin" },
      { property: "og:description", content: "Marketplace analytics for RescueRoad." },
    ],
  }),
  component: AdminAnalytics,
});

const HOTSPOTS = [
  { area: "Pimpri-Chinchwad", requests: 34 },
  { area: "Wakad", requests: 27 },
  { area: "Hinjawadi", requests: 22 },
  { area: "Akurdi", requests: 15 },
  { area: "Baner", requests: 11 },
];

function AdminAnalytics() {
  const { requests } = useRescue();
  const maxHotspot = Math.max(...HOTSPOTS.map((spot) => spot.requests));

  return (
    <div>
      <AdminPageHeading
        title="Analytics"
        description="Demand, revenue and service quality trends across the platform."
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <EarningsChart data={REVENUE_SERIES} />
        <Panel title="Average response time (minutes)">
          <div className="flex items-end gap-3">
            {RESPONSE_SERIES.map((point) => (
              <div key={point.label} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                  {point.amount}
                </span>
                <div className="flex h-28 w-full items-end">
                  <div
                    className="w-full rounded-t-xl bg-accent/30"
                    style={{ height: `${(point.amount / 14) * 100}%` }}
                    aria-hidden="true"
                  />
                </div>
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {point.label}
                </span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Service mix">
          <ul className="space-y-3">
            {SERVICE_MIX.map((entry) => (
              <li key={entry.type}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-card-foreground">
                    {SERVICES.find((service) => service.type === entry.type)?.name ?? entry.type}
                  </span>
                  <span className="tabular-nums text-muted-foreground">{entry.share}%</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-secondary">
                  <div
                    className="gradient-accent h-2 rounded-full"
                    style={{ width: `${entry.share}%` }}
                    aria-hidden="true"
                  />
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Demand hotspots">
          <ul className="space-y-3">
            {HOTSPOTS.map((spot) => (
              <li key={spot.area}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-card-foreground">{spot.area}</span>
                  <span className="tabular-nums text-muted-foreground">{spot.requests}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-secondary">
                  <div
                    className="h-2 rounded-full bg-accent/40"
                    style={{ width: `${(spot.requests / maxHotspot) * 100}%` }}
                    aria-hidden="true"
                  />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Summary
          label="Completion rate"
          value={`${PLATFORM_BASELINE.completionRate}%`}
          tone="success"
        />
        <Summary
          label="Cancellation rate"
          value={`${PLATFORM_BASELINE.cancellationRate}%`}
          tone="warning"
        />
        <Summary label="Revenue today" value={rupees(PLATFORM_BASELINE.revenueToday)} />
        <Summary label="Requests tracked" value={String(requests.length)} />
      </div>
    </div>
  );
}

function Summary({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "success" | "warning";
}) {
  return (
    <div className="rounded-3xl border border-border bg-card p-4 shadow-card">
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-xl font-bold text-card-foreground">{value}</p>
      <Pill tone={tone}>Last 7 days</Pill>
    </div>
  );
}
