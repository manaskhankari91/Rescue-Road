import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Check, MapPin, Share2, ShieldAlert, Wrench, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { CancelRequestDialog } from "@/components/rescue/CancelRequestDialog";
import { EmergencyDialog } from "@/components/rescue/EmergencyDialog";
import { EtaCard } from "@/components/rescue/EtaCard";
import { HelperContactCard } from "@/components/rescue/HelperContactCard";
import { PaymentPanel } from "@/components/rescue/PaymentPanel";
import { RatingPanel } from "@/components/rescue/RatingPanel";
import { ReceiptDialog } from "@/components/rescue/ReceiptDialog";
import { SchematicMap } from "@/components/rescue/SchematicMap";
import { ServiceProgressCard } from "@/components/rescue/ServiceProgressCard";
import { ShareRequestDialog } from "@/components/rescue/ShareRequestDialog";
import { StatusTimeline } from "@/components/rescue/StatusTimeline";
import { statusLabel } from "@/components/rescue/StatusBadge";
import { Button } from "@/components/ui/button";
import { CURRENT_USER, CUSTOMER_RATING_TAGS, getHelper, getService } from "@/data/mock";
import { rupees } from "@/lib/pricing";
import { distanceKm, etaMinutesFor } from "@/lib/geo";
import { CUSTOMER_STATUS_COPY, cancellationPolicy } from "@/lib/request-machine";
import { useRescue } from "@/lib/rescue-store";
import { useTripSimulation } from "@/lib/use-trip-simulation";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "Track your helper — RescueRoad" },
      {
        name: "description",
        content:
          "Follow your RescueRoad helper on a live map with a countdown ETA, status timeline, chat and call options until your vehicle is back on the road.",
      },
      { property: "og:title", content: "Track your helper — RescueRoad" },
      {
        property: "og:description",
        content: "Live ETA, helper location and service status for your roadside request.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrackPage,
});

function durationMinutes(from?: string | null, to?: string | null) {
  if (!from || !to) return null;
  const mins = Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60_000);
  return Math.max(1, mins);
}

function TrackPage() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const {
    activeRequest,
    cancelRequest,
    rateRequest,
    resetDraft,
    invoiceFor,
    paymentFor,
    payForRequest,
    resetPayment,
    submitRating,
  } = useRescue();
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    if (!activeRequest) navigate({ to: "/requests" });
  }, [activeRequest, navigate]);

  const helper = activeRequest?.helperId ? getHelper(activeRequest.helperId) ?? null : null;
  const status = activeRequest?.status ?? "SEARCHING";

  // Helper dropped the job — request went back into the matching pool.
  useEffect(() => {
    if (status !== "SEARCHING" || !activeRequest) return;
    toast.error("Your helper is no longer available.", {
      description: "Finding another nearby helper…",
    });
    navigate({ to: "/searching" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // Prominent confirmation moments (arrival / service / completion).
  useEffect(() => {
    if (status === "ARRIVED" || status === "IN_SERVICE" || status === "COMPLETED") {
      setFlash(status);
      const id = setTimeout(() => setFlash(null), 2600);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [status]);

  const baseDistance =
    activeRequest && helper ? distanceKm(helper.currentLocation, activeRequest.pickupLocation) : 2.1;
  const baseEta = activeRequest?.etaMinutes ?? etaMinutesFor(baseDistance);

  const trip = useTripSimulation({
    status,
    tripStartedAt: activeRequest?.tripStartedAt ?? null,
    baseEtaMinutes: baseEta,
    baseDistanceKm: baseDistance,
  });

  if (!activeRequest) return null;

  const service = getService(activeRequest.serviceType);
  const copy = CUSTOMER_STATUS_COPY[status];
  const completed = status === "COMPLETED";
  const invoice = invoiceFor(activeRequest.id);
  const payment = paymentFor(activeRequest.id);
  const paid = payment?.paymentStatus === "PAID" || payment?.paymentStatus === "PAID_CASH";
  const serviceDuration =
    durationMinutes(activeRequest.acceptedAt, activeRequest.completedAt) ?? null;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Button asChild variant="ghost" className="h-10 rounded-2xl px-3 font-semibold">
            <Link to="/requests">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Minimize
            </Link>
          </Button>
          <span className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold shadow-card">
            <span className="relative flex size-2.5" aria-hidden="true">
              <span className="pulse-ring absolute inline-flex size-2.5 rounded-full bg-accent" />
              <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
            </span>
            {statusLabel(status)}
          </span>
        </div>

        <h1 className="font-display text-2xl font-bold sm:text-3xl">{copy.headline(helper?.name)}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {copy.detail(helper?.name)} · {service.name} · {activeRequest.pickupLocation.label}
        </p>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          {/* LEFT — live map */}
          <div className="relative">
            <SchematicMap
              customerLocation={activeRequest.pickupLocation}
              helperLocation={helper?.currentLocation ?? activeRequest.pickupLocation}
              progress={trip.progress}
              distanceKm={trip.remainingKm}
              etaMinutes={trip.etaMinutes}
              helperLabel={helper ? helper.name : "Searching…"}
              live={trip.travelling}
              className="lg:h-[26rem]"
            />

            <AnimatePresence>
              {flash ? (
                <motion.div
                  initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl bg-background/85 text-center backdrop-blur"
                >
                  <span className="gradient-accent flex size-16 items-center justify-center rounded-full shadow-glow">
                    {flash === "IN_SERVICE" ? (
                      <Wrench className="size-8 text-accent-foreground" aria-hidden="true" />
                    ) : flash === "ARRIVED" ? (
                      <MapPin className="size-8 text-accent-foreground" aria-hidden="true" />
                    ) : (
                      <Check className="size-8 text-accent-foreground" aria-hidden="true" />
                    )}
                  </span>
                  <p className="px-6 text-lg font-bold">{copy.headline(helper?.name)}</p>
                  <p className="px-8 text-sm text-muted-foreground">{copy.detail(helper?.name)}</p>
                  <Button
                    variant="secondary"
                    onClick={() => setFlash(null)}
                    className="mt-1 h-11 rounded-2xl px-5 font-semibold"
                  >
                    View Details
                  </Button>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {status === "IN_SERVICE" && helper ? (
              <ServiceProgressCard
                helperName={helper.name}
                serviceName={service.name}
                problem={activeRequest.problemType ?? activeRequest.problemDescription}
                startedAt={activeRequest.serviceStartedAt ?? null}
                className="mt-5"
              />
            ) : null}
          </div>

          {/* RIGHT — live request details */}
          {helper ? (
            <div className="space-y-5">
              <EtaCard
                helperName={helper.name}
                status={status}
                etaMinutes={trip.etaMinutes}
                remainingKm={trip.remainingKm}
                updatedAt={trip.updatedAt}
              />
              <HelperContactCard helper={helper} requestId={activeRequest.id} />

              <section className="rounded-3xl border border-border bg-card p-5 shadow-card">
                <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-muted-foreground">
                  Request status
                </h2>
                <StatusTimeline status={status} />
                <dl className="mt-5 space-y-1 rounded-2xl bg-secondary p-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Service</dt>
                    <dd className="font-semibold">{service.name}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Vehicle</dt>
                    <dd className="max-w-[60%] truncate font-semibold">
                      {`${activeRequest.vehicleDetails?.make ?? ""} ${
                        activeRequest.vehicleDetails?.model ?? ""
                      }`.trim() || "Not provided"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Problem</dt>
                    <dd className="max-w-[60%] truncate font-semibold">
                      {activeRequest.problemType ?? (activeRequest.problemDescription || "Not specified")}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Estimated fare</dt>
                    <dd className="font-semibold">₹{activeRequest.estimatedPrice ?? 299}+</dd>
                  </div>
                </dl>
              </section>

              <div className="grid gap-3 sm:grid-cols-2">
                <Button
                  variant="secondary"
                  onClick={() => setShareOpen(true)}
                  className="h-12 rounded-2xl font-semibold"
                >
                  <Share2 className="size-4" aria-hidden="true" />
                  Share Request
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setSafetyOpen(true)}
                  className="h-12 rounded-2xl border border-destructive/30 font-semibold text-destructive"
                >
                  <ShieldAlert className="size-4" aria-hidden="true" />
                  Safety · Emergency Help
                </Button>
              </div>

              {/* Cancellation rules come from the shared state machine. */}
              {cancellationPolicy(status).kind === "blocked" ? (
                <p
                  role="status"
                  className="rounded-2xl bg-secondary px-4 py-3 text-center text-sm font-semibold text-muted-foreground"
                >
                  {cancellationPolicy(status).title}
                </p>
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => setConfirmOpen(true)}
                  className="h-12 w-full rounded-2xl border border-border font-semibold text-muted-foreground"
                >
                  <XCircle className="size-4" aria-hidden="true" />
                  Cancel request
                </Button>
              )}
            </div>
          ) : (
            <p className="rounded-3xl border border-border bg-card p-6 text-center text-sm text-muted-foreground shadow-card">
              Still finding the best nearby helper for you…
            </p>
          )}
        </div>

        {completed ? (
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 space-y-5"
          >
            <div className="gradient-hero relative overflow-hidden rounded-4xl p-8 text-center shadow-lift">
              <div className="gradient-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
              <div className="relative">
                <motion.span
                  initial={reduce ? false : { scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="gradient-accent mx-auto flex size-16 items-center justify-center rounded-full shadow-glow"
                >
                  <Check className="size-8 text-accent-foreground" aria-hidden="true" />
                </motion.span>
                <h2 className="mt-4 font-display text-2xl font-bold text-surface-foreground">
                  You're back on the road!
                </h2>
                <p className="mt-2 text-sm text-surface-foreground/70">
                  Your assistance request has been completed.
                </p>
                <dl className="mx-auto mt-5 grid max-w-md gap-2 text-left text-sm text-surface-foreground/80 sm:grid-cols-3">
                  <div className="rounded-2xl bg-surface-foreground/10 p-3">
                    <dt className="text-xs uppercase tracking-wide">Service</dt>
                    <dd className="mt-1 font-semibold text-surface-foreground">{service.name}</dd>
                  </div>
                  <div className="rounded-2xl bg-surface-foreground/10 p-3">
                    <dt className="text-xs uppercase tracking-wide">Provider</dt>
                    <dd className="mt-1 font-semibold text-surface-foreground">
                      {helper?.name ?? "RescueRoad"}
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-surface-foreground/10 p-3">
                    <dt className="text-xs uppercase tracking-wide">Duration</dt>
                    <dd className="mt-1 font-semibold text-surface-foreground">
                      {serviceDuration ? `${serviceDuration} min` : "—"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
            {invoice || payment ? (
              <PaymentPanel
                amount={payment?.amount ?? activeRequest.finalAmount ?? 0}
                payment={payment}
                onPay={(method, label, simulateFailure) => {
                  void payForRequest(activeRequest.id, method, { label, simulateFailure }).then(
                    (status) => {
                      if (status === "FAILED") {
                        toast.error("Payment failed", {
                          description: "No money was deducted. Please try again.",
                        });
                        return;
                      }
                      toast.success(
                        status === "PAID_CASH" ? "Cash payment recorded" : "Payment successful",
                        { description: `${rupees(payment?.amount ?? 0)} · demo transaction.` },
                      );
                    },
                  );
                }}
                onRetry={() => resetPayment(activeRequest.id)}
                onViewReceipt={() => setReceiptOpen(true)}
              />
            ) : null}

            {paid ? (
              <RatingPanel
                initialRating={activeRequest.rating}
                tags={CUSTOMER_RATING_TAGS}
                onSubmit={(rating, feedback, tags) => {
                  rateRequest(activeRequest.id, rating, feedback);
                  submitRating({
                    requestId: activeRequest.id,
                    fromUserId: CURRENT_USER.id,
                    toUserId: activeRequest.helperId ?? "helper_1",
                    rating,
                    tags,
                    comment: feedback,
                  });
                  resetDraft();
                  toast.success("Thanks for your rating!", {
                    description: "Your feedback helps other drivers.",
                  });
                  navigate({ to: "/history" });
                }}
                onSkip={() => {
                  resetDraft();
                  navigate({ to: "/history" });
                }}
              />
            ) : null}
          </motion.section>
        ) : null}
      </div>

      <ShareRequestDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        helperName={helper?.name ?? "Your helper"}
        etaLabel={
          status === "ARRIVED" || status === "IN_SERVICE" || completed
            ? "Arrived"
            : `${trip.etaMinutes} min`
        }
        locationLabel={activeRequest.pickupLocation.label}
      />
      <EmergencyDialog open={safetyOpen} onOpenChange={setSafetyOpen} />
      <ReceiptDialog
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        request={activeRequest}
        invoice={invoice}
        payment={payment}
        helperName={helper?.name ?? null}
      />

      <CancelRequestDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        keepLabel="Keep request"
        title={cancellationPolicy(status).title}
        description={cancellationPolicy(status).description}
        onConfirm={() => {
          cancelRequest(activeRequest.id);
          resetDraft();
          toast.success("Assistance request cancelled", { description: "Tracking stopped." });
          navigate({ to: "/" });
        }}
      />
    </AppShell>
  );
}
