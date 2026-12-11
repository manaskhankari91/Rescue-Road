import { BadgeCheck, IndianRupee, MapPin, Radius } from "lucide-react";
import { toast } from "sonner";

import { HELPER_DOCUMENTS, HELPER_SERVICE_AREAS, SERVICES } from "@/data/mock";
import { ServiceIcon } from "@/components/rescue/service-icons";
import { RESCUE_CONFIG } from "@/lib/config";
import { PLATFORM_COMMISSION_RATE, rupees } from "@/lib/pricing";
import { useRescue } from "@/lib/rescue-store";
import { cn } from "@/lib/utils";

/** Helper-editable services, service radius and (mock) verification status. */
export function ServiceSettings({ className }: { className?: string }) {
  const {
    helperServices,
    toggleHelperService,
    serviceRadiusKm,
    setServiceRadiusKm,
    servicePrices,
    setServicePrice,
  } = useRescue();

  return (
    <div className={cn("space-y-6", className)}>
      <section className="rounded-4xl border border-border bg-card p-6 shadow-card">
        <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
          Services you offer
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Only matching requests are sent to you.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {SERVICES.map((service) => {
            const active = helperServices.includes(service.type);
            return (
              <button
                key={service.type}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (active && helperServices.length === 1) {
                    toast("Keep at least one service", {
                      description: "You need one active service to receive requests.",
                    });
                    return;
                  }
                  toggleHelperService(service.type);
                }}
                className={cn(
                  "focus-ring flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors",
                  active ? "border-accent bg-accent/10" : "border-border bg-card hover:bg-secondary",
                )}
              >
                <span className="flex size-10 items-center justify-center rounded-2xl bg-secondary">
                  <ServiceIcon type={service.type} className="size-5 text-accent" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">{service.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {active ? "Active" : "Not offered"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-4xl border border-border bg-card p-6 shadow-card">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
          <IndianRupee className="size-4 text-accent" aria-hidden="true" />
          Your starting prices
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Customers see this as the estimated starting price. RescueRoad keeps{" "}
          {Math.round(PLATFORM_COMMISSION_RATE * 100)}% of the final amount.
        </p>
        <ul className="mt-4 space-y-2">
          {SERVICES.filter((service) => helperServices.includes(service.type)).map((service) => (
            <li
              key={service.type}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-secondary px-4 py-3"
            >
              <span className="flex items-center gap-2 text-sm font-bold">
                <ServiceIcon type={service.type} className="size-4 text-accent" />
                {service.name}
              </span>
              <span className="flex items-center gap-2">
                <label className="sr-only" htmlFor={`price-${service.type}`}>
                  {service.name} starting price in rupees
                </label>
                <span className="text-sm text-muted-foreground">₹</span>
                <input
                  id={`price-${service.type}`}
                  type="number"
                  min={0}
                  step={10}
                  value={servicePrices[service.type]}
                  onChange={(event) => setServicePrice(service.type, Number(event.target.value))}
                  className="focus-ring h-10 w-24 rounded-xl border border-border bg-card px-3 text-right text-sm font-bold tabular-nums"
                />
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          Example: a {rupees(servicePrices.mechanic)} job pays you{" "}
          {rupees(servicePrices.mechanic * (1 - PLATFORM_COMMISSION_RATE))} after commission.
        </p>
      </section>

      <section className="rounded-4xl border border-border bg-card p-6 shadow-card">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
          <Radius className="size-4 text-accent" aria-hidden="true" />
          Service radius
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          You currently receive requests within {serviceRadiusKm} km.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {RESCUE_CONFIG.serviceRadiusOptions.map((km) => (
            <button
              key={km}
              type="button"
              aria-pressed={km === serviceRadiusKm}
              onClick={() => setServiceRadiusKm(km)}
              className={cn(
                "focus-ring rounded-full border px-4 py-2 text-sm font-bold transition-colors",
                km === serviceRadiusKm
                  ? "gradient-accent border-transparent text-accent-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-secondary",
              )}
            >
              {km} km
            </button>
          ))}
        </div>

        <p className="mt-5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="size-4" aria-hidden="true" />
          Covering {HELPER_SERVICE_AREAS.join(", ")}
        </p>
      </section>

      <section className="rounded-4xl border border-border bg-card p-6 shadow-card">
        <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
          Verification
        </h2>
        <ul className="mt-4 space-y-2">
          {HELPER_DOCUMENTS.map((doc) => (
            <li
              key={doc.label}
              className="flex items-center justify-between rounded-2xl bg-secondary px-4 py-3 text-sm"
            >
              <span className="font-semibold">{doc.label}</span>
              <span className="flex items-center gap-1.5 font-bold text-success">
                <BadgeCheck className="size-4" aria-hidden="true" />
                {doc.status}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
