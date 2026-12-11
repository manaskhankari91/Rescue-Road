import { Link } from "@tanstack/react-router";
import { Car } from "lucide-react";

import { getHelper } from "@/data/mock";
import { CUSTOMER_STATUS_COPY, isActiveStatus } from "@/lib/request-machine";
import { useRescue } from "@/lib/rescue-store";
import { useTripSimulation } from "@/lib/use-trip-simulation";

/**
 * Persistent compact banner shown on non-tracking customer screens while a
 * request is live. Hidden once the request is COMPLETED or CANCELLED.
 */
export function ActiveRequestBanner() {
  const { activeRequest } = useRescue();
  const helper = activeRequest?.helperId ? getHelper(activeRequest.helperId) ?? null : null;
  const trip = useTripSimulation({
    status: activeRequest?.status ?? "SEARCHING",
    tripStartedAt: activeRequest?.tripStartedAt ?? null,
    baseEtaMinutes: activeRequest?.etaMinutes ?? 8,
    baseDistanceKm: activeRequest?.distanceKm ?? 2.1,
  });

  if (!activeRequest || !isActiveStatus(activeRequest.status)) return null;

  const copy = CUSTOMER_STATUS_COPY[activeRequest.status];
  const showEta = activeRequest.status === "ARRIVING" || activeRequest.status === "ACCEPTED";

  return (
    <Link
      to={activeRequest.status === "SEARCHING" ? "/searching" : "/track"}
      className="focus-ring block border-b border-border bg-accent/12 transition-colors hover:bg-accent/20"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <span className="flex min-w-0 items-center gap-2.5 text-sm font-semibold">
          <span className="gradient-accent flex size-8 shrink-0 items-center justify-center rounded-xl shadow-glow">
            <Car className="size-4 text-accent-foreground" aria-hidden="true" />
          </span>
          <span className="truncate">{copy.headline(helper?.name)}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {showEta ? (
            <span className="hidden text-xs font-bold text-muted-foreground sm:inline">
              ETA {trip.etaMinutes} min
            </span>
          ) : null}
          <span className="rounded-full border border-border bg-card px-3 py-1 text-xs font-bold shadow-card">
            Track
          </span>
        </span>
      </div>
    </Link>
  );
}
