import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  CURRENT_HELPER_ID,
  CURRENT_USER as CUSTOMER,
  HELPER_RATING_HISTORY,
  HELPER_REVIEWS,
  DECLINE_REASONS,
  HELPER_NOTIFICATIONS,
  HELPER_TODAY_STATS,
  helperEarningFor,
  CURRENT_USER,
  DEFAULT_LOCATION,
  NEARBY_HELPERS,
  PAST_REQUESTS,
  estimateFor,
  getHelper,
  helpersForService,
} from "@/data/mock";
import {
  ADMIN_ACTIVITY,
  ADMIN_CUSTOMERS,
  ADMIN_NOTIFICATIONS,
  ADMIN_USER,
  DEFAULT_PLATFORM_SETTINGS,
  DEFAULT_PROVIDER_STATUS,
  DEFAULT_SERVICE_CATALOG,
  PLATFORM_LIVE_REQUESTS,
  PLATFORM_PAYMENTS,
  requestCode,
} from "@/data/admin-mock";
import { distanceKm, etaMinutesFor, isWithinServiceRadius } from "@/lib/geo";
import { rankHelpers, type HelperMatch } from "@/lib/matching";
import {
  canCancelRequest,
  canPaymentTransition,
  canTransition,
  nextStatus as machineNextStatus,
} from "@/lib/request-machine";
import { RESCUE_CONFIG } from "@/lib/config";
import { safeAmount, sanitizeText } from "@/lib/sanitize";
import { canAccessChat } from "@/lib/permissions";
import {
  DEFAULT_SERVICE_PRICES,
  buildInvoice,
  estimatePrice,
  helperEarningFromTotal,
  mockTransactionId,
} from "@/lib/pricing";
import type {
  ActivityKind,
  ActivityLogEntry,
  AdminCustomer,
  AdminNotification,
  PlatformSettings,
  ProviderStatus,
  ServiceCatalogItem,
  ChatMessage,
  DeclineReason,
  HelperReview,
  Invoice,
  LineItem,
  Payment,
  PaymentMethod,
  PaymentStatus,
  RatingRecord,
  HelperNotification,
  GeoLocation,
  Helper,
  RequestPriority,
  RequestStatus,
  ServiceRequest,
  ServiceType,
  VehicleDetails,
} from "@/types/rescue";

/** Which side of the marketplace the dev session is currently viewing. */
export type AppRole = "customer" | "helper" | "admin";

/** A request offered to a specific helper, with computed distance/ETA. */
export interface IncomingOffer {
  request: ServiceRequest;
  distanceKm: number;
  etaMinutes: number;
  /** What the helper would earn for this job (mock payout share). */
  earning: number;
}

interface RescueState {
  /** ---- session / role (dev-only switch, ready for real auth later) ---- */
  role: AppRole;
  setRole: (role: AppRole) => void;
  user: typeof CURRENT_USER;
  helper: Helper;
  helperOnline: boolean;
  setHelperOnline: (online: boolean) => void;
  /** Helper-selected maximum service radius (km), used when matching offers. */
  serviceRadiusKm: number;
  setServiceRadiusKm: (km: number) => void;
  /** Services the helper currently offers (editable in the profile screen). */
  helperServices: ServiceType[];
  toggleHelperService: (service: ServiceType) => void;
  /** Mock notification centre. */
  notifications: HelperNotification[];
  unreadNotifications: number;
  markNotificationsRead: () => void;

  /** ---- customer draft ---- */
  location: GeoLocation;
  setLocation: (location: GeoLocation) => void;
  selectedService: ServiceType | null;
  selectService: (service: ServiceType | null) => void;
  vehicle: VehicleDetails | null;
  setVehicle: (vehicle: VehicleDetails) => void;
  problem: string;
  setProblem: (problem: string) => void;
  problemType: string | null;
  setProblemType: (problemType: string | null) => void;
  priority: RequestPriority;
  setPriority: (priority: RequestPriority) => void;
  resetDraft: () => void;

  /** ---- shared request state (single source of truth for both sides) ---- */
  requests: ServiceRequest[];
  activeRequest: ServiceRequest | null;
  createRequest: (input: {
    serviceType: ServiceType;
    problemType?: string | null;
    problemDescription: string;
    priority?: RequestPriority;
    vehicleDetails: VehicleDetails | null;
  }) => ServiceRequest;
  matchHelper: (requestId: string) => Helper | null;
  /** Internally ranked candidates (service, availability, distance, rating, priority). */
  matchesFor: (requestId: string) => HelperMatch[];
  advanceStatus: (requestId: string, status: RequestStatus) => void;
  cancelRequest: (requestId: string) => void;
  rateRequest: (requestId: string, rating: number, feedback?: string) => void;

  /** ---- pricing / payments / ratings (transaction layer) ---- */
  /** Provider-configurable starting prices per service. */
  servicePrices: Record<ServiceType, number>;
  setServicePrice: (service: ServiceType, price: number) => void;
  invoices: Invoice[];
  invoiceFor: (requestId: string) => Invoice | null;
  payments: Payment[];
  paymentFor: (requestId: string) => Payment | null;
  /** Helper closes the job with the confirmed final amount. */
  completeJobWithInvoice: (
    requestId: string,
    extras: { additionalServices: LineItem[]; parts: LineItem[] },
  ) => Invoice;
  /** Simulated payment run (never touches a real payment provider). */
  payForRequest: (
    requestId: string,
    method: PaymentMethod,
    options?: { label?: string; simulateFailure?: boolean },
  ) => Promise<PaymentStatus>;
  /** Puts a failed payment back to PENDING so the customer can retry. */
  resetPayment: (requestId: string) => void;
  ratings: RatingRecord[];
  ratingFor: (requestId: string, fromUserId: string) => RatingRecord | null;
  submitRating: (input: {
    requestId: string;
    fromUserId: string;
    toUserId: string;
    rating: number;
    tags?: string[];
    comment?: string;
  }) => void;
  /** Live helper rating average (mock history + session ratings). */
  helperRating: number;
  helperReviews: HelperReview[];

  /** ---- mock customer↔helper chat ---- */
  messages: ChatMessage[];
  messagesFor: (requestId: string) => ChatMessage[];
  sendMessage: (requestId: string, text: string, from?: ChatMessage["from"]) => void;

  /** ---- helper side ---- */
  incomingOffers: IncomingOffer[];
  helperActiveJob: ServiceRequest | null;
  /** Returns false when another helper already won the request (double-accept). */
  acceptRequest: (requestId: string) => boolean;
  /** Why this helper cannot take work right now (null = available). */
  helperBlockedReason: string | null;
  declineRequest: (requestId: string, reason?: DeclineReason) => void;
  /** Helper abandons an accepted/travelling job — request goes back to SEARCHING. */
  helperCancelJob: (requestId: string) => void;
  /** Jobs this helper has finished in the session (for history + earnings). */
  helperCompletedJobs: ServiceRequest[];
  helperCancelledJobs: ServiceRequest[];
  /** Today's earnings = mock baseline + jobs completed in this session. */
  helperEarningsToday: number;
  /** Timeout expiry — same effect as decline, request stays SEARCHING. */
  expireOffer: (requestId: string) => void;

  /** ---- admin / marketplace management (same shared data, admin actions) ---- */
  adminUser: typeof ADMIN_USER;
  /** Requests belonging to the signed-in customer (admin sees all of them). */
  customerRequests: ServiceRequest[];
  /** Admin-managed service catalogue (drives what customers can request). */
  serviceCatalog: ServiceCatalogItem[];
  activeServices: ServiceCatalogItem[];
  isServiceActive: (service: ServiceType) => boolean;
  addService: (input: {
    name: string;
    description: string;
    startingPrice: number;
    icon: string;
    baseType: ServiceType;
    active: boolean;
  }) => ServiceCatalogItem;
  updateService: (id: string, patch: Partial<Omit<ServiceCatalogItem, "id">>) => void;
  /** Provider verification / suspension state. */
  providerStatuses: Record<string, ProviderStatus>;
  providerStatus: (helperId: string) => ProviderStatus;
  setProviderStatus: (helperId: string, status: ProviderStatus) => void;
  /** True when the current helper session is blocked from working. */
  helperSuspended: boolean;
  customers: AdminCustomer[];
  setCustomerStatus: (customerId: string, status: AdminCustomer["status"]) => void;
  /** Simulated refund of a completed payment (no real payment provider). */
  refundPayment: (requestId: string) => void;
  /** Reviews hidden by moderation — the record is kept, never deleted. */
  hiddenReviewIds: string[];
  toggleReviewHidden: (ratingId: string) => void;
  adminNotifications: AdminNotification[];
  unreadAdminNotifications: number;
  markAdminNotificationsRead: () => void;
  activityLog: ActivityLogEntry[];
  logActivity: (kind: ActivityKind, message: string, target?: string) => void;
  platformSettings: PlatformSettings;
  updatePlatformSettings: (patch: Partial<PlatformSettings>) => void;
  /** Restores every demo fixture to its original state (dev/demo only). */
  resetDemoData: () => void;
}

const RescueContext = createContext<RescueState | null>(null);

export { canCancelRequest };

export function nextStatus(status: RequestStatus): RequestStatus | null {
  return machineNextStatus(status);
}

/** Simple helper-facing relevance blend (never shown as a number in the UI). */
function offerRelevance(offer: IncomingOffer, radiusKm: number): number {
  const priorityBoost =
    offer.request.priority === "emergency" ? 30 : offer.request.priority === "urgent" ? 18 : 6;
  const proximity = 30 * Math.max(0, 1 - offer.distanceKm / Math.max(1, radiusKm));
  const earning = Math.min(25, offer.earning / 40);
  const ageMinutes = (Date.now() - new Date(offer.request.createdAt).getTime()) / 60_000;
  const age = Math.min(15, ageMinutes * 3);
  return priorityBoost + proximity + earning + age;
}

const HELPER_JOB_STATUSES: RequestStatus[] = ["MATCHED", "ACCEPTED", "ARRIVING", "ARRIVED", "IN_SERVICE"];

export function RescueProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<AppRole>("customer");
  const [helperId] = useState(CURRENT_HELPER_ID);
  const [helperOnline, setHelperOnlineState] = useState(true);
  const [serviceRadiusKm, setServiceRadiusKm] = useState<number>(RESCUE_CONFIG.serviceRadiusKm);
  const [notifications, setNotifications] = useState<HelperNotification[]>(HELPER_NOTIFICATIONS);
  const [dismissed, setDismissed] = useState<string[]>([]);

  const [location, setLocation] = useState<GeoLocation>(DEFAULT_LOCATION);
  const [selectedService, setSelectedService] = useState<ServiceType | null>(null);
  const [vehicle, setVehicle] = useState<VehicleDetails | null>(null);
  const [problem, setProblem] = useState("");
  const [problemType, setProblemType] = useState<string | null>(null);
  const [priority, setPriority] = useState<RequestPriority>("urgent");
  const [requests, setRequests] = useState<ServiceRequest[]>([
    ...PLATFORM_LIVE_REQUESTS,
    ...PAST_REQUESTS,
  ]);
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [servicePrices, setServicePrices] = useState<Record<ServiceType, number>>(
    DEFAULT_SERVICE_PRICES,
  );
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>(PLATFORM_PAYMENTS);
  const [serviceCatalog, setServiceCatalog] = useState<ServiceCatalogItem[]>(
    DEFAULT_SERVICE_CATALOG,
  );
  const [providerStatuses, setProviderStatuses] = useState<Record<string, ProviderStatus>>(
    DEFAULT_PROVIDER_STATUS,
  );
  const [customers, setCustomers] = useState<AdminCustomer[]>(ADMIN_CUSTOMERS);
  const [hiddenReviewIds, setHiddenReviewIds] = useState<string[]>([]);
  const [adminNotifications, setAdminNotifications] =
    useState<AdminNotification[]>(ADMIN_NOTIFICATIONS);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(ADMIN_ACTIVITY);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(
    DEFAULT_PLATFORM_SETTINGS,
  );
  const [ratings, setRatings] = useState<RatingRecord[]>([]);

  const baseHelper = getHelper(helperId) ?? NEARBY_HELPERS[0]!;
  const [helperServices, setHelperServices] = useState<ServiceType[]>(baseHelper.serviceTypes);
  /**
   * Rating is a running average over stored scores — a single new rating never
   * replaces the provider's reputation.
   */
  const sessionHelperRatings = useMemo(
    () => ratings.filter((r) => r.toUserId === baseHelper.id).map((r) => r.rating),
    [ratings, baseHelper.id],
  );
  const helperRating = useMemo(() => {
    const history = HELPER_RATING_HISTORY[baseHelper.id] ?? [baseHelper.rating];
    const all = [...history, ...sessionHelperRatings];
    const average = all.reduce((sum, value) => sum + value, 0) / all.length;
    return Math.round(average * 10) / 10;
  }, [baseHelper, sessionHelperRatings]);
  const helper = useMemo<Helper>(
    () => ({
      ...baseHelper,
      serviceTypes: helperServices,
      serviceRadiusKm,
      acceptanceRate: HELPER_TODAY_STATS.acceptanceRate,
      rating: helperRating,
      // Verification is owned by the admin, so the badge follows platform state.
      verified: (providerStatuses[baseHelper.id] ?? "PENDING") === "VERIFIED",
    }),
    [baseHelper, helperServices, serviceRadiusKm, helperRating, providerStatuses],
  );

  const toggleHelperService = useCallback((service: ServiceType) => {
    setHelperServices((prev) =>
      prev.includes(service)
        ? prev.length > 1
          ? prev.filter((s) => s !== service)
          : prev
        : [...prev, service],
    );
  }, []);

  const markNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const createRequest: RescueState["createRequest"] = useCallback(
    ({ serviceType, problemDescription, problemType: type = null, priority: p = "urgent", vehicleDetails }) => {
      const estimate = estimatePrice(serviceType, p, servicePrices);
      const request: ServiceRequest = {
        id: `req_${Math.floor(Math.random() * 9000 + 1000)}`,
        customerId: CURRENT_USER.id,
        helperId: null,
        serviceType,
        status: "SEARCHING",
        pickupLocation: location,
        destinationLocation: null,
        vehicleDetails,
        problemType: type,
        problemDescription: sanitizeText(problemDescription, 400),
        priority: p,
        estimatedPrice: estimate.total,
        estimatedResponseTime: estimateFor(serviceType, p, servicePrices).responseTime,
        etaMinutes: null,
        helperEarning: helperEarningFromTotal(estimate.total),
        finalAmount: null,
        distanceKm: null,
        rating: null,
        feedback: null,
        tripStartedAt: null,
        createdAt: new Date().toISOString(),
        acceptedAt: null,
        arrivedAt: null,
        serviceStartedAt: null,
        completedAt: null,
        declineReason: null,
      };
      setRequests((prev) => [request, ...prev]);
      setActiveRequestId(request.id);
      setDismissed((prev) => prev.filter((id) => id !== request.id));
      return request;
    },
    [location, servicePrices],
  );

  const assignHelper = useCallback(
    (requestId: string, assignedId: string, status: RequestStatus) => {
      const assigned = getHelper(assignedId);
      setRequests((prev) =>
        prev.map((req) => {
          if (req.id !== requestId || !assigned) return req;
          const km = distanceKm(req.pickupLocation, assigned.currentLocation);
          return {
            ...req,
            helperId: assigned.id,
            status,
            etaMinutes: etaMinutesFor(km),
            distanceKm: Math.round(km * 10) / 10,
            acceptedAt: status === "ACCEPTED" ? new Date().toISOString() : req.acceptedAt,
          };
        }),
      );
      return assigned;
    },
    [],
  );

  /** Only verified, non-suspended providers are matchable. */
  const eligibleHelpers = useMemo(
    () => NEARBY_HELPERS.filter((h) => (providerStatuses[h.id] ?? "PENDING") === "VERIFIED"),
    [providerStatuses],
  );

  const matchesFor: RescueState["matchesFor"] = useCallback(
    (requestId) => {
      const request = requests.find((r) => r.id === requestId);
      if (!request) return [];
      return rankHelpers(request, eligibleHelpers);
    },
    [requests, eligibleHelpers],
  );

  const matchHelper: RescueState["matchHelper"] = useCallback(
    (requestId) => {
      const request = requests.find((r) => r.id === requestId);
      if (!request) return null;
      // Highest scoring candidate wins; falls back to any helper offering the service.
      const candidate =
        rankHelpers(request, eligibleHelpers)[0]?.helper ??
        eligibleHelpers.filter((h) => h.serviceTypes.includes(request.serviceType))[0];
      if (!candidate) return null;
      assignHelper(requestId, candidate.id, "MATCHED");
      setTimeout(() => assignHelper(requestId, candidate.id, "ACCEPTED"), RESCUE_CONFIG.acceptConfirmationMs);
      return candidate;
    },
    [requests, assignHelper, eligibleHelpers],
  );

  /**
   * Optimistic-concurrency accept.
   *
   * The winner is decided inside a single state update: the request is only
   * claimed while it is still SEARCHING and unassigned, so two near-simultaneous
   * accepts can never both succeed. A real backend replaces this with a
   * conditional UPDATE ... WHERE status = 'SEARCHING' AND helper_id IS NULL.
   */
  const acceptRequest: RescueState["acceptRequest"] = useCallback(
    (requestId) => {
      const request = requests.find((r) => r.id === requestId);
      if (!request || request.status !== "SEARCHING" || request.helperId) return false;
      // Availability guards: offline / suspended / unverified / already busy.
      if (!helperOnline) return false;
      if ((providerStatuses[helperId] ?? "PENDING") !== "VERIFIED") return false;
      const busy = requests.some(
        (r) => r.helperId === helperId && HELPER_JOB_STATUSES.includes(r.status),
      );
      if (busy) return false;
      let won = false;
      setRequests((prev) =>
        prev.map((req) => {
          if (req.id !== requestId) return req;
          if (req.status !== "SEARCHING" || req.helperId) return req; // lost the race
          won = true;
          const assigned = getHelper(helperId);
          const km = assigned ? distanceKm(req.pickupLocation, assigned.currentLocation) : 0;
          return {
            ...req,
            helperId,
            status: "MATCHED",
            etaMinutes: etaMinutesFor(km),
            distanceKm: Math.round(km * 10) / 10,
          };
        }),
      );
      if (won) {
        setTimeout(
          () => assignHelper(requestId, helperId, "ACCEPTED"),
          RESCUE_CONFIG.acceptConfirmationMs,
        );
      }
      return won;
    },
    [assignHelper, helperId, requests, helperOnline, providerStatuses],
  );

  const declineRequest: RescueState["declineRequest"] = useCallback((requestId, reason) => {
    // Only removes the offer from *this* helper's queue — request stays SEARCHING.
    setDismissed((prev) => (prev.includes(requestId) ? prev : [...prev, requestId]));
    if (reason && DECLINE_REASONS.some((option) => option.value === reason)) {
      setRequests((prev) =>
        prev.map((req) => (req.id === requestId ? { ...req, declineReason: reason } : req)),
      );
    }
  }, []);

  /** Helper drops an in-flight job — the request returns to the matching pool. */
  const helperCancelJob: RescueState["helperCancelJob"] = useCallback((requestId) => {
    setRequests((prev) =>
      prev.map((req) =>
        req.id === requestId
          ? {
              ...req,
              helperId: null,
              status: "SEARCHING",
              etaMinutes: null,
              distanceKm: null,
              acceptedAt: null,
              tripStartedAt: null,
            }
          : req,
      ),
    );
    setDismissed((prev) => (prev.includes(requestId) ? prev : [...prev, requestId]));
  }, []);

  const advanceStatus: RescueState["advanceStatus"] = useCallback((requestId, status) => {
    setRequests((prev) =>
      prev.map((req) =>
        // Guarded by the shared state machine — backwards/invalid jumps are ignored.
        req.id === requestId && canTransition(req.status, status)
          ? {
              ...req,
              status,
              acceptedAt: status === "ACCEPTED" ? new Date().toISOString() : req.acceptedAt,
              tripStartedAt:
                status === "ARRIVING" ? new Date().toISOString() : req.tripStartedAt ?? null,
              arrivedAt: status === "ARRIVED" ? new Date().toISOString() : req.arrivedAt ?? null,
              serviceStartedAt:
                status === "IN_SERVICE" ? new Date().toISOString() : req.serviceStartedAt ?? null,
              completedAt: status === "COMPLETED" ? new Date().toISOString() : req.completedAt,
            }
          : req,
      ),
    );
  }, []);

  const cancelRequest: RescueState["cancelRequest"] = useCallback((requestId) => {
    setRequests((prev) =>
      prev.map((req) => (req.id === requestId ? { ...req, status: "CANCELLED" } : req)),
    );
    setActiveRequestId(null);
  }, []);

  const resetDraft = useCallback(() => {
    setSelectedService(null);
    setProblem("");
    setProblemType(null);
    setPriority("urgent");
  }, []);

  const rateRequest: RescueState["rateRequest"] = useCallback((requestId, rating, feedback) => {
    setRequests((prev) =>
      prev.map((req) =>
        req.id === requestId ? { ...req, rating, feedback: feedback ?? req.feedback ?? null } : req,
      ),
    );
  }, []);

  const setServicePrice = useCallback((service: ServiceType, price: number) => {
    setServicePrices((prev) => ({ ...prev, [service]: safeAmount(price) }));
  }, []);

  const invoiceFor: RescueState["invoiceFor"] = useCallback(
    (requestId) => invoices.find((invoice) => invoice.requestId === requestId) ?? null,
    [invoices],
  );

  const paymentFor: RescueState["paymentFor"] = useCallback(
    (requestId) => payments.find((payment) => payment.requestId === requestId) ?? null,
    [payments],
  );

  /**
   * Helper closes the job: an invoice is generated, the request becomes
   * COMPLETED and a PENDING payment is opened. Payment status stays separate.
   */
  const completeJobWithInvoice: RescueState["completeJobWithInvoice"] = useCallback(
    (requestId, extras) => {
      const request = requests.find((req) => req.id === requestId);
      const baseAmount = request?.estimatedPrice ?? estimatePrice("mechanic").total;
      const invoice = buildInvoice({
        requestId,
        baseAmount,
        additionalServices: extras.additionalServices,
        parts: extras.parts,
      });
      const earning = helperEarningFromTotal(invoice.total);

      setInvoices((prev) => [invoice, ...prev.filter((item) => item.requestId !== requestId)]);
      setRequests((prev) =>
        prev.map((req) =>
          req.id === requestId && canTransition(req.status, "COMPLETED")
            ? {
                ...req,
                status: "COMPLETED",
                finalAmount: invoice.total,
                helperEarning: earning,
                completedAt: new Date().toISOString(),
              }
            : req,
        ),
      );
      setPayments((prev) => [
        {
          id: `pay_${Math.floor(Math.random() * 900000 + 100000)}`,
          requestId,
          customerId: request?.customerId ?? CUSTOMER.id,
          helperId: request?.helperId ?? null,
          amount: invoice.total,
          paymentMethod: null,
          paymentLabel: null,
          paymentStatus: "PENDING",
          transactionId: null,
          createdAt: new Date().toISOString(),
          paidAt: null,
        },
        ...prev.filter((payment) => payment.requestId !== requestId),
      ]);
      return invoice;
    },
    [requests],
  );

  const updatePayment = useCallback((requestId: string, patch: Partial<Payment>) => {
    setPayments((prev) =>
      prev.map((payment) => (payment.requestId === requestId ? { ...payment, ...patch } : payment)),
    );
  }, []);

  /** Mock payment run — no real payment provider is contacted. */
  const payForRequest: RescueState["payForRequest"] = useCallback(
    async (requestId, method, options) => {
      updatePayment(requestId, {
        paymentMethod: method,
        paymentLabel: options?.label ?? null,
        paymentStatus: "PROCESSING",
        transactionId: null,
      });
      await new Promise((resolve) => setTimeout(resolve, 1600));

      if (options?.simulateFailure) {
        updatePayment(requestId, { paymentStatus: "FAILED" });
        return "FAILED";
      }

      const status: PaymentStatus = method === "cash" ? "PAID_CASH" : "PAID";
      updatePayment(requestId, {
        paymentStatus: status,
        transactionId: mockTransactionId(),
        paidAt: new Date().toISOString(),
      });
      return status;
    },
    [updatePayment],
  );

  const resetPayment: RescueState["resetPayment"] = useCallback(
    (requestId) => {
      updatePayment(requestId, { paymentStatus: "PENDING", transactionId: null });
    },
    [updatePayment],
  );

  const ratingFor: RescueState["ratingFor"] = useCallback(
    (requestId, fromUserId) =>
      ratings.find((r) => r.requestId === requestId && r.fromUserId === fromUserId) ?? null,
    [ratings],
  );

  const submitRating: RescueState["submitRating"] = useCallback((input) => {
    const record: RatingRecord = {
      id: `rate_${Math.floor(Math.random() * 900000 + 100000)}`,
      requestId: input.requestId,
      fromUserId: input.fromUserId,
      toUserId: input.toUserId,
      rating: input.rating,
      tags: input.tags ?? [],
      comment: input.comment ?? "",
      createdAt: new Date().toISOString(),
    };
    setRatings((prev) => [
      record,
      ...prev.filter(
        (r) => !(r.requestId === input.requestId && r.fromUserId === input.fromUserId),
      ),
    ]);
  }, []);

  const helperReviews = useMemo<HelperReview[]>(() => {
    const session = ratings
      .filter((r) => r.toUserId === baseHelper.id)
      .map((r) => ({
        id: r.id,
        helperId: baseHelper.id,
        author: `${CUSTOMER.name.split(" ")[0]} ${CUSTOMER.name.split(" ")[1]?.[0] ?? ""}.`.trim(),
        rating: r.rating,
        comment: r.comment || r.tags.join(" · ") || "Rated this service.",
        when: "Just now",
      }));
    return [...session, ...HELPER_REVIEWS.filter((review) => review.helperId === baseHelper.id)];
  }, [ratings, baseHelper.id]);

  const messagesFor: RescueState["messagesFor"] = useCallback(
    (requestId) => messages.filter((message) => message.requestId === requestId),
    [messages],
  );

  const sendMessage: RescueState["sendMessage"] = useCallback(
    (requestId, text, from = "customer") => {
      const trimmed = sanitizeText(text, 300);
      if (!trimmed) return;
      // Chat is only available while the request is live and belongs to this pair.
      const target = requests.find((r) => r.id === requestId);
      if (!target || !target.helperId) return;
      if (!canAccessChat(from, target, { customerId: CURRENT_USER.id, helperId: CURRENT_HELPER_ID })) return;

      const message: ChatMessage = {
        id: `msg_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        requestId,
        from,
        text: trimmed,
        at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, message]);
      if (from === "customer") {
        // Mock helper auto-reply so the demo conversation feels alive.
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            {
              id: `msg_${Date.now()}_r`,
              requestId,
              from: "helper",
              text: "Got it — I'm on my way and will update you shortly.",
              at: new Date().toISOString(),
            },
          ]);
        }, RESCUE_CONFIG.chatReplyMs);
      }
    },
    [requests],
  );

  /** Offers matched by service type + mock 5 km radius, minus declined/expired. */
  const incomingOffers = useMemo<IncomingOffer[]>(() => {
    // A suspended or unverified provider never receives work.
    if (!helperOnline || (providerStatuses[helper.id] ?? "PENDING") !== "VERIFIED") return [];
    return requests
      .filter(
        (req) =>
          req.status === "SEARCHING" &&
          helper.serviceTypes.includes(req.serviceType) &&
          !dismissed.includes(req.id),
      )
      .map((req) => {
        const km = distanceKm(req.pickupLocation, helper.currentLocation);
        return {
          request: req,
          distanceKm: km,
          etaMinutes: etaMinutesFor(km),
          earning: req.helperEarning ?? helperEarningFor(req.estimatedPrice),
        };
      })
      .filter((offer) => isWithinServiceRadius(offer.distanceKm, serviceRadiusKm))
      // Relevance = priority + proximity + earning + how long the customer waited.
      .sort((a, b) => offerRelevance(b, serviceRadiusKm) - offerRelevance(a, serviceRadiusKm));
  }, [requests, helper, helperOnline, dismissed, serviceRadiusKm, providerStatuses]);

  const helperCompletedJobs = useMemo(
    () => requests.filter((req) => req.helperId === helper.id && req.status === "COMPLETED"),
    [requests, helper.id],
  );
  const helperCancelledJobs = useMemo(
    () => requests.filter((req) => req.helperId === helper.id && req.status === "CANCELLED"),
    [requests, helper.id],
  );
  const helperEarningsToday = useMemo(
    () =>
      HELPER_TODAY_STATS.earnings +
      helperCompletedJobs
        .filter((job) => job.completedAt)
        .reduce((sum, job) => sum + (job.helperEarning ?? 0), 0),
    [helperCompletedJobs],
  );

  const helperActiveJob = useMemo(
    () =>
      requests.find((req) => req.helperId === helper.id && HELPER_JOB_STATUSES.includes(req.status)) ??
      null,
    [requests, helper.id],
  );

  /* ---------------- admin / marketplace management ---------------- */

  const logActivity: RescueState["logActivity"] = useCallback((kind, message, target) => {
    setActivityLog((prev) => [
      {
        id: `act_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        kind,
        message,
        at: new Date().toISOString(),
        actor: ADMIN_USER.name,
        ...(target ? { target } : {}),
      },
      ...prev,
    ]);
  }, []);

  const providerStatus: RescueState["providerStatus"] = useCallback(
    (id) => providerStatuses[id] ?? "PENDING",
    [providerStatuses],
  );

  const setProviderStatus: RescueState["setProviderStatus"] = useCallback(
    (id, status) => {
      setProviderStatuses((prev) => ({ ...prev, [id]: status }));
      const name = getHelper(id)?.name ?? id;
      const message =
        status === "VERIFIED"
          ? `${name} was verified`
          : status === "SUSPENDED"
            ? `Provider ${name} was suspended`
            : status === "REJECTED"
              ? `${name} verification was rejected`
              : `${name} moved back to pending verification`;
      logActivity(status === "SUSPENDED" ? "account" : "verification", message);
    },
    [logActivity],
  );

  const helperSuspended = providerStatus(helper.id) === "SUSPENDED";
  const helperVerification = providerStatus(helper.id);

  /** A suspended provider can never go online. */
  const setHelperOnline = useCallback(
    (online: boolean) => {
      if (online && providerStatus(helper.id) === "SUSPENDED") return;
      setHelperOnlineState(online);
    },
    [providerStatus, helper.id],
  );

  const helperBlockedReason = useMemo(() => {
    if (helperSuspended) return "Your provider account is suspended.";
    if (helperVerification !== "VERIFIED") return "Your account is pending verification.";
    if (!helperOnline) return "You're offline — go online to receive requests.";
    if (helperActiveJob) return "Finish your active job before accepting another.";
    return null;
  }, [helperSuspended, helperVerification, helperOnline, helperActiveJob]);

  /** Demo/developer reset — restores every fixture to its original state. */
  const resetDemoData = useCallback(() => {
    setRequests([...PLATFORM_LIVE_REQUESTS, ...PAST_REQUESTS]);
    setActiveRequestId(null);
    setMessages([]);
    setInvoices([]);
    setPayments(PLATFORM_PAYMENTS);
    setRatings([]);
    setServicePrices(DEFAULT_SERVICE_PRICES);
    setServiceCatalog(DEFAULT_SERVICE_CATALOG);
    setProviderStatuses(DEFAULT_PROVIDER_STATUS);
    setCustomers(ADMIN_CUSTOMERS);
    setHiddenReviewIds([]);
    setAdminNotifications(ADMIN_NOTIFICATIONS);
    setNotifications(HELPER_NOTIFICATIONS);
    setActivityLog(ADMIN_ACTIVITY);
    setPlatformSettings(DEFAULT_PLATFORM_SETTINGS);
    setDismissed([]);
    setSelectedService(null);
    setProblem("");
    setProblemType(null);
    setPriority("urgent");
    setVehicle(null);
    setHelperOnlineState(true);
    setServiceRadiusKm(RESCUE_CONFIG.serviceRadiusKm);
    setHelperServices(baseHelper.serviceTypes);
  }, [baseHelper.serviceTypes]);

  const isServiceActive: RescueState["isServiceActive"] = useCallback(
    (service) =>
      serviceCatalog.some((item) => item.baseType === service && item.active) ||
      !serviceCatalog.some((item) => item.baseType === service),
    [serviceCatalog],
  );

  const addService: RescueState["addService"] = useCallback(
    (input) => {
      const item: ServiceCatalogItem = {
        id: `svc_${Math.floor(Math.random() * 900000 + 100000)}`,
        baseType: input.baseType,
        name: input.name,
        description: input.description,
        startingPrice: Math.max(0, Math.round(input.startingPrice)),
        icon: input.icon || "🛠",
        active: input.active,
        custom: true,
      };
      setServiceCatalog((prev) => [...prev, item]);
      logActivity("service", `New service ${item.name} added`);
      return item;
    },
    [logActivity],
  );

  const updateService: RescueState["updateService"] = useCallback(
    (id, patch) => {
      setServiceCatalog((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      );
      const item = serviceCatalog.find((entry) => entry.id === id);
      if (item) {
        if (patch.active !== undefined && patch.active !== item.active) {
          logActivity("service", `${item.name} was ${patch.active ? "activated" : "deactivated"}`);
        } else {
          logActivity("service", `${item.name} was updated`);
        }
      }
      // Built-in services keep the shared price table in sync for pricing.
      if (patch.startingPrice !== undefined && item && !item.custom) {
        setServicePrices((prev) => ({
          ...prev,
          [item.baseType]: Math.max(0, Math.round(patch.startingPrice as number)),
        }));
      }
    },
    [logActivity, serviceCatalog],
  );

  const setCustomerStatus: RescueState["setCustomerStatus"] = useCallback(
    (customerId, status) => {
      setCustomers((prev) =>
        prev.map((customer) => (customer.id === customerId ? { ...customer, status } : customer)),
      );
      const name = customers.find((c) => c.id === customerId)?.name ?? customerId;
      logActivity("account", `Customer ${name} was ${status === "suspended" ? "suspended" : "reactivated"}`);
    },
    [customers, logActivity],
  );

  const refundPayment: RescueState["refundPayment"] = useCallback(
    (requestId) => {
      const payment = payments.find((item) => item.requestId === requestId);
      if (!payment || !canPaymentTransition(payment.paymentStatus, "REFUNDED")) return;
      setPayments((prev) =>
        prev.map((item) =>
          item.requestId === requestId ? { ...item, paymentStatus: "REFUNDED" } : item,
        ),
      );
      logActivity(
        "payment",
        `₹${(payment?.amount ?? 0).toLocaleString("en-IN")} refunded for ${requestCode(requestId)}`,
      );
    },
    [payments, logActivity],
  );

  const toggleReviewHidden: RescueState["toggleReviewHidden"] = useCallback(
    (ratingId) => {
      setHiddenReviewIds((prev) =>
        prev.includes(ratingId) ? prev.filter((id) => id !== ratingId) : [...prev, ratingId],
      );
      logActivity("review", `Review ${hiddenReviewIds.includes(ratingId) ? "restored" : "hidden"}`);
    },
    [hiddenReviewIds, logActivity],
  );

  const markAdminNotificationsRead = useCallback(() => {
    setAdminNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const updatePlatformSettings: RescueState["updatePlatformSettings"] = useCallback((patch) => {
    setPlatformSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const customerRequests = useMemo(
    () => requests.filter((req) => req.customerId === CURRENT_USER.id),
    [requests],
  );

  const activeServices = useMemo(
    () => serviceCatalog.filter((item) => item.active),
    [serviceCatalog],
  );

  const value = useMemo<RescueState>(
    () => ({
      role,
      setRole,
      user: CURRENT_USER,
      helper,
      helperOnline,
      setHelperOnline,
      serviceRadiusKm,
      setServiceRadiusKm,
      helperServices,
      toggleHelperService,
      notifications,
      unreadNotifications: notifications.filter((n) => !n.read).length,
      markNotificationsRead,
      location,
      setLocation,
      selectedService,
      selectService: setSelectedService,
      vehicle,
      setVehicle,
      problem,
      setProblem,
      problemType,
      setProblemType,
      priority,
      setPriority,
      resetDraft,
      requests,
      activeRequest: requests.find((r) => r.id === activeRequestId) ?? null,
      createRequest,
      matchHelper,
      matchesFor,
      advanceStatus,
      cancelRequest,
      rateRequest,
      servicePrices,
      setServicePrice,
      invoices,
      invoiceFor,
      payments,
      paymentFor,
      completeJobWithInvoice,
      payForRequest,
      resetPayment,
      ratings,
      ratingFor,
      submitRating,
      helperRating,
      helperReviews,
      messages,
      messagesFor,
      sendMessage,
      incomingOffers,
      helperActiveJob,
      acceptRequest,
      declineRequest,
      helperCancelJob,
      helperCompletedJobs,
      helperCancelledJobs,
      helperEarningsToday,
      expireOffer: declineRequest,
      adminUser: ADMIN_USER,
      customerRequests,
      serviceCatalog,
      activeServices,
      isServiceActive,
      addService,
      updateService,
      providerStatuses,
      providerStatus,
      setProviderStatus,
      helperSuspended,
      customers,
      setCustomerStatus,
      refundPayment,
      hiddenReviewIds,
      toggleReviewHidden,
      adminNotifications,
      unreadAdminNotifications: adminNotifications.filter((n) => !n.read).length,
      markAdminNotificationsRead,
      activityLog,
      logActivity,
      platformSettings,
      updatePlatformSettings,
      helperBlockedReason,
      resetDemoData,
    }),
    [
      role,
      helper,
      helperOnline,
      serviceRadiusKm,
      helperServices,
      toggleHelperService,
      notifications,
      markNotificationsRead,
      helperCompletedJobs,
      helperCancelledJobs,
      helperEarningsToday,
      location,
      selectedService,
      vehicle,
      problem,
      problemType,
      priority,
      resetDraft,
      requests,
      activeRequestId,
      createRequest,
      matchHelper,
      matchesFor,
      advanceStatus,
      cancelRequest,
      rateRequest,
      messages,
      messagesFor,
      sendMessage,
      incomingOffers,
      helperActiveJob,
      acceptRequest,
      declineRequest,
      helperCancelJob,
      servicePrices,
      setServicePrice,
      invoices,
      invoiceFor,
      payments,
      paymentFor,
      completeJobWithInvoice,
      payForRequest,
      resetPayment,
      ratings,
      ratingFor,
      submitRating,
      helperRating,
      helperReviews,
      customerRequests,
      serviceCatalog,
      activeServices,
      isServiceActive,
      addService,
      updateService,
      providerStatuses,
      providerStatus,
      setProviderStatus,
      helperSuspended,
      customers,
      setCustomerStatus,
      refundPayment,
      hiddenReviewIds,
      toggleReviewHidden,
      adminNotifications,
      markAdminNotificationsRead,
      activityLog,
      logActivity,
      platformSettings,
      updatePlatformSettings,
      helperBlockedReason,
      resetDemoData,
      setHelperOnline,
    ],
  );

  return <RescueContext.Provider value={value}>{children}</RescueContext.Provider>;
}

export function useRescue(): RescueState {
  const ctx = useContext(RescueContext);
  if (!ctx) throw new Error("useRescue must be used inside <RescueProvider>");
  return ctx;
}
