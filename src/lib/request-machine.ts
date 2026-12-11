import type { PaymentStatus, RequestStatus } from "@/types/rescue";

/**
 * Single source of truth for the RescueRoad request lifecycle.
 * Every screen (customer + helper) reads transitions and copy from here so
 * status strings are never scattered across the UI.
 *
 * SEARCHING → MATCHED → ACCEPTED → ARRIVING → ARRIVED → IN_SERVICE → COMPLETED
 * (CANCELLED is reachable until the helper has arrived.)
 */
export const CUSTOMER_STATUS_FLOW: RequestStatus[] = [
  "SEARCHING",
  "MATCHED",
  "ACCEPTED",
  "ARRIVING",
  "ARRIVED",
  "IN_SERVICE",
  "COMPLETED",
];

const TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  SEARCHING: ["MATCHED", "CANCELLED"],
  MATCHED: ["ACCEPTED", "SEARCHING", "CANCELLED"],
  ACCEPTED: ["ARRIVING", "CANCELLED"],
  ARRIVING: ["ARRIVED", "CANCELLED"],
  ARRIVED: ["IN_SERVICE"],
  IN_SERVICE: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function nextStatus(status: RequestStatus): RequestStatus | null {
  const index = CUSTOMER_STATUS_FLOW.indexOf(status);
  if (index < 0) return null;
  return CUSTOMER_STATUS_FLOW[index + 1] ?? null;
}

export function canTransition(from: RequestStatus, to: RequestStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

/** Cancellation stays possible right up until the helper arrives. */
export function canCancelRequest(status: RequestStatus): boolean {
  return ["SEARCHING", "MATCHED", "ACCEPTED", "ARRIVING"].includes(status);
}

export function isActiveStatus(status: RequestStatus): boolean {
  return status !== "COMPLETED" && status !== "CANCELLED";
}

/** True while the helper marker should be moving toward the customer. */
export function isTravelling(status: RequestStatus): boolean {
  return status === "ARRIVING";
}

export function statusIndex(status: RequestStatus): number {
  return CUSTOMER_STATUS_FLOW.indexOf(status);
}

/** Customer-facing copy for each shared status. */
export const CUSTOMER_STATUS_COPY: Record<
  RequestStatus,
  { headline: (helperName?: string) => string; detail: (helperName?: string) => string; emoji: string }
> = {
  SEARCHING: {
    headline: () => "Finding the best nearby helper…",
    detail: () => "Checking available roadside experts near you.",
    emoji: "🔎",
  },
  MATCHED: {
    headline: (name) => `${name ?? "A helper"} is reviewing your request`,
    detail: () => "Waiting for the provider to confirm.",
    emoji: "⏳",
  },
  ACCEPTED: {
    headline: (name) => `Help is on the way — ${name ?? "your helper"} accepted`,
    detail: (name) => `${name ?? "Your helper"} will start the trip shortly.`,
    emoji: "✓",
  },
  ARRIVING: {
    headline: (name) => `${name ?? "Your helper"} is on the way`,
    detail: () => "Track the live ETA while your helper drives to you.",
    emoji: "🟢",
  },
  ARRIVED: {
    headline: (name) => `${name ?? "Your helper"} has arrived`,
    detail: () => "Look out for your helper at your location.",
    emoji: "📍",
  },
  IN_SERVICE: {
    headline: () => "Service has started",
    detail: (name) => `${name ?? "Your helper"} is working on your vehicle.`,
    emoji: "🔧",
  },
  COMPLETED: {
    headline: () => "Assistance completed",
    detail: () => "Your roadside assistance request has been completed.",
    emoji: "✓",
  },
  CANCELLED: {
    headline: () => "Request cancelled",
    detail: () => "No helper was dispatched for this request.",
    emoji: "✕",
  },
};

/** Helper-side action steps — only the next relevant action is ever shown. */
export const HELPER_JOB_STEPS: {
  status: RequestStatus;
  label: string;
  action: string;
  toast: string;
}[] = [
  { status: "ACCEPTED", label: "Accepted", action: "Accepted", toast: "" },
  {
    status: "ARRIVING",
    label: "On the way",
    action: "Start Trip",
    toast: "The customer can now see you're on the way.",
  },
  {
    status: "ARRIVED",
    label: "Arrived",
    action: "I've Arrived",
    toast: "The customer knows you've arrived.",
  },
  {
    status: "IN_SERVICE",
    label: "Service started",
    action: "Start Service",
    toast: "Service marked as started.",
  },
  {
    status: "COMPLETED",
    label: "Service completed",
    action: "Complete Service",
    toast: "Job completed. Nice work!",
  },
];

/** Timeline rendered on the customer tracking screen. */
export const TIMELINE_STEPS: { status: RequestStatus; label: string }[] = [
  { status: "SEARCHING", label: "Request submitted" },
  { status: "ACCEPTED", label: "Helper found" },
  { status: "ARRIVING", label: "On the way" },
  { status: "ARRIVED", label: "Arrived" },
  { status: "IN_SERVICE", label: "Service started" },
  { status: "COMPLETED", label: "Completed" },
];

/* ------------------------------------------------------------------ */
/* Cancellation policy + payment state machine                        */
/* ------------------------------------------------------------------ */

export type CancellationPolicy =
  | { kind: "free"; title: string; description: string }
  | { kind: "confirm"; title: string; description: string }
  | { kind: "blocked"; title: string; description: string };

/**
 * How a customer may cancel at each stage. Screens render from this so the
 * copy and the rules can never drift apart.
 */
export function cancellationPolicy(status: RequestStatus): CancellationPolicy {
  switch (status) {
    case "SEARCHING":
    case "MATCHED":
      return {
        kind: "free",
        title: "Cancel assistance request?",
        description:
          "We're still contacting nearby helpers. If you cancel now, your request will be closed.",
      };
    case "ACCEPTED":
    case "ARRIVING":
      return {
        kind: "confirm",
        title: "Your helper is already on the way",
        description: "Are you sure you want to cancel? Your helper has already started the trip.",
      };
    case "ARRIVED":
    case "IN_SERVICE":
      return {
        kind: "blocked",
        title: "Service is already in progress",
        description:
          "Your helper is with your vehicle. Please speak to them directly if something is wrong.",
      };
    default:
      return {
        kind: "blocked",
        title: "This request is closed",
        description: "Completed and cancelled requests can no longer be changed.",
      };
  }
}

const PAYMENT_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  PENDING: ["PROCESSING", "PAID_CASH", "FAILED"],
  PROCESSING: ["PAID", "FAILED"],
  PAID: ["REFUNDED"],
  PAID_CASH: ["REFUNDED"],
  FAILED: ["PENDING", "PROCESSING", "PAID_CASH"],
  REFUNDED: [],
};

/**
 * Payment lifecycle is deliberately separate from the request lifecycle.
 * PAID can only ever move to REFUNDED — never silently back to PENDING.
 */
export function canPaymentTransition(from: PaymentStatus, to: PaymentStatus): boolean {
  return PAYMENT_TRANSITIONS[from].includes(to);
}
