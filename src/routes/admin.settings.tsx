import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { AdminPageHeading } from "@/components/layout/AdminShell";
import { AdminButton, ConfirmAction, KeyValue, Panel, Pill } from "@/components/admin/AdminUI";
import { RESCUE_CONFIG } from "@/lib/config";
import { useRescue } from "@/lib/rescue-store";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({
    meta: [
      { title: "Platform Settings — RescueRoad Admin" },
      {
        name: "description",
        content: "Tune matching radius, matching priority, currency and platform branding.",
      },
      { property: "og:title", content: "Platform Settings — RescueRoad Admin" },
      { property: "og:description", content: "Configuration for the RescueRoad marketplace." },
    ],
  }),
  component: AdminSettings,
});

function AdminSettings() {
  const { platformSettings, updatePlatformSettings, activityLog, resetDemoData } = useRescue();

  return (
    <div>
      <AdminPageHeading
        title="Settings"
        description="Demo configuration — changes apply to this session only."
      />

      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Panel title="Platform">
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Platform name
              </span>
              <input
                value={platformSettings.platformName}
                onChange={(event) => updatePlatformSettings({ platformName: event.target.value })}
                className="w-full rounded-2xl border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Default service radius: {platformSettings.defaultServiceRadiusKm} km
              </span>
              <input
                type="range"
                min={2}
                max={platformSettings.maxSearchRadiusKm}
                step={1}
                value={platformSettings.defaultServiceRadiusKm}
                onChange={(event) =>
                  updatePlatformSettings({ defaultServiceRadiusKm: Number(event.target.value) })
                }
                className="w-full accent-accent"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Maximum search radius: {platformSettings.maxSearchRadiusKm} km
              </span>
              <input
                type="range"
                min={5}
                max={25}
                step={1}
                value={platformSettings.maxSearchRadiusKm}
                onChange={(event) =>
                  updatePlatformSettings({ maxSearchRadiusKm: Number(event.target.value) })
                }
                className="w-full accent-accent"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Matching priority
              </span>
              <select
                value={platformSettings.matchingPriority}
                onChange={(event) =>
                  updatePlatformSettings({
                    matchingPriority: event.target
                      .value as typeof platformSettings.matchingPriority,
                  })
                }
                className="w-full rounded-2xl border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:outline-none"
              >
                <option value="distance">Nearest provider first</option>
                <option value="availability">Fastest to respond</option>
                <option value="rating">Highest rated</option>
              </select>
            </label>

            <AdminButton onClick={() => toast.success("Platform settings saved")}>
              Save settings
            </AdminButton>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Matching engine">
            <KeyValue label="Offer timeout" value={`${RESCUE_CONFIG.incomingRequestTimeoutSeconds}s`} />
            <KeyValue
              label="Fallback matching"
              value={`${(RESCUE_CONFIG.autoMatchFallbackMs ?? 0) / 1000}s`}
            />
            <KeyValue label="Currency" value={platformSettings.currency} />
            <KeyValue
              label="Commission"
              value={`${Math.round(RESCUE_CONFIG.helperEarningShare * 100)}% to provider`}
            />
          </Panel>

          <Panel title="Security & access">
            <div className="flex items-start gap-3 rounded-2xl bg-secondary/60 p-3">
              <ShieldCheck className="mt-0.5 size-5 text-accent" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">
                Admin screens are permission-gated in one place, customer contact details are masked,
                and every management action is written to the activity log. Real authentication will
                reuse the same permission table.
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Pill tone="success">Role-gated routes</Pill>
              <Pill tone="success">Masked contacts</Pill>
              <Pill tone="success">Audit log</Pill>
            </div>
          </Panel>

          <Panel title="Demo data">
            <p className="text-sm text-muted-foreground">
              Restores RescueRoad to its original demo state — requests, helpers, earnings,
              payments, ratings, notifications and admin data.
            </p>
            <div className="mt-3">
              <ConfirmAction
                label="Reset Demo Data"
                title="Reset demo data?"
                description="This will reset RescueRoad to the original demo state. Everything created in this session will be discarded."
                confirmLabel="Reset Demo"
                onConfirm={() => {
                  resetDemoData();
                  toast.success("Demo data reset", {
                    description: "RescueRoad is back to its original state.",
                  });
                }}
              />
            </div>
          </Panel>

          <Panel title="Activity log">
            <ol className="space-y-2">
              {activityLog.slice(0, 8).map((entry) => (
                <li key={entry.id} className="flex items-start justify-between gap-3 text-sm">
                  <span className="text-card-foreground">
                    {entry.message}
                    <span className="block text-xs text-muted-foreground">
                      by {entry.actor ?? "System"}
                      {entry.target ? ` · ${entry.target}` : ""}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {new Date(entry.at).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </div>
  );
}
