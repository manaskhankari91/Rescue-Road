import { useNavigate } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Car,
  Check,
  ChevronDown,
  MapPin,
  Timer,
  User as UserIcon,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { DeclineReasonDialog } from "@/components/helper/DeclineReasonDialog";
import { Button } from "@/components/ui/button";
import { PRIORITIES, getCustomer, getService } from "@/data/mock";
import { playRequestAlert } from "@/lib/alert-sound";
import { RESCUE_CONFIG } from "@/lib/config";
import { useRescue, type IncomingOffer } from "@/lib/rescue-store";
import { cn } from "@/lib/utils";
import type { DeclineReason } from "@/types/rescue";

/**
 * A single incoming assistance request with a visible countdown, estimated
 * earning and expandable job details. Timeout comes from RESCUE_CONFIG.
 */
export function IncomingRequestCard({
  offer,
  className,
}: {
  offer: IncomingOffer;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const { acceptRequest, declineRequest, expireOffer } = useRescue();
  const total = RESCUE_CONFIG.incomingRequestTimeoutSeconds;
  const [secondsLeft, setSecondsLeft] = useState<number>(total);
  const [accepted, setAccepted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [declineOpen, setDeclineOpen] = useState(false);

  const { request, distanceKm, etaMinutes, earning } = offer;
  const service = getService(request.serviceType);
  const customer = getCustomer(request.customerId);
  const priority = useMemo(
    () => PRIORITIES.find((p) => p.value === request.priority) ?? PRIORITIES[1]!,
    [request.priority],
  );

  useEffect(() => {
    setSecondsLeft(total);
    setExpanded(false);
    // Single, non-repeating alert per new request; silently ignored if blocked.
    playRequestAlert();
  }, [request.id, total]);

  useEffect(() => {
    if (accepted) return;
    if (secondsLeft <= 0) {
      expireOffer(request.id);
      toast("Request expired", { description: "It's been offered to other nearby helpers." });
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, accepted, expireOffer, request.id]);

  const progress = Math.max(0, secondsLeft / total);
  const urgentTimer = secondsLeft <= 5;

  function handleAccept() {
    // Only one helper can win a request — the store decides atomically.
    const won = acceptRequest(request.id);
    if (!won) {
      toast.error("Request no longer available", {
        description: "Another provider accepted it first.",
      });
      declineRequest(request.id);
      return;
    }
    setAccepted(true);
    setTimeout(() => navigate({ to: "/helper/job" }), RESCUE_CONFIG.acceptConfirmationMs + 900);
  }

  function handleDecline() {
    declineRequest(request.id);
    toast("Request declined", { description: "Still open for other nearby helpers." });
    setDeclineOpen(true);
  }

  function submitReason(reason: DeclineReason) {
    declineRequest(request.id, reason);
    setDeclineOpen(false);
    toast("Thanks for the feedback");
  }

  if (accepted) {
    return (
      <motion.div
        initial={reduce ? false : { scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={cn(
          "rounded-3xl border border-success/40 bg-card p-8 text-center shadow-lift",
          className,
        )}
      >
        <motion.span
          initial={reduce ? false : { scale: 0.5 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
          className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/20"
        >
          <Check className="size-8 text-success" aria-hidden="true" />
        </motion.span>
        <p className="mt-4 font-display text-xl font-bold">Job Accepted</p>
        <p className="mt-1 text-sm text-muted-foreground">Navigate to the customer.</p>
      </motion.div>
    );
  }

  return (
    <>
      <motion.article
        initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 24 }}
        className={cn(
          "overflow-hidden rounded-3xl border-2 border-accent/50 bg-card shadow-lift",
          className,
        )}
        aria-live="polite"
      >
        <div className="gradient-hero relative px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-surface-foreground">
              <span className="relative flex size-2.5">
                {reduce ? null : (
                  <span className="pulse-ring absolute inline-flex size-2.5 rounded-full bg-accent" />
                )}
                <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
              </span>
              New request
            </span>
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold tabular-nums",
                urgentTimer
                  ? "border-destructive/60 bg-destructive/20 text-surface-foreground"
                  : "border-surface-foreground/25 bg-surface-foreground/10 text-surface-foreground",
              )}
            >
              <Timer className="size-3.5" aria-hidden="true" />
              {secondsLeft}s
            </span>
          </div>
          <h3 className="mt-3 font-display text-xl font-bold text-surface-foreground">
            {service.name} needed
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-surface-foreground/75">
            <MapPin className="size-3.5 text-accent" aria-hidden="true" />
            {distanceKm} km away · {request.pickupLocation.label}
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-foreground/15">
            <motion.div
              className={cn("h-full rounded-full", urgentTimer ? "bg-destructive" : "gradient-accent")}
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: reduce ? 0 : 0.9, ease: "linear" }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 px-5 py-4 text-sm">
          <Detail label="Vehicle" value={vehicleLabel(offer)} icon={Car} />
          <Detail label="Problem" value={request.problemType ?? "Not specified"} />
          <Detail
            label="Priority"
            value={priority.label}
            {...(request.priority === "emergency" ? { icon: AlertTriangle } : {})}
          />
          <Detail label="Estimated trip" value={`${etaMinutes} min`} />
        </div>

        <div className="mx-5 flex items-center justify-between rounded-2xl bg-success/12 px-4 py-3">
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <Wallet className="size-4 text-success" aria-hidden="true" />
            Estimated earning
          </span>
          <span className="font-display text-lg font-bold">₹{earning}+</span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="focus-ring mx-5 mt-3 flex w-[calc(100%-2.5rem)] items-center justify-between rounded-2xl bg-secondary px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground"
        >
          {expanded ? "Hide request details" : "View request details"}
          <ChevronDown
            className={cn("size-4 transition-transform", expanded && "rotate-180")}
            aria-hidden="true"
          />
        </button>

        {expanded ? (
          <motion.dl
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mx-5 mt-3 grid gap-3 overflow-hidden rounded-2xl border border-border p-4 text-sm sm:grid-cols-2"
          >
            <Detail label="Customer" value={customer.name.split(" ")[0] ?? customer.name} icon={UserIcon} />
            <Detail label="Service" value={service.name} />
            <Detail label="Location" value={request.pickupLocation.label} icon={MapPin} />
            <Detail label="Distance" value={`${distanceKm} km`} />
            <Detail label="Registration" value={request.vehicleDetails?.plate || "Not provided"} />
            <Detail label="Customer pays" value={`₹${request.estimatedPrice ?? 299}+`} />
            {request.problemDescription ? (
              <p className="rounded-2xl bg-secondary p-3 text-sm text-muted-foreground sm:col-span-2">
                “{request.problemDescription}”
              </p>
            ) : null}
          </motion.dl>
        ) : null}

        <div className="flex flex-col gap-2 p-5 sm:flex-row-reverse">
          <Button
            onClick={handleAccept}
            className="gradient-accent h-16 flex-1 rounded-2xl text-base font-bold text-accent-foreground shadow-glow active:scale-[0.99]"
          >
            <Check className="size-5" aria-hidden="true" />
            Accept Request
          </Button>
          <Button
            variant="ghost"
            onClick={handleDecline}
            className="h-12 rounded-2xl border border-border font-semibold text-muted-foreground sm:h-16 sm:w-32"
          >
            <X className="size-4" aria-hidden="true" />
            Decline
          </Button>
        </div>
      </motion.article>

      <DeclineReasonDialog open={declineOpen} onOpenChange={setDeclineOpen} onSubmit={submitReason} />
    </>
  );
}

function vehicleLabel(offer: IncomingOffer) {
  const v = offer.request.vehicleDetails;
  if (!v) return "Not provided";
  const parts = [v.make, v.model].filter(Boolean).join(" ").trim();
  return parts || "Not provided";
}

function Detail({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: typeof Car;
}) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-card-foreground">
        {Icon ? <Icon className="size-3.5 text-muted-foreground" aria-hidden="true" /> : null}
        {value}
      </p>
    </div>
  );
}
