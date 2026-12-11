import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, HelpCircle, ShieldCheck, Sparkles, Timer } from "lucide-react";

import { AppShell, SectionHeading } from "@/components/layout/AppShell";
import { HelperCard } from "@/components/rescue/HelperCard";
import { HowItWorks } from "@/components/rescue/HowItWorks";
import { RequestCard } from "@/components/rescue/RequestCard";
import { ServiceCard } from "@/components/rescue/ServiceCard";
import { Button } from "@/components/ui/button";
import { NEARBY_HELPERS, SERVICES, getService, helpersForService } from "@/data/mock";
import { useRescue } from "@/lib/rescue-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RescueRoad — On-demand roadside assistance in minutes" },
      {
        name: "description",
        content:
          "Broken down? Request a nearby tow truck, mechanic, tyre, battery or fuel expert with RescueRoad and track them live to your location.",
      },
      { property: "og:title", content: "RescueRoad — Roadside help in minutes" },
      {
        property: "og:description",
        content:
          "Request verified roadside experts — tow, mechanic, tyre, battery and fuel — and track your helper live.",
      },
    ],
  }),
  component: CustomerHome,
});

function CustomerHome() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const { selectedService, selectService, location, customerRequests, isServiceActive } =
    useRescue();

  const nearby = selectedService ? helpersForService(selectedService) : NEARBY_HELPERS;
  const recent = customerRequests.slice(0, 2);

  return (
    <AppShell>
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="gradient-hero relative overflow-hidden rounded-4xl p-6 shadow-lift sm:p-9"
      >
        <div className="gradient-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-surface-foreground/20 bg-surface-foreground/10 px-3 py-1 text-xs font-semibold text-surface-foreground">
            <Sparkles className="size-3.5 text-accent" aria-hidden="true" />
            24×7 emergency network
          </span>

          <h1 className="mt-4 text-3xl font-bold leading-tight text-surface-foreground sm:text-4xl md:text-5xl">
            Help when the road stops.
          </h1>
          <p className="mt-3 text-base text-surface-foreground/75 sm:text-lg">
            Get a nearby roadside expert to you in minutes — tow, mechanic, tyre, battery or fuel.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              size="lg"
              onClick={() => navigate({ to: "/request" })}
              className="gradient-accent h-14 rounded-2xl px-7 text-base font-bold text-accent-foreground shadow-glow transition-transform hover:brightness-105 active:scale-[0.98]"
            >
              Request Assistance
              <ArrowRight className="size-5" aria-hidden="true" />
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={() =>
                document
                  .getElementById("how-it-works")
                  ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
              }
              className="h-14 rounded-2xl border border-surface-foreground/20 px-6 text-base font-semibold text-surface-foreground hover:bg-surface-foreground/10 hover:text-surface-foreground"
            >
              <HelpCircle className="size-5" aria-hidden="true" />
              How it works
            </Button>
          </div>


          <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              { icon: Timer, label: "Avg. arrival", value: "11 min" },
              { icon: ShieldCheck, label: "Verified helpers", value: "480+" },
              { icon: Sparkles, label: "Rating", value: "4.8 ★" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-surface-foreground/10 p-3">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-surface-foreground/60">
                  <stat.icon className="size-3.5 text-accent" aria-hidden="true" />
                  {stat.label}
                </dt>
                <dd className="mt-1 text-lg font-bold text-surface-foreground">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </motion.section>

      <section className="mt-10">
        <SectionHeading
          title="What do you need?"
          description={`Showing helpers near ${location.label}`}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4">
          {SERVICES.map((service, index) => (
            <ServiceCard
              key={service.type}
              service={service}
              index={index}
              unavailable={!isServiceActive(service.type)}
              selected={selectedService === service.type}
              onSelect={(next) => {
                selectService(next.type);
                navigate({ to: "/request" });
              }}
            />
          ))}
        </div>

        {selectedService ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex flex-col gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm font-semibold">
              {getService(selectedService).name} selected · {getService(selectedService).eta} away
            </p>
            <Button
              onClick={() => navigate({ to: "/request" })}
              className="h-11 rounded-xl px-5 font-semibold active:scale-[0.98]"
            >
              Continue
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </motion.div>
        ) : null}
      </section>

      <section id="how-it-works" className="mt-10 scroll-mt-28">
        <SectionHeading
          title="How RescueRoad works"
          description="From breakdown to back on the road in four steps"
        />
        <HowItWorks />
      </section>

      <section className="mt-10">
        <SectionHeading
          title="Helpers near you"
          description="Live availability from the RescueRoad network"
        />
        <div className="grid gap-3 lg:grid-cols-2">
          {nearby.map((helper, index) => (
            <HelperCard key={helper.id} helper={helper} index={index} />
          ))}
        </div>
      </section>

      {recent.length > 0 ? (
        <section className="mt-10">
          <SectionHeading
            title="Recent activity"
            action={
              <Button asChild variant="ghost" className="rounded-xl font-semibold">
                <Link to="/history">See all</Link>
              </Button>
            }
          />
          <div className="grid gap-3 lg:grid-cols-2">
            {recent.map((request, index) => (
              <RequestCard key={request.id} request={request} index={index} />
            ))}
          </div>
        </section>
      ) : null}
    </AppShell>
  );
}
