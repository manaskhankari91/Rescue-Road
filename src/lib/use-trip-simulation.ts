import { useEffect, useState } from "react";

import { RESCUE_CONFIG } from "@/lib/config";
import { isTravelling, statusIndex } from "@/lib/request-machine";
import type { RequestStatus } from "@/types/rescue";

/**
 * Simulated helper movement. Progress advances only while the request is
 * ARRIVING and freezes once ARRIVED is reached. Replaceable by real GPS
 * updates later — screens only consume the returned values.
 */
export function useTripSimulation({
  status,
  tripStartedAt,
  baseEtaMinutes,
  baseDistanceKm,
}: {
  status: RequestStatus;
  tripStartedAt?: string | null;
  baseEtaMinutes: number;
  baseDistanceKm: number;
}) {
  const travelling = isTravelling(status);
  const arrived = statusIndex(status) >= statusIndex("ARRIVED") && status !== "CANCELLED";
  const durationMs = Math.max(1, baseEtaMinutes) * RESCUE_CONFIG.tripSimulationMsPerEtaMinute;

  const compute = () => {
    if (arrived) return 1;
    if (!travelling || !tripStartedAt) return 0;
    const elapsed = Date.now() - new Date(tripStartedAt).getTime();
    return Math.min(0.97, Math.max(0, elapsed / durationMs));
  };

  const [progress, setProgress] = useState(compute);
  const [updatedAt, setUpdatedAt] = useState(() => Date.now());

  useEffect(() => {
    setProgress(compute());
    setUpdatedAt(Date.now());
    if (!travelling) return;
    const id = setInterval(() => {
      setProgress(compute());
      setUpdatedAt(Date.now());
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, tripStartedAt, durationMs]);

  const etaMinutes = arrived
    ? 0
    : Math.max(1, Math.ceil(baseEtaMinutes * (1 - progress)));
  const remainingKm = arrived ? 0 : Math.max(0.1, Math.round(baseDistanceKm * (1 - progress) * 10) / 10);

  return { progress, etaMinutes, remainingKm, updatedAt, travelling, arrived };
}

export function updatedAgo(updatedAt: number): string {
  const seconds = Math.max(0, Math.round((Date.now() - updatedAt) / 1000));
  if (seconds < 10) return "Updated just now";
  if (seconds < 60) return `Updated ${seconds}s ago`;
  return `Updated ${Math.round(seconds / 60)} min ago`;
}
