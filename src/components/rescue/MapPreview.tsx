import { motion, useReducedMotion } from "motion/react";
import { Navigation } from "lucide-react";

import { MAP_MARKERS } from "@/data/mock";
import { cn } from "@/lib/utils";
import type { GeoLocation } from "@/types/rescue";

/**
 * Simulated map surface.
 * Swap the grid background + markers for a real map SDK (Mapbox/Google) later —
 * the props already carry the pickup location and marker count.
 */
export function MapPreview({
  location,
  markerCount = MAP_MARKERS.length,
  className,
  caption = "Nearby helpers",
}: {
  location: GeoLocation;
  markerCount?: number;
  className?: string;
  caption?: string;
}) {
  const reduce = useReducedMotion();
  const markers = MAP_MARKERS.slice(0, markerCount);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-border bg-secondary",
        className,
      )}
      role="img"
      aria-label={`Simulated map showing ${location.label} and ${markers.length} nearby helpers`}
    >
      {/* map-like base */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(color-mix(in srgb, var(--border) 70%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--border) 70%, transparent) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 65%)",
        }}
        aria-hidden="true"
      />
      {/* roads */}
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute left-0 top-[38%] h-2 w-full rounded-full bg-background/70" />
        <div className="absolute left-[58%] top-0 h-full w-2 rounded-full bg-background/70" />
      </div>

      {markers.map((marker, index) => (
        <motion.span
          key={marker.id}
          initial={reduce ? false : { opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: reduce ? 0 : 0.15 + index * 0.12, duration: 0.4 }}
          className="absolute size-2.5 rounded-full bg-primary/70 ring-4 ring-primary/15"
          style={{ left: `${marker.x * 100}%`, top: `${marker.y * 100}%` }}
          aria-hidden="true"
        />
      ))}

      {/* customer pin */}
      <span
        className="absolute left-1/2 top-1/2 flex size-4 -translate-x-1/2 -translate-y-1/2"
        aria-hidden="true"
      >
        <span className="pulse-ring absolute inline-flex size-4 rounded-full bg-accent" />
        <span className="relative inline-flex size-4 rounded-full border-2 border-card bg-accent" />
      </span>

      <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-card/90 px-3 py-1.5 text-xs font-semibold text-card-foreground shadow-card">
        <Navigation className="size-3.5 text-accent" aria-hidden="true" />
        {caption}
      </span>
    </div>
  );
}
