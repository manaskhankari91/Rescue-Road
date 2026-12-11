import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import {
  BriefcaseBusiness,
  CheckCircle2,
  Inbox,
  MapPin,
  Star,
  ThumbsUp,
  Wallet,
} from "lucide-react";

import { HelperShell } from "@/components/layout/HelperShell";
import { OnlineToggle } from "@/components/helper/OnlineToggle";
import { StatCard } from "@/components/helper/StatCard";
import { SectionHeading } from "@/components/layout/AppShell";
import { ServiceIcon } from "@/components/rescue/service-icons";
import { Button } from "@/components/ui/button";
import { HELPER_TODAY_STATS, NEARBY_DEMAND, getService } from "@/data/mock";
import { useRescue } from "@/lib/rescue-store";

export const Route = createFileRoute("/helper/")({
  head: () => ({
    meta: [
      { title: "Helper dashboard — RescueRoad" },
      {
        name: "description",
        content:
          "Go online, track today's jobs and earnings, watch nearby roadside demand and accept incoming assistance requests on RescueRoad.",
      },
      { property: "og:title", content: "Helper dashboard — RescueRoad" },
      {
        property: "og:description",
        content: "Availability, earnings and live nearby demand for RescueRoad service providers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HelperHome,
});

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function HelperHome() {
  const reduce = useReducedMotion();
  const { helper, helperOnline, incomingOffers, helperActiveJob, helperEarningsToday } = useRescue();
  const demandTotal = NEARBY_DEMAND.reduce((sum, item) => sum + item.requests, 0);
  const firstName = helper.name.split(" ")[0] ?? helper.name;
  const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

  return (
    <HelperShell>
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-hero relative overflow-hidden rounded-4xl p-6 shadow-lift sm:p-7"
      >
        <div className="gradient-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative">
          <h1 className="font-display text-2xl font-bold text-surface-foreground sm:text-3xl">
            {greeting()}, {firstName}
          </h1>
          <p className="mt-1 text-sm text-surface-foreground/75">
            {helperOnline
              ? "You're available for nearby assistance."
              : "Go online to receive nearby requests."}
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-surface-foreground/70">
            <span className="flex items-center gap-1 font-semibold text-surface-foreground">
              <Star className="size-4 fill-accent text-accent" aria-hidden="true" />
              {helper.rating.toFixed(1)} rating
            </span>
            <span>{helper.serviceTypes.map((type) => getService(type).name).join(" · ")}</span>
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden="true" />
              {helper.currentLocation.label}
            </span>
          </p>

          <div className="mt-6 rounded-3xl border border-surface-foreground/15 bg-surface-foreground/5 p-4">
            <OnlineToggle />
          </div>
        </div>
      </motion.section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
        <section>
          <SectionHeading title="Today's activity" description="Your performance since midnight." />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            <StatCard
              index={0}
              icon={CheckCircle2}
              label="Completed jobs"
              value={String(HELPER_TODAY_STATS.completed)}
            />
            <StatCard
              index={1}
              icon={BriefcaseBusiness}
              label="Active jobs"
              value={String(helperActiveJob ? 1 : 0)}
            />
            <StatCard
              index={2}
              icon={Wallet}
              label="Today's earnings"
              value={rupees(helperEarningsToday)}
            />
            <StatCard
              index={3}
              icon={ThumbsUp}
              label="Acceptance rate"
              value={`${HELPER_TODAY_STATS.acceptanceRate}%`}
            />
            <StatCard
              index={4}
              icon={Star}
              label="Rating"
              value={`${HELPER_TODAY_STATS.rating.toFixed(1)} ★`}
            />
          </div>
        </section>

        <motion.section
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : 0.1 }}
          className="self-start rounded-4xl border border-border bg-card p-6 shadow-card"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Today's earnings
          </p>
          <p className="mt-2 font-display text-4xl font-bold text-card-foreground">
            {rupees(helperEarningsToday)}
          </p>
          <p className="mt-1 text-sm text-success">
            +{rupees(HELPER_TODAY_STATS.recentEarnings)} from {HELPER_TODAY_STATS.recentJobs}{" "}
            completed jobs
          </p>
          <Button
            asChild
            className="gradient-accent mt-5 h-13 w-full rounded-2xl text-base font-bold text-accent-foreground shadow-glow"
          >
            <Link to="/helper/earnings">
              <Wallet className="size-5" aria-hidden="true" />
              View Earnings
            </Link>
          </Button>
        </motion.section>
      </div>

      <section className="mt-8">
        <SectionHeading
          title="Nearby demand"
          description={`${demandTotal} customers nearby need assistance`}
          action={
            <Button asChild variant="secondary" className="h-10 rounded-full px-4 font-semibold">
              <Link to="/helper/requests">
                <Inbox className="size-4" aria-hidden="true" />
                Requests
                {incomingOffers.length > 0 ? ` (${incomingOffers.length})` : ""}
              </Link>
            </Button>
          }
        />
        <div className="grid gap-3 sm:grid-cols-3">
          {NEARBY_DEMAND.map((item, index) => {
            const service = getService(item.type);
            const mine = helper.serviceTypes.includes(item.type);
            return (
              <motion.article
                key={item.type}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: reduce ? 0 : index * 0.06 }}
                className="flex items-center gap-3 rounded-3xl border border-border bg-card p-4 shadow-card"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-accent/15">
                  <ServiceIcon type={item.type} className="size-5 text-accent" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-card-foreground">{service.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.requests} request{item.requests === 1 ? "" : "s"}
                    {mine ? " · matches you" : ""}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {!helperOnline ? (
        <div className="mt-8 rounded-4xl border border-border bg-card p-8 text-center shadow-card">
          <h2 className="font-display text-lg font-bold">You're offline</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Go online to receive nearby requests.
          </p>
        </div>
      ) : null}
    </HelperShell>
  );
}
