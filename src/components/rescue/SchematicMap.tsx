import { motion, useReducedMotion } from "motion/react";
import { Car, MapPin, Navigation } from "lucide-react";

import { cn } from "@/lib/utils";
import type { GeoLocation } from "@/types/rescue";

/**
 * Schematic (non-geographic) map used across RescueRoad.
 *
 * INTEGRATION BOUNDARY: this is the ONLY place map visuals are drawn. A real
 * provider (Google Maps / Mapbox / OpenStreetMap) can replace the internals
 * while keeping this prop contract, so no screen hardcodes map markup.
 */
export interface SchematicMapProps {
  customerLocation: GeoLocation;
  helperLocation: GeoLocation;
  /** 0 = helper at origin, 1 = helper at the customer. */
  progress?: number;
  distanceKm?: number;
  etaMinutes?: number;
  /** Labels for the two markers. */
  customerLabel?: string;
  helperLabel?: string;
  landmarks?: string[];
  className?: string;
  /** Animate a travelling pulse along the route. */
  live?: boolean;
}

/** Cubic route used for both the drawn path and marker positioning. */
const ROUTE = {
  p0: { x: 46, y: 214 },
  p1: { x: 150, y: 210 },
  p2: { x: 170, y: 108 },
  p3: { x: 352, y: 52 },
};

function pointOnRoute(t: number) {
  const { p0, p1, p2, p3 } = ROUTE;
  const u = 1 - t;
  const x = u ** 3 * p0.x + 3 * u ** 2 * t * p1.x + 3 * u * t ** 2 * p2.x + t ** 3 * p3.x;
  const y = u ** 3 * p0.y + 3 * u ** 2 * t * p1.y + 3 * u * t ** 2 * p2.y + t ** 3 * p3.y;
  return { x, y };
}

const ROUTE_PATH = `M${ROUTE.p0.x} ${ROUTE.p0.y} C ${ROUTE.p1.x} ${ROUTE.p1.y}, ${ROUTE.p2.x} ${ROUTE.p2.y}, ${ROUTE.p3.x} ${ROUTE.p3.y}`;

export function SchematicMap({
  customerLocation,
  helperLocation,
  progress = 0,
  distanceKm,
  etaMinutes,
  customerLabel,
  helperLabel,
  landmarks = ["Ring Road", "City Centre", "Metro Depot"],
  className,
  live = false,
}: SchematicMapProps) {
  const reduce = useReducedMotion();
  const clamped = Math.min(1, Math.max(0, progress));
  const helperPoint = pointOnRoute(clamped);
  const customerPoint = pointOnRoute(1);

  return (
    <div
      className={cn(
        "relative h-72 overflow-hidden rounded-3xl border border-border bg-secondary sm:h-80",
        className,
      )}
      role="img"
      aria-label={`Schematic map showing helper near ${helperLocation.label} travelling to ${customerLocation.label}`}
    >
      {/* base grid */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(to right, color-mix(in oklab, var(--border) 70%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--border) 70%, transparent) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
        }}
        aria-hidden="true"
      />

      <svg className="absolute inset-0 size-full" viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true">
        {/* schematic roads + blocks */}
        <g stroke="color-mix(in oklab, var(--muted-foreground) 22%, transparent)" strokeWidth="10" strokeLinecap="round">
          <path d="M0 176 H400" />
          <path d="M116 260 V0" />
          <path d="M282 260 V0" />
          <path d="M0 74 H400" />
        </g>
        <g fill="color-mix(in oklab, var(--muted-foreground) 8%, transparent)">
          <rect x="18" y="94" width="76" height="58" rx="8" />
          <rect x="140" y="94" width="118" height="58" rx="8" />
          <rect x="304" y="96" width="78" height="56" rx="8" />
          <rect x="140" y="196" width="118" height="46" rx="8" />
        </g>

        {/* route */}
        <path
          d={ROUTE_PATH}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="10 12"
          opacity="0.35"
        />
        <motion.path
          d={ROUTE_PATH}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="5"
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: Math.max(0.02, clamped) }}
          transition={reduce ? { duration: 0 } : { duration: 0.9, ease: "easeOut" }}
        />
        {live ? (
          <circle
            r="9"
            fill="var(--accent)"
            opacity="0.28"
            cx={helperPoint.x}
            cy={helperPoint.y}
          />
        ) : null}
      </svg>

      {/* map labels */}
      {landmarks.slice(0, 3).map((label, index) => (
        <span
          key={label}
          className="pointer-events-none absolute text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70"
          style={
            [
              { left: "6%", top: "12%" },
              { left: "42%", top: "72%" },
              { right: "7%", top: "60%" },
            ][index]
          }
        >
          {label}
        </span>
      ))}

      <Marker
        x={helperPoint.x}
        y={helperPoint.y}
        tone="helper"
        label={helperLabel ?? `Helper · ${helperLocation.label}`}
        animated={live}
      >
        <Car className="size-4" aria-hidden="true" />
      </Marker>
      <Marker
        x={customerPoint.x}
        y={customerPoint.y}
        tone="customer"
        label={customerLabel ?? `You · ${customerLocation.label}`}
      >
        <MapPin className="size-4" aria-hidden="true" />
      </Marker>

      {distanceKm !== undefined || etaMinutes !== undefined ? (
        <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full border border-border bg-card/95 px-3 py-1.5 text-xs font-bold shadow-card backdrop-blur">
          <Navigation className="size-3.5 text-accent" aria-hidden="true" />
          {distanceKm !== undefined ? `${distanceKm.toFixed(1)} km` : null}
          {distanceKm !== undefined && etaMinutes !== undefined ? " · " : null}
          {etaMinutes !== undefined ? `~${etaMinutes} min` : null}
        </div>
      ) : null}
      <p className="absolute bottom-3 right-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Simulated map
      </p>
    </div>
  );
}

function Marker({
  children,
  x,
  y,
  tone,
  label,
  animated = false,
}: {
  children: React.ReactNode;
  x: number;
  y: number;
  tone: "helper" | "customer";
  label: string;
  animated?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
      initial={false}
      animate={{ left: `${(x / 400) * 100}%`, top: `${(y / 260) * 100}%` }}
      transition={reduce || !animated ? { duration: 0 } : { duration: 0.9, ease: "linear" }}
    >
      <span className="relative flex size-9 items-center justify-center">
        {tone === "customer" ? (
          <span className="pulse-ring absolute inline-flex size-9 rounded-full bg-accent" aria-hidden="true" />
        ) : null}
        <span
          className={cn(
            "relative flex size-9 items-center justify-center rounded-full shadow-card",
            tone === "customer"
              ? "gradient-accent text-accent-foreground"
              : "bg-primary text-primary-foreground",
          )}
        >
          {children}
        </span>
      </span>
      <span className="max-w-[132px] truncate rounded-full border border-border bg-card/95 px-2 py-0.5 text-[10px] font-semibold shadow-card">
        {label}
      </span>
    </motion.div>
  );
}
