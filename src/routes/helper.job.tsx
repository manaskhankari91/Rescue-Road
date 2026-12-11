import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import {
  Car,
  ClipboardList,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  ShieldCheck,
  Wallet,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { HelperChat } from "@/components/rescue/HelperChat";

import { HelperShell } from "@/components/layout/HelperShell";
import { JobStatusControl } from "@/components/helper/JobStatusControl";
import { RouteMap } from "@/components/helper/RouteMap";
import { SectionHeading } from "@/components/layout/AppShell";
import { StatusBadge } from "@/components/rescue/StatusBadge";
import { ServiceIcon } from "@/components/rescue/service-icons";
import { Button } from "@/components/ui/button";
import { HELPER_RATING_TAGS, PRIORITIES, getCustomer, getService } from "@/data/mock";
import { RatingPanel } from "@/components/rescue/RatingPanel";
import { rupees } from "@/lib/pricing";
import { distanceKm, etaMinutesFor } from "@/lib/geo";
import { useRescue } from "@/lib/rescue-store";
import { useTripSimulation } from "@/lib/use-trip-simulation";

export const Route = createFileRoute("/helper/job")({
  head: () => ({
    meta: [
      { title: "Active job — RescueRoad Helper" },
      {
        name: "description",
        content:
          "Track your active roadside assistance job: customer details, simulated route, ETA and step-by-step service status updates.",
      },
      { property: "og:title", content: "Active job — RescueRoad Helper" },
      {
        property: "og:description",
        content: "Manage the live roadside job from accepted through to service completed.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HelperJob,
});

function HelperJob() {
  const reduce = useReducedMotion();
  const [chatOpen, setChatOpen] = useState(false);
  const {
    helper,
    helperActiveJob,
    helperCompletedJobs,
    helperCancelJob,
    invoiceFor,
    paymentFor,
    ratingFor,
    submitRating,
  } = useRescue();
  const baseKm = helperActiveJob
    ? distanceKm(helper.currentLocation, helperActiveJob.pickupLocation)
    : 0;
  const trip = useTripSimulation({
    status: helperActiveJob?.status ?? "ACCEPTED",
    tripStartedAt: helperActiveJob?.tripStartedAt ?? null,
    baseEtaMinutes: helperActiveJob?.etaMinutes ?? etaMinutesFor(baseKm || 1),
    baseDistanceKm: baseKm || 1,
  });

  const lastCompleted = helperCompletedJobs[0];

  if (!helperActiveJob) {
    return (
      <HelperShell>
        {lastCompleted ? (
          <section className="mb-6 rounded-4xl border border-success/40 bg-card p-6 shadow-card">
            <h2 className="font-display text-lg font-bold">Last job completed</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {getService(lastCompleted.serviceType).name} ·{" "}
              {lastCompleted.pickupLocation.label}
            </p>
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              <Row
                icon={Wallet}
                label="You earned"
                value={rupees(lastCompleted.helperEarning ?? 0)}
              />
              <Row
                icon={ClipboardList}
                label="Problem"
                value={lastCompleted.problemType ?? "Not specified"}
              />
              <Row
                icon={Navigation}
                label="Distance"
                value={`${(lastCompleted.distanceKm ?? 0).toFixed(1)} km`}
              />
            </dl>

            {(() => {
              const invoice = invoiceFor(lastCompleted.id);
              const payment = paymentFor(lastCompleted.id);
              if (!invoice && !payment) return null;
              const paid =
                payment?.paymentStatus === "PAID" || payment?.paymentStatus === "PAID_CASH";
              return (
                <div className="mt-4 rounded-2xl bg-secondary p-4 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Customer amount</span>
                    <span className="font-bold tabular-nums">
                      {rupees(invoice?.total ?? lastCompleted.finalAmount ?? 0)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Payment</span>
                    <span
                      className={
                        paid ? "font-bold text-success" : "font-bold text-warning-foreground"
                      }
                    >
                      {paid
                        ? payment?.paymentStatus === "PAID_CASH"
                          ? "Received in cash"
                          : "Received"
                        : payment?.paymentStatus === "FAILED"
                          ? "Failed — customer retrying"
                          : "Awaiting customer payment"}
                    </span>
                  </div>
                </div>
              );
            })()}

            {ratingFor(lastCompleted.id, helper.id) ? (
              <p className="mt-4 rounded-2xl bg-success/15 p-3 text-sm font-semibold">
                Thanks for rating this customer.
              </p>
            ) : (
              <RatingPanel
                className="mt-4"
                title="Rate this customer"
                tags={HELPER_RATING_TAGS}
                onSubmit={(rating, feedback, tags) => {
                  submitRating({
                    requestId: lastCompleted.id,
                    fromUserId: helper.id,
                    toUserId: lastCompleted.customerId,
                    rating,
                    tags,
                    comment: feedback,
                  });
                  toast.success("Rating submitted", {
                    description: "Thanks — feedback keeps RescueRoad safe for everyone.",
                  });
                }}
                onSkip={() =>
                  submitRating({
                    requestId: lastCompleted.id,
                    fromUserId: helper.id,
                    toUserId: lastCompleted.customerId,
                    rating: 5,
                    tags: [],
                    comment: "",
                  })
                }
              />
            )}
          </section>
        ) : null}
        <div className="rounded-4xl border border-border bg-card p-8 text-center shadow-card">
          <span className="mx-auto flex size-14 items-center justify-center rounded-3xl bg-secondary">
            <ClipboardList className="size-6 text-muted-foreground" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-lg font-bold">No active job</h1>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Accept an incoming request and it will appear here with the route and status controls.
          </p>
          <Button asChild className="gradient-accent mt-6 h-12 rounded-2xl px-6 font-bold text-accent-foreground shadow-glow">
            <Link to="/helper/requests">View incoming requests</Link>
          </Button>
        </div>
      </HelperShell>
    );
  }

  const request = helperActiveJob;
  const service = getService(request.serviceType);
  const customer = getCustomer(request.customerId);
  const km = trip.remainingKm;
  const eta = trip.etaMinutes;
  const priority = PRIORITIES.find((p) => p.value === request.priority) ?? PRIORITIES[1]!;

  return (
    <HelperShell>
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-hero relative overflow-hidden rounded-4xl p-6 shadow-lift"
      >
        <div className="gradient-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-surface-foreground/60">
              Navigate to customer · {request.id}
            </p>
            <h1 className="mt-2 flex items-center gap-2 font-display text-2xl font-bold text-surface-foreground">
              <ServiceIcon type={request.serviceType} className="size-6 text-accent" />
              {service.name}
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-surface-foreground/75">
              <MapPin className="size-3.5 text-accent" aria-hidden="true" />
              {request.pickupLocation.label}
            </p>
          </div>
          <StatusBadge status={request.status} />
        </div>
      </motion.section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <RouteMap
            customerLocation={request.pickupLocation}
            helperLocation={helper.currentLocation}
            progress={trip.progress}
            distanceKm={km}
            etaMinutes={eta}
            live={trip.travelling}
            customerLabel={`${customer.name} · ${request.pickupLocation.label}`}
          />

          <section className="rounded-3xl border border-border bg-card p-5 shadow-card">
            <SectionHeading title="Customer & vehicle" />
            <dl className="grid gap-4 sm:grid-cols-2">
              <Row icon={Phone} label={customer.name} value={customer.phone} />
              <Row
                icon={Car}
                label="Vehicle"
                value={
                  [request.vehicleDetails?.make, request.vehicleDetails?.model]
                    .filter(Boolean)
                    .join(" ") || "Not provided"
                }
              />
              <Row
                icon={ClipboardList}
                label="Registration"
                value={request.vehicleDetails?.plate || "Not provided"}
              />
              <Row icon={Wrench} label="Problem" value={request.problemType ?? "Not specified"} />
              <Row icon={ClipboardList} label="Priority" value={priority.label} />
              <Row icon={Navigation} label="Distance" value={`${km.toFixed(1)} km`} />
              <Row
                icon={Navigation}
                label="ETA"
                value={trip.arrived ? "Arrived" : `${eta} min`}
              />
              <Row
                icon={ClipboardList}
                label="Est. customer price"
                value={`₹${request.estimatedPrice ?? 299}+`}
              />
            </dl>
            {request.problemDescription ? (
              <p className="mt-4 rounded-2xl bg-secondary p-3 text-sm text-muted-foreground">
                “{request.problemDescription}”
              </p>
            ) : null}
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <Button
                onClick={() =>
                  toast("Calling customer", {
                    description: `${customer.name} · ${customer.phone} (simulated)`,
                  })
                }
                className="h-12 flex-1 rounded-2xl font-bold"
              >
                <Phone className="size-4" aria-hidden="true" />
                Call customer
              </Button>
              <Button
                variant="secondary"
                onClick={() => setChatOpen(true)}
                className="h-12 flex-1 rounded-2xl font-bold"
              >
                <MessageSquare className="size-4" aria-hidden="true" />
                Message
              </Button>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
              <ShieldCheck className="size-4 text-accent" aria-hidden="true" />
              Safety guidance
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>Park safely, switch on hazard lights and wear a reflective jacket.</li>
              <li>Confirm the vehicle registration with the customer before starting work.</li>
              <li>Keep the customer informed at every step and never rush roadside repairs.</li>
              <li>Emergency support: 1800-RESCUE (simulated).</li>
            </ul>
          </section>
        </div>

        <div className="space-y-6 self-start">
          <div className="flex items-center justify-between rounded-3xl border border-border bg-card p-5 shadow-card">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Wallet className="size-4 text-success" aria-hidden="true" />
              Your earning
            </span>
            <span className="font-display text-2xl font-bold">
              ₹{(request.helperEarning ?? 0).toLocaleString("en-IN")}
            </span>
          </div>

          <JobStatusControl request={request} />

          {request.status !== "IN_SERVICE" ? (
            <Button
              variant="ghost"
              onClick={() => {
                helperCancelJob(request.id);
                toast("Job released", {
                  description: "The customer is being matched with another nearby helper.",
                });
              }}
              className="h-12 w-full rounded-2xl border border-destructive/30 font-semibold text-destructive"
            >
              Can't complete this job
            </Button>
          ) : null}
        </div>
      </div>

      <HelperChat
        open={chatOpen}
        onOpenChange={setChatOpen}
        requestId={request.id}
        helperName={customer.name}
        sender="helper"
        title={`Chat with ${customer.name}`}
      />
    </HelperShell>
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
        <dd className="mt-0.5 truncate text-sm font-semibold text-card-foreground">{value}</dd>
      </div>
    </div>
  );
}
