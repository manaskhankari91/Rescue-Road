import { PriceBreakdown } from "@/components/rescue/PriceBreakdown";
import { ServiceIcon } from "@/components/rescue/service-icons";
import { PRIORITIES, SERVICE_RESPONSE_TIMES, getService } from "@/data/mock";
import { PRICE_DISCLAIMER, estimatePrice } from "@/lib/pricing";
import { useRescue } from "@/lib/rescue-store";
import type { GeoLocation, RequestPriority, ServiceType, VehicleDetails } from "@/types/rescue";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/70 py-3 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="max-w-[60%] text-right text-sm font-semibold text-card-foreground">
        {value}
      </span>
    </div>
  );
}

export function RequestSummary({
  serviceType,
  location,
  vehicle,
  problemType,
  priority,
}: {
  serviceType: ServiceType;
  location: GeoLocation;
  vehicle: VehicleDetails;
  problemType: string | null;
  priority: RequestPriority;
}) {
  const { servicePrices } = useRescue();
  const service = getService(serviceType);
  const estimate = estimatePrice(serviceType, priority, servicePrices);
  const priorityLabel = PRIORITIES.find((p) => p.value === priority)?.label ?? "Urgent";
  const vehicleLabel =
    [vehicle.make, vehicle.model].filter(Boolean).join(" ") ||
    (vehicle.vehicleType ? vehicle.vehicleType.toUpperCase() : "Not provided");

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-center gap-3">
        <span className="gradient-accent flex size-11 items-center justify-center rounded-2xl">
          <ServiceIcon type={serviceType} className="size-5 text-accent-foreground" />
        </span>
        <div>
          <h3 className="text-base font-bold text-card-foreground">Assistance summary</h3>
          <p className="text-xs text-muted-foreground">Review before we dispatch help</p>
        </div>
      </div>

      <div className="mt-3">
        <Row label="Service" value={service.name} />
        <Row label="Location" value={location.label} />
        <Row label="Vehicle" value={vehicleLabel} />
        <Row label="Problem" value={problemType ?? "Not specified"} />
        <Row label="Priority" value={priorityLabel} />
        <Row label="Estimated response" value={SERVICE_RESPONSE_TIMES[serviceType]} />
      </div>

      <PriceBreakdown
        className="mt-4 border-0 bg-secondary p-4 shadow-none"
        rows={[
          { label: `${service.name} (base)`, amount: estimate.base },
          { label: "Distance fee", amount: estimate.distanceFee },
          { label: "Platform fee", amount: estimate.platformFee },
        ]}
        total={estimate.total}
        footnote={PRICE_DISCLAIMER}
      />
    </div>
  );
}
