import { BadgeCheck, Briefcase, CalendarClock, MapPin, Phone, Star } from "lucide-react";

import { HELPER_META, getService } from "@/data/mock";
import { cn } from "@/lib/utils";
import type { Helper } from "@/types/rescue";

export function HelperProfileCard({ helper, className }: { helper: Helper; className?: string }) {
  const meta = HELPER_META[helper.id];
  const initials = helper.name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return (
    <section className={cn("overflow-hidden rounded-4xl border border-border bg-card shadow-card", className)}>
      <div className="gradient-hero relative px-6 py-6">
        <div className="gradient-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative flex items-center gap-4">
          <span
            className="flex size-16 items-center justify-center rounded-3xl bg-surface-foreground/15 font-display text-xl font-bold text-surface-foreground"
            aria-hidden="true"
          >
            {initials}
          </span>
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-surface-foreground">
              <span className="truncate">{helper.name}</span>
              {helper.verified ? (
                <BadgeCheck className="size-5 shrink-0 text-accent" aria-label="Verified provider" />
              ) : null}
            </h2>
            <p className="mt-0.5 text-sm text-surface-foreground/75">
              {helper.serviceTypes.map((type) => getService(type).name).join(" · ")}
            </p>
            <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-surface-foreground">
              <Star className="size-4 fill-accent text-accent" aria-hidden="true" />
              {helper.rating.toFixed(1)}
              <span className="ml-2 text-xs font-medium text-surface-foreground/70">
                {helper.totalJobs.toLocaleString("en-IN")} completed jobs
              </span>
            </p>
          </div>
        </div>
      </div>

      <dl className="grid gap-4 p-6 sm:grid-cols-2">
        <Row icon={Briefcase} label="Equipment" value={helper.serviceDetails} />
        <Row
          icon={CalendarClock}
          label="Experience"
          value={meta ? `${meta.experienceYears} years` : "5 years"}
        />
        <Row icon={MapPin} label="Service area" value={meta?.serviceArea ?? helper.currentLocation.label} />
        <Row icon={Phone} label="Contact" value={helper.phone} />
        <Row
          icon={BadgeCheck}
          label="Verification"
          value={helper.verified ? "Verified Provider" : "Verification pending"}
        />
        <Row
          icon={CalendarClock}
          label="On RescueRoad since"
          value={meta ? String(meta.joinedYear) : "2021"}
        />
      </dl>
    </section>
  );
}

function Row({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof MapPin;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-2xl bg-secondary">
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 text-sm font-semibold text-card-foreground">{value}</dd>
      </div>
    </div>
  );
}
