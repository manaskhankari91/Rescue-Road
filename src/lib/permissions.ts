import type { ServiceRequest, UserRole } from "@/types/rescue";

/**
 * Centralised role permissions + request ownership.
 *
 * The demo role switch only *chooses* a role — every screen asks this module
 * what that role may do. When real authentication arrives, the session role
 * feeds the same table and the UI does not change. Hiding navigation is a UX
 * affordance only; a real backend must repeat these checks server-side.
 */
export type Permission =
  // customer
  | "request:create"
  | "request:view-own"
  | "request:track-own"
  | "request:pay-own"
  | "request:rate-own"
  | "chat:assigned"
  | "profile:manage-own"
  // helper
  | "job:view-matching"
  | "job:accept"
  | "job:manage-own"
  | "availability:manage-own"
  | "earnings:view-own"
  // admin
  | "admin:view"
  | "platform:manage-customers"
  | "platform:manage-providers"
  | "platform:manage-services"
  | "platform:manage-requests"
  | "platform:manage-payments"
  | "platform:moderate-reviews"
  | "platform:view-analytics"
  | "platform:settings";

const CUSTOMER_PERMISSIONS: Permission[] = [
  "request:create",
  "request:view-own",
  "request:track-own",
  "request:pay-own",
  "request:rate-own",
  "chat:assigned",
  "profile:manage-own",
];

const HELPER_PERMISSIONS: Permission[] = [
  "job:view-matching",
  "job:accept",
  "job:manage-own",
  "availability:manage-own",
  "earnings:view-own",
  "chat:assigned",
  "profile:manage-own",
];

const ADMIN_PERMISSIONS: Permission[] = [
  "admin:view",
  "platform:manage-customers",
  "platform:manage-providers",
  "platform:manage-services",
  "platform:manage-requests",
  "platform:manage-payments",
  "platform:moderate-reviews",
  "platform:view-analytics",
  "platform:settings",
  "profile:manage-own",
];

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  customer: CUSTOMER_PERMISSIONS,
  helper: HELPER_PERMISSIONS,
  admin: ADMIN_PERMISSIONS,
};

export function can(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function isAdmin(role: UserRole): boolean {
  return role === "admin";
}

/**
 * Request ownership — the single rule every screen uses.
 * Customers see only their own requests, helpers see jobs assigned to them
 * (or still open to them), admins see everything.
 */
export function canViewRequest(
  role: UserRole,
  request: Pick<ServiceRequest, "customerId" | "helperId" | "status">,
  viewer: { customerId?: string; helperId?: string },
): boolean {
  if (role === "admin") return true;
  if (role === "customer") return request.customerId === viewer.customerId;
  if (request.helperId) return request.helperId === viewer.helperId;
  // Unassigned requests are only visible while they are still open for offers.
  return request.status === "SEARCHING";
}

/** Chat is scoped to the request the two parties are actually working on. */
export function canAccessChat(
  role: UserRole,
  request: Pick<ServiceRequest, "customerId" | "helperId" | "status">,
  viewer: { customerId?: string; helperId?: string },
): boolean {
  if (!request.helperId) return false;
  if (role === "customer") return request.customerId === viewer.customerId;
  if (role === "helper") return request.helperId === viewer.helperId;
  return false;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  helper: "Helper",
  admin: "Admin",
};

/** Where each role lands when the demo role switch changes. */
export const ROLE_HOME: Record<UserRole, "/" | "/helper" | "/admin"> = {
  customer: "/",
  helper: "/helper",
  admin: "/admin",
};
