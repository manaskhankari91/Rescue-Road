import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdminPageHeading } from "@/components/layout/AdminShell";
import { AdminButton, ConfirmAction, Panel, Pill } from "@/components/admin/AdminUI";
import { SERVICES } from "@/data/mock";
import { rupees } from "@/lib/pricing";
import { useRescue } from "@/lib/rescue-store";
import type { ServiceType } from "@/types/rescue";

export const Route = createFileRoute("/admin/services")({
  head: () => ({
    meta: [
      { title: "Service Catalogue — RescueRoad Admin" },
      {
        name: "description",
        content:
          "Add, edit, price, activate or deactivate roadside assistance services offered to customers.",
      },
      { property: "og:title", content: "Service Catalogue — RescueRoad Admin" },
      { property: "og:description", content: "Manage the services customers can request." },
    ],
  }),
  component: AdminServices,
});

function AdminServices() {
  const { serviceCatalog, updateService, addService } = useRescue();
  const [form, setForm] = useState({
    name: "",
    description: "",
    startingPrice: "499",
    icon: "🛠",
    baseType: "mechanic" as ServiceType,
  });

  const submit = () => {
    if (!form.name.trim() || !form.description.trim()) {
      toast.error("Add a service name and description.");
      return;
    }
    const service = addService({
      name: form.name.trim(),
      description: form.description.trim(),
      startingPrice: Number(form.startingPrice) || 0,
      icon: form.icon,
      baseType: form.baseType,
      active: true,
    });
    toast.success(`${service.name} added to the catalogue`);
    setForm({ ...form, name: "", description: "" });
  };

  return (
    <div>
      <AdminPageHeading
        title="Services"
        description="Deactivated services immediately disappear from the customer request screen."
      />

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Catalogue">
          <ul className="space-y-3">
            {serviceCatalog.map((service) => (
              <li
                key={service.id}
                className="rounded-2xl border border-border bg-secondary/40 p-3 sm:p-4"
              >
                <div className="flex flex-wrap items-start gap-3">
                  <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-lg"
                    aria-hidden="true"
                  >
                    {service.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-card-foreground">{service.name}</p>
                      <Pill tone={service.active ? "success" : "neutral"}>
                        {service.active ? "Active" : "Inactive"}
                      </Pill>
                      {service.custom ? <Pill tone="accent">Custom</Pill> : null}
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">{service.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="sr-only" htmlFor={`price-${service.id}`}>
                      Starting price for {service.name}
                    </label>
                    <div className="flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5">
                      <span className="text-xs font-bold text-muted-foreground">₹</span>
                      <input
                        id={`price-${service.id}`}
                        type="number"
                        min={0}
                        value={service.startingPrice}
                        onChange={(event) =>
                          updateService(service.id, {
                            startingPrice: Number(event.target.value) || 0,
                          })
                        }
                        className="w-20 bg-transparent text-sm font-bold tabular-nums text-card-foreground focus:outline-none"
                      />
                    </div>
                    {service.active ? (
                      <ConfirmAction
                        tone="ghost"
                        label="Deactivate"
                        title="Deactivate this service?"
                        description="Customers will see it as currently unavailable and cannot submit new requests for it. Requests already in progress continue normally."
                        confirmLabel="Deactivate service"
                        onConfirm={() => updateService(service.id, { active: false })}
                      />
                    ) : (
                      <AdminButton onClick={() => updateService(service.id, { active: true })}>
                        Activate
                      </AdminButton>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Starting at {rupees(service.startingPrice)} · matched as{" "}
                  {SERVICES.find((entry) => entry.type === service.baseType)?.name ??
                    service.baseType}
                </p>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Add a service">
          <div className="space-y-3">
            <Field label="Name">
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="e.g. Lockout Assistance"
                className="w-full rounded-2xl border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:outline-none"
              />
            </Field>
            <Field label="Description">
              <input
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="Short customer-facing tagline"
                className="w-full rounded-2xl border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:outline-none"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Starting price (₹)">
                <input
                  type="number"
                  min={0}
                  value={form.startingPrice}
                  onChange={(event) => setForm({ ...form, startingPrice: event.target.value })}
                  className="w-full rounded-2xl border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:outline-none"
                />
              </Field>
              <Field label="Icon">
                <input
                  value={form.icon}
                  onChange={(event) => setForm({ ...form, icon: event.target.value })}
                  maxLength={2}
                  className="w-full rounded-2xl border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:outline-none"
                />
              </Field>
            </div>
            <Field label="Matches providers of">
              <select
                value={form.baseType}
                onChange={(event) =>
                  setForm({ ...form, baseType: event.target.value as ServiceType })
                }
                className="w-full rounded-2xl border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:outline-none"
              >
                {SERVICES.map((service) => (
                  <option key={service.type} value={service.type}>
                    {service.name}
                  </option>
                ))}
              </select>
            </Field>
            <AdminButton className="w-full" onClick={submit}>
              <Plus className="size-3.5" aria-hidden="true" />
              Add service
            </AdminButton>
            <p className="text-xs text-muted-foreground">
              New services reuse an existing provider skill for matching, so they work with the
              current provider network straight away.
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}
