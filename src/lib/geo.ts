import { RESCUE_CONFIG } from "@/lib/config";
import type { GeoLocation } from "@/types/rescue";

/**
 * Mock geo helpers. Coordinates come from `src/data/mock.ts` today; a real
 * geolocation/routing service can replace these functions without UI changes.
 * No browser geolocation permissions are requested.
 */

const EARTH_RADIUS_KM = 6371;

const toRad = (value: number) => (value * Math.PI) / 180;

export function distanceKm(a: GeoLocation, b: GeoLocation): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  const km = 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
  return Math.round(km * 10) / 10;
}

/** Rough driving ETA for the demo: base dispatch time + city speed. */
export function etaMinutesFor(km: number): number {
  return Math.max(4, Math.round(4 + km * 2.6));
}

export function isWithinServiceRadius(
  km: number,
  radiusKm: number = RESCUE_CONFIG.serviceRadiusKm,
): boolean {
  return km <= radiusKm;
}
