import { RESCUE_CONFIG } from "@/lib/config";
import { distanceKm, etaMinutesFor, isWithinServiceRadius } from "@/lib/geo";
import type { Helper, RequestPriority, ServiceRequest } from "@/types/rescue";

/**
 * Mock smart-matching engine.
 * Scores nearby helpers on service match, availability, distance, rating and
 * request priority. The score is internal only — the customer just sees
 * "Finding the best nearby helper...".
 */
export interface HelperMatch {
  helper: Helper;
  distanceKm: number;
  etaMinutes: number;
  /** Internal ranking score (0-100). Never rendered to customers. */
  score: number;
}

const PRIORITY_WEIGHT: Record<RequestPriority, number> = {
  normal: 1,
  urgent: 1.08,
  emergency: 1.16,
};

function scoreFor(request: ServiceRequest, helper: Helper, km: number): number {
  const serviceMatch = helper.serviceTypes.includes(request.serviceType) ? 40 : 0;
  const availability =
    helper.availabilityStatus === "available" ? 20 : helper.availabilityStatus === "busy" ? 6 : 0;
  const proximity =
    20 * Math.max(0, 1 - km / Math.max(1, RESCUE_CONFIG.serviceRadiusKm));
  const rating = (helper.rating / 5) * 20;
  const raw = (serviceMatch + availability + proximity + rating) * PRIORITY_WEIGHT[request.priority];
  return Math.round(Math.min(100, raw) * 10) / 10;
}

export function rankHelpers(request: ServiceRequest, helpers: Helper[]): HelperMatch[] {
  return helpers
    .filter(
      (helper) =>
        helper.serviceTypes.includes(request.serviceType) &&
        helper.availabilityStatus !== "offline",
    )
    .map((helper) => {
      const km = distanceKm(request.pickupLocation, helper.currentLocation);
      return { helper, distanceKm: km, etaMinutes: etaMinutesFor(km), score: scoreFor(request, helper, km) };
    })
    .filter((match) => isWithinServiceRadius(match.distanceKm))
    .sort((a, b) => b.score - a.score || a.distanceKm - b.distanceKm);
}

export function bestMatch(request: ServiceRequest, helpers: Helper[]): HelperMatch | null {
  return rankHelpers(request, helpers)[0] ?? null;
}
