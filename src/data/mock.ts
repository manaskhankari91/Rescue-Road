import {
  DEFAULT_SERVICE_PRICES,
  estimatePrice,
  helperEarningFromTotal,
} from "@/lib/pricing";
import type {
  DeclineReason,
  Helper,
  HelperReview,
  HelperNotification,
  RequestPriority,
  ServiceDefinition,
  ServiceRequest,
  ServiceType,
  User,
  VehicleType,
} from "@/types/rescue";

/**
 * Development mock data layer.
 * Replace these exports with real database/API queries later — the shapes
 * already match `src/types/rescue.ts`.
 */

export const SERVICES: ServiceDefinition[] = [
  { type: "tow", name: "Tow Truck", tagline: "Vehicle won't move", eta: "~10 min", icon: "🚙" },
  {
    type: "mechanic",
    name: "Mechanic",
    tagline: "Engine / mechanical issue",
    eta: "~15 min",
    icon: "🔧",
  },
  { type: "tyre", name: "Tyre Service", tagline: "Flat or damaged tyre", eta: "~12 min", icon: "🛞" },
  { type: "battery", name: "Battery", tagline: "Dead battery / jump start", eta: "~8 min", icon: "🔋" },
  { type: "fuel", name: "Fuel Delivery", tagline: "Out of fuel", eta: "~10 min", icon: "⛽" },
];

export function getService(type: ServiceType): ServiceDefinition {
  return SERVICES.find((s) => s.type === type) ?? SERVICES[0]!;
}

export const CURRENT_USER: User = {
  id: "user_1",
  name: "Siddhant Kamble",
  phone: "+91 98220 11223",
  email: "siddhant@example.com",
  role: "customer",
  createdAt: "2026-02-14T09:12:00.000Z",
};

export const DEFAULT_LOCATION = {
  label: "Pimpri, Pune",
  lat: 18.6298,
  lng: 73.7997,
};

export const SAVED_LOCATIONS = [
  DEFAULT_LOCATION,
  { label: "Hinjewadi Phase 1, Pune", lat: 18.5913, lng: 73.7389 },
  { label: "Koregaon Park, Pune", lat: 18.5362, lng: 73.8939 },
  { label: "Mumbai–Pune Expressway, Lonavala", lat: 18.7546, lng: 73.4062 },
];

export const NEARBY_HELPERS: Helper[] = [
  {
    id: "helper_1",
    userId: "user_11",
    name: "Raj Auto Care",
    phone: "+91 90210 44556",
    serviceTypes: ["mechanic", "battery"],
    serviceDetails: "Mobile mechanic van · MH12 AB 1234",
    rating: 4.8,
    totalJobs: 1240,
    availabilityStatus: "available",
    currentLocation: { label: "Chinchwad, Pune", lat: 18.6413, lng: 73.7997 },
    distanceKm: 1.8,
    etaMinutes: 12,
    verified: true,
  },
  {
    id: "helper_2",
    userId: "user_12",
    name: "QuickTow Pune",
    phone: "+91 90210 77889",
    serviceTypes: ["tow"],
    serviceDetails: "Flatbed tow truck · MH14 CD 8890",
    rating: 4.9,
    totalJobs: 2105,
    availabilityStatus: "available",
    currentLocation: { label: "Nigdi, Pune", lat: 18.6512, lng: 73.7691 },
    distanceKm: 2.6,
    etaMinutes: 14,
    verified: true,
  },
  {
    id: "helper_3",
    userId: "user_13",
    name: "Speed Tyres",
    phone: "+91 90210 33221",
    serviceTypes: ["tyre"],
    serviceDetails: "Tyre repair unit · MH12 XY 4432",
    rating: 4.7,
    totalJobs: 860,
    availabilityStatus: "available",
    currentLocation: { label: "Akurdi, Pune", lat: 18.6478, lng: 73.7654 },
    distanceKm: 3.1,
    etaMinutes: 16,
    verified: true,
  },
  {
    id: "helper_4",
    userId: "user_14",
    name: "PowerStart Battery",
    phone: "+91 90210 66554",
    serviceTypes: ["battery"],
    serviceDetails: "Jump-start & battery swap · MH12 PQ 7712",
    rating: 4.8,
    totalJobs: 1520,
    availabilityStatus: "busy",
    currentLocation: { label: "Pimpri Camp, Pune", lat: 18.6252, lng: 73.8072 },
    distanceKm: 1.2,
    etaMinutes: 9,
    verified: true,
  },
  {
    id: "helper_5",
    userId: "user_15",
    name: "FuelNow",
    phone: "+91 90210 99887",
    serviceTypes: ["fuel"],
    serviceDetails: "Fuel delivery bike · MH12 FN 2201",
    rating: 4.6,
    totalJobs: 640,
    availabilityStatus: "available",
    currentLocation: { label: "Kalewadi, Pune", lat: 18.6221, lng: 73.7863 },
    distanceKm: 2.2,
    etaMinutes: 11,
    verified: false,
  },
  {
    id: "helper_6",
    userId: "user_16",
    name: "QuickFix Mechanics",
    phone: "+91 90210 12345",
    serviceTypes: ["mechanic"],
    serviceDetails: "Mobile workshop · MH12 QF 5567",
    rating: 0,
    totalJobs: 0,
    availabilityStatus: "offline",
    currentLocation: { label: "Wakad, Pune", lat: 18.5983, lng: 73.7626 },
    distanceKm: 4.4,
    etaMinutes: 18,
    verified: false,
  },
  {
    id: "helper_7",
    userId: "user_17",
    name: "RoadSafe Towing",
    phone: "+91 90210 55443",
    serviceTypes: ["tow"],
    serviceDetails: "Tow truck · MH14 RS 3321",
    rating: 4.1,
    totalJobs: 210,
    availabilityStatus: "offline",
    currentLocation: { label: "Thergaon, Pune", lat: 18.6045, lng: 73.7724 },
    distanceKm: 3.9,
    etaMinutes: 17,
    verified: false,
  },
];

export function helpersForService(type: ServiceType): Helper[] {
  return NEARBY_HELPERS.filter((h) => h.serviceTypes.includes(type)).sort(
    (a, b) => a.etaMinutes - b.etaMinutes,
  );
}

export const PAST_REQUESTS: ServiceRequest[] = [
  {
    id: "req_1041",
    customerId: CURRENT_USER.id,
    helperId: "helper_2",
    serviceType: "tow",
    status: "COMPLETED",
    pickupLocation: { label: "Mumbai–Pune Expressway, Lonavala", lat: 18.7546, lng: 73.4062 },
    destinationLocation: { label: "Shree Motors, Pimpri", lat: 18.6298, lng: 73.7997 },
    vehicleDetails: { make: "Hyundai", model: "i20", plate: "MH12 GH 4521", fuelType: "petrol" },
    problemType: "Vehicle won't start",
    problemDescription: "Car stalled and would not restart after a jerk on the expressway.",
    priority: "emergency",
    estimatedPrice: 2400,
    estimatedResponseTime: "12-20 min",
    etaMinutes: 18,
    rating: 5,
    createdAt: "2026-08-11T06:32:00.000Z",
    acceptedAt: "2026-08-11T06:34:00.000Z",
    completedAt: "2026-08-11T08:05:00.000Z",
  },
  {
    id: "req_1039",
    customerId: CURRENT_USER.id,
    helperId: "helper_4",
    serviceType: "battery",
    status: "COMPLETED",
    pickupLocation: { label: "Pimpri, Pune", lat: 18.6298, lng: 73.7997 },
    destinationLocation: null,
    vehicleDetails: { make: "Hyundai", model: "i20", plate: "MH12 GH 4521", fuelType: "petrol" },
    problemType: "Dead battery",
    problemDescription: "Battery dead after leaving headlights on overnight.",
    priority: "urgent",
    estimatedPrice: 700,
    estimatedResponseTime: "8-12 min",
    etaMinutes: 9,
    rating: 4,
    createdAt: "2026-06-02T02:10:00.000Z",
    acceptedAt: "2026-06-02T02:12:00.000Z",
    completedAt: "2026-06-02T02:41:00.000Z",
  },
  {
    id: "req_1032",
    customerId: CURRENT_USER.id,
    helperId: null,
    serviceType: "tyre",
    status: "CANCELLED",
    pickupLocation: { label: "Hinjewadi Phase 1, Pune", lat: 18.5913, lng: 73.7389 },
    destinationLocation: null,
    vehicleDetails: { make: "Honda", model: "City", plate: "MH14 KL 9087" },
    problemType: "Puncture",
    problemDescription: "Slow puncture — managed to reach a nearby garage myself.",
    priority: "normal",
    estimatedPrice: null,
    estimatedResponseTime: "10-18 min",
    etaMinutes: null,
    rating: null,
    createdAt: "2026-04-19T13:45:00.000Z",
    acceptedAt: null,
    completedAt: null,
  },
];

export const VEHICLE_TYPES: { value: VehicleType; label: string }[] = [
  { value: "car", label: "Car" },
  { value: "bike", label: "Bike" },
  { value: "suv", label: "SUV" },
  { value: "van", label: "Van" },
  { value: "truck", label: "Truck" },
  { value: "other", label: "Other" },
];

/** Quick-select problems per service. Extend freely — UI renders whatever is here. */
export const PROBLEM_OPTIONS: Record<ServiceType, string[]> = {
  tow: ["Vehicle won't start", "Accident", "Vehicle stuck", "Breakdown", "Other"],
  mechanic: ["Engine problem", "Overheating", "Won't start", "Strange noise", "Other"],
  tyre: ["Flat tyre", "Puncture", "Damaged tyre", "Tyre replacement", "Other"],
  battery: ["Dead battery", "Need jump start", "Battery replacement", "Other"],
  fuel: ["Out of fuel", "Need petrol", "Need diesel", "Other"],
};

export const PRIORITIES: {
  value: RequestPriority;
  label: string;
  dot: string;
  description: string;
}[] = [
  { value: "normal", label: "Normal", dot: "bg-success", description: "I can wait a little." },
  { value: "urgent", label: "Urgent", dot: "bg-warning", description: "I need help soon." },
  {
    value: "emergency",
    label: "Emergency",
    dot: "bg-destructive",
    description: "Unsafe location or medical risk.",
  },
];

/** Demo response windows; prices come from `@/lib/pricing`. */
export const SERVICE_RESPONSE_TIMES: Record<ServiceType, string> = {
  tow: "10-20 min",
  mechanic: "8-15 min",
  tyre: "10-18 min",
  battery: "6-12 min",
  fuel: "8-15 min",
};

/**
 * Customer estimate for a service. Prices are provider-configurable, so pass
 * the live price table from the store when one is available.
 */
export function estimateFor(
  type: ServiceType,
  priority: RequestPriority = "urgent",
  prices: Record<ServiceType, number> = DEFAULT_SERVICE_PRICES,
) {
  const estimate = estimatePrice(type, priority, prices);
  return {
    ...estimate,
    startingPrice: estimate.total,
    responseTime: SERVICE_RESPONSE_TIMES[type],
  };
}

/** Simulated nearby map markers (normalised 0-1 coords) until a real map API is wired. */
export const MAP_MARKERS = [
  { id: "helper_1", x: 0.28, y: 0.34 },
  { id: "helper_2", x: 0.72, y: 0.26 },
  { id: "helper_3", x: 0.64, y: 0.72 },
  { id: "helper_4", x: 0.36, y: 0.74 },
  { id: "helper_5", x: 0.82, y: 0.55 },
];

/** Extra provider-profile detail for the helper app. */
export const HELPER_META: Record<
  string,
  { experienceYears: number; serviceArea: string; joinedYear: number }
> = {
  helper_1: { experienceYears: 5, serviceArea: "Pimpri–Chinchwad, Pune", joinedYear: 2021 },
  helper_2: { experienceYears: 8, serviceArea: "Pune & Mumbai–Pune Expressway", joinedYear: 2018 },
  helper_3: { experienceYears: 4, serviceArea: "Akurdi–Nigdi, Pune", joinedYear: 2022 },
  helper_4: { experienceYears: 6, serviceArea: "Pimpri Camp, Pune", joinedYear: 2020 },
  helper_5: { experienceYears: 3, serviceArea: "Kalewadi–Thergaon, Pune", joinedYear: 2023 },
  helper_6: { experienceYears: 2, serviceArea: "Wakad–Hinjewadi, Pune", joinedYear: 2026 },
  helper_7: { experienceYears: 7, serviceArea: "Thergaon, Pune", joinedYear: 2019 },
};

/** The helper account used by the development role switch. */
export const CURRENT_HELPER_ID = "helper_1";

export function getHelper(id: string | null | undefined): Helper | null {
  if (!id) return null;
  return NEARBY_HELPERS.find((h) => h.id === id) ?? null;
}

/** Demo customers so the helper side can show a requester name. */
export const DEMO_CUSTOMERS: Record<string, { name: string; phone: string }> = {
  user_1: { name: CURRENT_USER.name, phone: CURRENT_USER.phone },
  user_2: { name: "Amit Patil", phone: "+91 98765 41122" },
  user_3: { name: "Neha Sharma", phone: "+91 98330 55221" },
  user_4: { name: "Rahul Pawar", phone: "+91 99870 22114" },
  user_5: { name: "Priya Deshmukh", phone: "+91 97640 88110" },
  user_admin: { name: "RescueRoad Admin", phone: "+91 90000 00000" },
};

export function getCustomer(id: string) {
  return DEMO_CUSTOMERS[id] ?? { name: "Amit Patil", phone: "+91 98765 41122" };
}

/** Mock helper daily performance shown on the helper dashboard. */
export const HELPER_TODAY_STATS = {
  completed: 12,
  earnings: 2450,
  rating: 4.8,
  distanceKm: 34,
  acceptanceRate: 92,
  /** Earnings from the most recent jobs, used in the dashboard earnings card. */
  recentJobs: 2,
  recentEarnings: 450,
};

/** Mock nearby demand snapshot (would come from a live dispatch feed). */
export const NEARBY_DEMAND: { type: ServiceType; requests: number }[] = [
  { type: "mechanic", requests: 2 },
  { type: "battery", requests: 1 },
  { type: "tyre", requests: 1 },
];

/** Mock earnings breakdown for the helper earnings screen. */
export const HELPER_EARNINGS = {
  today: 2450,
  week: 14_820,
  month: 58_400,
  payoutPending: 3200,
  recent: [
    { id: "job_5521", service: "mechanic" as ServiceType, label: "Engine problem", amount: 450, when: "Today, 2:10 pm" },
    { id: "job_5518", service: "battery" as ServiceType, label: "Jump start", amount: 350, when: "Today, 12:40 pm" },
    { id: "job_5514", service: "mechanic" as ServiceType, label: "Won't start", amount: 600, when: "Today, 10:05 am" },
    { id: "job_5509", service: "mechanic" as ServiceType, label: "Overheating", amount: 520, when: "Yesterday, 6:25 pm" },
  ],
};


/** Decline reasons offered (optionally) after a helper declines an offer. */
export const DECLINE_REASONS: { value: DeclineReason; label: string }[] = [
  { value: "too_far", label: "Too far" },
  { value: "busy", label: "Busy" },
  { value: "wrong_service", label: "Wrong service" },
  { value: "low_availability", label: "Low availability" },
  { value: "other", label: "Other" },
];

/** Minimal earnings series for the helper earnings chart (last 7 days). */
export const EARNINGS_SERIES: { label: string; amount: number }[] = [
  { label: "Mon", amount: 1680 },
  { label: "Tue", amount: 2120 },
  { label: "Wed", amount: 1450 },
  { label: "Thu", amount: 2380 },
  { label: "Fri", amount: 1290 },
  { label: "Sat", amount: 1470 },
  { label: "Sun", amount: 2450 },
];

/** Mock notification centre feed for the helper app. */
export const HELPER_NOTIFICATIONS: HelperNotification[] = [
  {
    id: "notif_1",
    kind: "request",
    title: "New mechanic request nearby",
    body: "Pimpri, Pune · 2.1 km away",
    when: "Just now",
    read: false,
  },
  {
    id: "notif_2",
    kind: "earning",
    title: "Job completed — ₹450 earned",
    body: "Engine problem · Amit Patil",
    when: "Today, 2:10 pm",
    read: false,
  },
  {
    id: "notif_3",
    kind: "rating",
    title: "Customer rated you 5 stars",
    body: "“Fast, professional and friendly.”",
    when: "Today, 12:52 pm",
    read: true,
  },
  {
    id: "notif_4",
    kind: "account",
    title: "Your profile has been verified",
    body: "Identity, licence and service documents approved.",
    when: "Yesterday",
    read: true,
  },
];

/** Mock service area the helper covers. */
export const HELPER_SERVICE_AREAS = ["Pimpri", "Chinchwad", "Wakad", "Akurdi"];

/** UI-only verification placeholders (no real KYC in this demo). */
export const HELPER_DOCUMENTS: { label: string; status: string }[] = [
  { label: "Identity", status: "Verified" },
  { label: "Driving License", status: "Verified" },
  { label: "Vehicle/Service Documents", status: "Verified" },
];

/** Mock helper earning for a customer amount (platform commission removed). */
export function helperEarningFor(customerPrice: number | null | undefined): number {
  return helperEarningFromTotal(customerPrice ?? 369);
}

/* ============ trust, reviews & rating tags (mock, no real people) ============ */

/** Mock reviews shown on the helper profile + provider cards. */
export const HELPER_REVIEWS: HelperReview[] = [
  {
    id: "rev_1",
    helperId: "helper_1",
    author: "Amit P.",
    rating: 5,
    comment: "Arrived quickly and fixed the issue professionally.",
    when: "2 days ago",
  },
  {
    id: "rev_2",
    helperId: "helper_1",
    author: "Neha S.",
    rating: 5,
    comment: "Very helpful and polite.",
    when: "Last week",
  },
  {
    id: "rev_3",
    helperId: "helper_1",
    author: "Rahul K.",
    rating: 4,
    comment: "Good service.",
    when: "Last week",
  },
];

/** Stored mock ratings used to keep the helper average realistic. */
export const HELPER_RATING_HISTORY: Record<string, number[]> = {
  helper_1: [5, 5, 4, 5, 5, 4, 5, 5, 5, 4],
};

/** Quick tags a customer can pick when rating a helper. */
export const CUSTOMER_RATING_TAGS = [
  "Professional",
  "Fast arrival",
  "Friendly",
  "Good service",
  "Fair price",
];

/** Quick tags a helper can pick when rating a customer. */
export const HELPER_RATING_TAGS = [
  "Respectful",
  "Easy to communicate",
  "Location accurate",
  "Ready on arrival",
];

/** Response-speed trust signal shown next to a provider. */
export const FAST_RESPONSE_THRESHOLD_MINUTES = 15;
