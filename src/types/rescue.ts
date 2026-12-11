/**
 * Core domain types for RescueRoad.
 * These mirror the intended database schema so mock data can later be
 * swapped for real API/database responses without touching the UI.
 */

export type UserRole = "customer" | "helper" | "admin";

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  profileImage?: string;
  createdAt: string;
}

export type ServiceType = "tow" | "mechanic" | "tyre" | "battery" | "fuel";

export interface ServiceDefinition {
  type: ServiceType;
  name: string;
  tagline: string;
  /** Demo-only response time copy, e.g. "~10 min" */
  eta: string;
  icon: string;
}

export interface GeoLocation {
  label: string;
  lat: number;
  lng: number;
}

export type AvailabilityStatus = "available" | "busy" | "offline";

export interface Helper {
  id: string;
  userId: string;
  name: string;
  phone: string;
  serviceTypes: ServiceType[];
  /** Vehicle / equipment description, e.g. "Flatbed tow truck - MH12 AB 1234" */
  serviceDetails: string;
  rating: number;
  totalJobs: number;
  availabilityStatus: AvailabilityStatus;
  currentLocation: GeoLocation;
  distanceKm: number;
  etaMinutes: number;
  verified: boolean;
  /** Optional profile metadata shown on the helper profile screen. */
  experienceYears?: number;
  serviceArea?: string;
  /** Share of accepted offers, shown on the helper dashboard (0-100). */
  acceptanceRate?: number;
  /** Maximum distance the helper accepts jobs within (km). */
  serviceRadiusKm?: number;
  /** Lifetime mock earnings total. */
  earnings?: number;
}

/** Why a helper declined an offer (mock analytics only). */
export type DeclineReason = "too_far" | "busy" | "wrong_service" | "low_availability" | "other";

/** Mock in-app notification for the helper notification centre. */
export interface HelperNotification {
  id: string;
  title: string;
  body: string;
  when: string;
  read: boolean;
  kind: "request" | "earning" | "rating" | "account";
}

export type RequestStatus =
  | "SEARCHING"
  | "MATCHED"
  | "ACCEPTED"
  | "ARRIVING"
  | "ARRIVED"
  | "IN_SERVICE"
  | "COMPLETED"
  | "CANCELLED";

export type VehicleType = "car" | "bike" | "suv" | "van" | "truck" | "other";

export interface VehicleDetails {
  /** Car / Bike / SUV / Van / Truck / Other */
  vehicleType?: VehicleType;
  make: string;
  model: string;
  plate: string;
  fuelType?: "petrol" | "diesel" | "ev" | "cng";
}

export type RequestPriority = "normal" | "urgent" | "emergency";

export interface ServiceRequest {
  id: string;
  customerId: string;
  helperId: string | null;
  serviceType: ServiceType;
  status: RequestStatus;
  pickupLocation: GeoLocation;
  destinationLocation: GeoLocation | null;
  vehicleDetails: VehicleDetails | null;
  /** Quick-select problem label, e.g. "Vehicle won't start" */
  problemType: string | null;
  problemDescription: string;
  priority: RequestPriority;
  estimatedPrice: number | null;
  /** Human-readable window, e.g. "8-15 min" */
  estimatedResponseTime: string | null;
  etaMinutes: number | null;
  rating: number | null;
  /** Optional customer feedback captured on the completion screen. */
  feedback?: string | null;
  /** Set when the helper presses "Start Trip"; drives movement simulation. */
  tripStartedAt?: string | null;
  /** Helper payout for this job (mock share of the customer price). */
  helperEarning?: number | null;
  /** Confirmed customer amount after the helper closes the job. */
  finalAmount?: number | null;
  /** Distance between helper and customer when the job was accepted. */
  distanceKm?: number | null;
  createdAt: string;
  acceptedAt: string | null;
  arrivedAt?: string | null;
  serviceStartedAt?: string | null;
  completedAt: string | null;
  /** Set when a helper declines the offer (request stays open for others). */
  declineReason?: DeclineReason | null;
}

/** Mock customer↔helper chat message (local state only). */
export interface ChatMessage {
  id: string;
  requestId: string;
  from: "customer" | "helper";
  text: string;
  at: string;
}

/* ============ transaction layer (kept separate from the request) ============ */

/** A single billable line on an invoice. */
export interface LineItem {
  label: string;
  amount: number;
}

/** Payment lifecycle — deliberately independent of RequestStatus. */
export type PaymentStatus =
  | "PENDING"
  | "PROCESSING"
  | "PAID"
  | "PAID_CASH"
  | "FAILED"
  | "REFUNDED";

export type PaymentMethod = "upi" | "card" | "cash";

export interface Payment {
  id: string;
  requestId: string;
  customerId: string;
  helperId: string | null;
  amount: number;
  paymentMethod: PaymentMethod | null;
  /** Human label, e.g. "Google Pay" or "Demo card •••• 4242". */
  paymentLabel?: string | null;
  paymentStatus: PaymentStatus;
  transactionId: string | null;
  createdAt: string;
  paidAt?: string | null;
}

export interface Invoice {
  id: string;
  requestId: string;
  baseAmount: number;
  additionalServices: LineItem[];
  parts: LineItem[];
  /** Platform commission (never shown to the helper as a breakdown). */
  platformFee: number;
  total: number;
  createdAt: string;
}

/** A rating either party leaves for the other. */
export interface RatingRecord {
  id: string;
  requestId: string;
  fromUserId: string;
  toUserId: string;
  rating: number;
  tags: string[];
  comment: string;
  createdAt: string;
}

/** Public review shown on a helper profile. */
export interface HelperReview {
  id: string;
  helperId: string;
  author: string;
  rating: number;
  comment: string;
  when: string;
}

/* ============ admin / marketplace management layer ============ */

/**
 * Admin-managed service catalogue entry. New services can be added at runtime,
 * so the catalogue — not the `ServiceType` union — is the source of truth for
 * what customers can request. `baseType` maps a catalogue entry onto the
 * existing matching/pricing plumbing.
 */
export interface ServiceCatalogItem {
  id: string;
  baseType: ServiceType;
  name: string;
  description: string;
  startingPrice: number;
  /** Emoji or short glyph shown in the admin list. */
  icon: string;
  active: boolean;
  /** Custom services are admin-created (not part of the shipped defaults). */
  custom?: boolean;
}

/** Provider verification / account lifecycle managed by the admin. */
export type ProviderStatus = "PENDING" | "VERIFIED" | "REJECTED" | "SUSPENDED";

export type CustomerAccountStatus = "active" | "suspended";

/** Admin-visible customer record (mirrors a future `customers` table). */
export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  joinedAt: string;
  status: CustomerAccountStatus;
  requests: number;
  completed: number;
  cancelled: number;
  totalSpent: number;
  rating: number;
}

export type ActivityKind =
  | "verification"
  | "request"
  | "payment"
  | "service"
  | "account"
  | "review";

export interface ActivityLogEntry {
  id: string;
  kind: ActivityKind;
  message: string;
  at: string;
  /** Who performed the action (audit trail). */
  actor?: string;
  /** What the action was performed on (provider, customer, request, payment). */
  target?: string;
}

export interface AdminNotification {
  id: string;
  kind: "request" | "verification" | "payment" | "review";
  title: string;
  body: string;
  when: string;
  read: boolean;
}

/** Platform-wide demo settings the admin can tune from the UI. */
export interface PlatformSettings {
  platformName: string;
  defaultServiceRadiusKm: number;
  maxSearchRadiusKm: number;
  currency: string;
  matchingPriority: "distance" | "availability" | "rating";
}
