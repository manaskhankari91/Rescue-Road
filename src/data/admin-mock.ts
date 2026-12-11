import { SERVICES } from "@/data/mock";
import { DEFAULT_SERVICE_PRICES } from "@/lib/pricing";
import type {
  ActivityLogEntry,
  AdminCustomer,
  AdminNotification,
  Payment,
  PlatformSettings,
  ProviderStatus,
  ServiceCatalogItem,
  ServiceRequest,
  ServiceType,
  User,
} from "@/types/rescue";

/**
 * Admin-side demo data. Everything here is mock/local: the admin screens read
 * the *shared* application state for anything a customer or helper produces,
 * and only fall back to these baselines for historical platform figures.
 */

export const ADMIN_USER: User = {
  id: "user_admin",
  name: "RescueRoad Admin",
  phone: "+91 90000 00000",
  email: "admin@rescueroad.app",
  role: "admin",
  createdAt: "2025-11-02T06:00:00.000Z",
};

export const ADMIN_ROLE_TITLE = "Platform Administrator";

/** Shipped service catalogue — the admin can edit these and add more. */
export const DEFAULT_SERVICE_CATALOG: ServiceCatalogItem[] = SERVICES.map((service) => ({
  id: service.type,
  baseType: service.type,
  name: service.name,
  description: service.tagline,
  startingPrice: DEFAULT_SERVICE_PRICES[service.type],
  icon: service.icon,
  active: true,
}));

/** Provider verification states used to seed the admin providers screen. */
export const DEFAULT_PROVIDER_STATUS: Record<string, ProviderStatus> = {
  helper_1: "VERIFIED",
  helper_2: "VERIFIED",
  helper_3: "VERIFIED",
  helper_4: "VERIFIED",
  helper_5: "PENDING",
  helper_6: "VERIFIED",
  helper_7: "SUSPENDED",
};

/** Mock document checklist shown in the verification panel (no real KYC). */
export const PROVIDER_DOCUMENTS = [
  { label: "Identity Document", status: "Uploaded" },
  { label: "Driving License", status: "Uploaded" },
  { label: "Service/Business Document", status: "Uploaded" },
];

/** Platform-level performance metrics per provider (demo analytics). */
export const PROVIDER_METRICS: Record<
  string,
  { acceptanceRate: number; cancellationRate: number; responseMinutes: number }
> = {
  helper_1: { acceptanceRate: 92, cancellationRate: 3, responseMinutes: 8 },
  helper_2: { acceptanceRate: 88, cancellationRate: 4, responseMinutes: 11 },
  helper_3: { acceptanceRate: 84, cancellationRate: 6, responseMinutes: 12 },
  helper_4: { acceptanceRate: 90, cancellationRate: 2, responseMinutes: 9 },
  helper_5: { acceptanceRate: 76, cancellationRate: 9, responseMinutes: 14 },
  helper_6: { acceptanceRate: 81, cancellationRate: 5, responseMinutes: 12 },
  helper_7: { acceptanceRate: 61, cancellationRate: 18, responseMinutes: 21 },
};

export const ADMIN_CUSTOMERS: AdminCustomer[] = [
  {
    id: "user_1",
    name: "Siddhant Kamble",
    email: "siddhant@example.com",
    phone: "+91 98220 11223",
    joinedAt: "2026-02-14T09:12:00.000Z",
    status: "active",
    requests: 8,
    completed: 6,
    cancelled: 2,
    totalSpent: 6_240,
    rating: 4.8,
  },
  {
    id: "user_2",
    name: "Amit Patil",
    email: "amit@example.com",
    phone: "+91 98765 41122",
    joinedAt: "2025-12-04T11:30:00.000Z",
    status: "active",
    requests: 12,
    completed: 11,
    cancelled: 1,
    totalSpent: 4_850,
    rating: 4.9,
  },
  {
    id: "user_3",
    name: "Neha Sharma",
    email: "neha@example.com",
    phone: "+91 98330 55221",
    joinedAt: "2026-01-19T07:45:00.000Z",
    status: "active",
    requests: 5,
    completed: 5,
    cancelled: 0,
    totalSpent: 2_130,
    rating: 4.7,
  },
  {
    id: "user_4",
    name: "Rahul Pawar",
    email: "rahul@example.com",
    phone: "+91 99870 22114",
    joinedAt: "2026-03-08T15:05:00.000Z",
    status: "active",
    requests: 3,
    completed: 2,
    cancelled: 1,
    totalSpent: 1_760,
    rating: 4.5,
  },
  {
    id: "user_5",
    name: "Priya Deshmukh",
    email: "priya@example.com",
    phone: "+91 97640 88110",
    joinedAt: "2026-05-22T10:20:00.000Z",
    status: "suspended",
    requests: 2,
    completed: 0,
    cancelled: 2,
    totalSpent: 0,
    rating: 3.9,
  },
];

/** Baseline platform counters that a real backend would aggregate. */
export const PLATFORM_BASELINE = {
  activeRequests: 21,
  completedToday: 67,
  onlineHelpers: 42,
  customers: 1_284,
  revenueToday: 28_450,
  avgResponseMinutes: 9,
  pendingPayments: 2_340,
  successfulTransactions: 84,
  failedTransactions: 3,
  completionRate: 92,
  cancellationRate: 8,
};

/** Live demo requests belonging to other customers (drives the live monitor). */
export const PLATFORM_LIVE_REQUESTS: ServiceRequest[] = [
  {
    id: "req_10482",
    customerId: "user_2",
    // Deliberately not the demo helper — the signed-in provider starts free so
    // the end-to-end demo can accept a fresh request.
    helperId: "helper_6",
    serviceType: "mechanic",
    status: "ARRIVING",
    pickupLocation: { label: "Pimpri, Pune", lat: 18.6298, lng: 73.7997 },
    destinationLocation: null,
    vehicleDetails: { make: "Hyundai", model: "Creta", plate: "MH12 RT 8890", fuelType: "petrol" },
    problemType: "Vehicle won't start",
    problemDescription: "Engine cranks but does not start.",
    priority: "urgent",
    estimatedPrice: 369,
    estimatedResponseTime: "8-15 min",
    etaMinutes: 7,
    finalAmount: 449,
    helperEarning: 337,
    distanceKm: 2.1,
    rating: null,
    createdAt: new Date(Date.now() - 12 * 60_000).toISOString(),
    acceptedAt: new Date(Date.now() - 9 * 60_000).toISOString(),
    completedAt: null,
  },
  {
    id: "req_10483",
    customerId: "user_3",
    helperId: null,
    serviceType: "battery",
    status: "SEARCHING",
    pickupLocation: { label: "Wakad, Pune", lat: 18.5983, lng: 73.7626 },
    destinationLocation: null,
    vehicleDetails: { make: "Maruti", model: "Baleno", plate: "MH14 KP 4412" },
    problemType: "Dead battery",
    problemDescription: "Battery drained overnight.",
    priority: "urgent",
    estimatedPrice: 199,
    estimatedResponseTime: "6-12 min",
    etaMinutes: null,
    rating: null,
    createdAt: new Date(Date.now() - 3 * 60_000).toISOString(),
    acceptedAt: null,
    completedAt: null,
  },
  {
    id: "req_10484",
    customerId: "user_4",
    helperId: "helper_2",
    serviceType: "tow",
    status: "IN_SERVICE",
    pickupLocation: { label: "Akurdi, Pune", lat: 18.6478, lng: 73.7654 },
    destinationLocation: { label: "Shree Motors, Pimpri", lat: 18.6298, lng: 73.7997 },
    vehicleDetails: { make: "Tata", model: "Nexon", plate: "MH12 QQ 1180" },
    problemType: "Accident",
    problemDescription: "Minor collision, vehicle needs towing.",
    priority: "emergency",
    estimatedPrice: 899,
    estimatedResponseTime: "10-20 min",
    etaMinutes: null,
    helperEarning: 674,
    distanceKm: 3.4,
    rating: null,
    createdAt: new Date(Date.now() - 34 * 60_000).toISOString(),
    acceptedAt: new Date(Date.now() - 30 * 60_000).toISOString(),
    completedAt: null,
  },
];

/** Historical payments so the admin payments screen is never empty. */
export const PLATFORM_PAYMENTS: Payment[] = [
  {
    id: "pay_90011",
    requestId: "req_10475",
    customerId: "user_2",
    helperId: "helper_1",
    amount: 449,
    paymentMethod: "upi",
    paymentLabel: "Google Pay",
    paymentStatus: "PAID",
    transactionId: "RR-2026-540118",
    createdAt: new Date(Date.now() - 90 * 60_000).toISOString(),
    paidAt: new Date(Date.now() - 89 * 60_000).toISOString(),
  },
  {
    id: "pay_90012",
    requestId: "req_10471",
    customerId: "user_3",
    helperId: "helper_4",
    amount: 320,
    paymentMethod: "cash",
    paymentLabel: "Cash to provider",
    paymentStatus: "PAID_CASH",
    transactionId: "RR-2026-539771",
    createdAt: new Date(Date.now() - 160 * 60_000).toISOString(),
    paidAt: new Date(Date.now() - 158 * 60_000).toISOString(),
  },
  {
    id: "pay_90013",
    requestId: "req_10468",
    customerId: "user_4",
    helperId: "helper_2",
    amount: 1_240,
    paymentMethod: "card",
    paymentLabel: "Demo card •••• 4242",
    paymentStatus: "FAILED",
    transactionId: null,
    createdAt: new Date(Date.now() - 220 * 60_000).toISOString(),
    paidAt: null,
  },
  {
    id: "pay_90014",
    requestId: "req_10484",
    customerId: "user_4",
    helperId: "helper_2",
    amount: 899,
    paymentMethod: null,
    paymentLabel: null,
    paymentStatus: "PENDING",
    transactionId: null,
    createdAt: new Date(Date.now() - 20 * 60_000).toISOString(),
    paidAt: null,
  },
];

export const ADMIN_NOTIFICATIONS: AdminNotification[] = [
  {
    id: "anotif_1",
    kind: "request",
    title: "3 new assistance requests",
    body: "Pimpri, Wakad and Akurdi in the last 10 minutes.",
    when: "Just now",
    read: false,
  },
  {
    id: "anotif_2",
    kind: "verification",
    title: "Provider verification pending",
    body: "QuickFix Mechanics submitted documents for review.",
    when: "18 min ago",
    read: false,
  },
  {
    id: "anotif_3",
    kind: "payment",
    title: "Payment failed",
    body: "₹1,240 · Tow Truck · Rahul Pawar",
    when: "Today, 3:40 pm",
    read: false,
  },
  {
    id: "anotif_4",
    kind: "review",
    title: "New 5-star review",
    body: "Raj Auto Care · “Arrived quickly and fixed it.”",
    when: "Today, 2:12 pm",
    read: true,
  },
];

export const ADMIN_ACTIVITY: ActivityLogEntry[] = [
  {
    id: "act_1",
    kind: "verification",
    message: "Raj Auto Care was verified",
    at: new Date(Date.now() - 40 * 60_000).toISOString(),
  },
  {
    id: "act_2",
    kind: "request",
    message: "Request RR-10475 completed",
    at: new Date(Date.now() - 88 * 60_000).toISOString(),
  },
  {
    id: "act_3",
    kind: "payment",
    message: "₹449 payment completed",
    at: new Date(Date.now() - 89 * 60_000).toISOString(),
  },
  {
    id: "act_4",
    kind: "account",
    message: "Provider RoadSafe Towing was suspended",
    at: new Date(Date.now() - 300 * 60_000).toISOString(),
  },
  {
    id: "act_5",
    kind: "service",
    message: "New service Battery Service added",
    at: new Date(Date.now() - 1_400 * 60_000).toISOString(),
  },
];

/** Requests-by-service mix for the analytics screen. */
export const SERVICE_MIX: { type: ServiceType; share: number }[] = [
  { type: "mechanic", share: 42 },
  { type: "tow", share: 24 },
  { type: "tyre", share: 15 },
  { type: "battery", share: 11 },
  { type: "fuel", share: 8 },
];

export const REVENUE_SERIES: { label: string; amount: number }[] = [
  { label: "Mon", amount: 18_400 },
  { label: "Tue", amount: 22_100 },
  { label: "Wed", amount: 19_650 },
  { label: "Thu", amount: 26_800 },
  { label: "Fri", amount: 24_300 },
  { label: "Sat", amount: 31_200 },
  { label: "Sun", amount: 28_450 },
];

export const RESPONSE_SERIES: { label: string; amount: number }[] = [
  { label: "Mon", amount: 11 },
  { label: "Tue", amount: 10 },
  { label: "Wed", amount: 12 },
  { label: "Thu", amount: 9 },
  { label: "Fri", amount: 10 },
  { label: "Sat", amount: 8 },
  { label: "Sun", amount: 9 },
];

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  platformName: "RescueRoad",
  defaultServiceRadiusKm: 5,
  maxSearchRadiusKm: 10,
  currency: "INR (₹)",
  matchingPriority: "distance",
};

/** Public-facing request code, e.g. `req_10482` → `RR-10482`. */
export function requestCode(id: string): string {
  const digits = id.replace(/\D/g, "");
  return digits ? `RR-${digits}` : id.toUpperCase();
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "•••• ••••";
  return `+91 ••••• ${digits.slice(-4)}`;
}
