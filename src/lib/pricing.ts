import type {
  Invoice,
  LineItem,
  RequestPriority,
  ServiceType,
} from "@/types/rescue";

/**
 * Single source of pricing truth for RescueRoad (customer price + helper payout).
 * Every screen imports from here — no page computes money on its own.
 * All figures are demo/mock values, ready to be replaced by a pricing API.
 */

/** Provider-configurable starting prices (₹). */
export const DEFAULT_SERVICE_PRICES: Record<ServiceType, number> = {
  tow: 599,
  mechanic: 299,
  tyre: 249,
  battery: 199,
  fuel: 199,
};

/** Flat mock fees added on top of the base service price. */
export const DISTANCE_FEE = 50;
export const PLATFORM_FEE = 20;
/** Share of the final amount RescueRoad keeps (demo commission). */
export const PLATFORM_COMMISSION_RATE = 0.087;

export const PRICE_DISCLAIMER =
  "Final price may vary based on service, distance, parts, and provider.";
export const FINAL_PRICE_DISCLAIMER =
  "Final amount may change after inspection or additional services.";

/** Optional extras a helper can add when closing a job. */
export const ADDITIONAL_SERVICE_OPTIONS: LineItem[] = [
  { label: "Inspection", amount: 50 },
  { label: "Minor repair", amount: 100 },
  { label: "Tyre repair", amount: 150 },
  { label: "Battery jump start", amount: 100 },
];

export const PART_OPTIONS: LineItem[] = [
  { label: "Fuse", amount: 50 },
  { label: "Valve", amount: 40 },
  { label: "Battery terminal", amount: 80 },
];

/** Never renders ₹NaN, ₹Infinity, a blank price or a negative amount. */
export function rupees(amount: number | null | undefined): string {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "₹0";
  return `₹${Math.max(0, Math.round(value)).toLocaleString("en-IN")}`;
}

/** Urgency surcharge applied to the customer estimate only. */
function prioritySurcharge(priority: RequestPriority): number {
  return priority === "emergency" ? 150 : priority === "urgent" ? 50 : 0;
}

export interface PriceEstimate {
  /** Provider starting price for the service. */
  startingPrice: number;
  base: number;
  distanceFee: number;
  platformFee: number;
  total: number;
}

export function estimatePrice(
  serviceType: ServiceType,
  priority: RequestPriority = "urgent",
  prices: Record<ServiceType, number> = DEFAULT_SERVICE_PRICES,
): PriceEstimate {
  const startingPrice = prices[serviceType] ?? DEFAULT_SERVICE_PRICES[serviceType];
  const base = startingPrice + prioritySurcharge(priority);
  return {
    startingPrice,
    base,
    distanceFee: DISTANCE_FEE,
    platformFee: PLATFORM_FEE,
    total: base + DISTANCE_FEE + PLATFORM_FEE,
  };
}

/** Helper payout for a final amount — platform commission removed. */
export function platformCommission(total: number): number {
  return Math.round(total * PLATFORM_COMMISSION_RATE);
}

export function helperEarningFromTotal(total: number): number {
  return Math.max(0, total - platformCommission(total));
}

export function sumItems(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + item.amount, 0);
}

/** Build the final invoice a helper confirms when completing a job. */
export function buildInvoice(input: {
  requestId: string;
  baseAmount: number;
  additionalServices?: LineItem[];
  parts?: LineItem[];
}): Invoice {
  const additionalServices = input.additionalServices ?? [];
  const parts = input.parts ?? [];
  const total = input.baseAmount + sumItems(additionalServices) + sumItems(parts);
  return {
    id: `inv_${Math.floor(Math.random() * 900000 + 100000)}`,
    requestId: input.requestId,
    baseAmount: input.baseAmount,
    additionalServices,
    parts,
    platformFee: platformCommission(total),
    total,
    createdAt: new Date().toISOString(),
  };
}

/** Realistic-looking (but clearly mock) transaction reference. */
export function mockTransactionId(): string {
  const suffix = Math.floor(Math.random() * 900000 + 100000);
  return `RR-${new Date().getFullYear()}-${suffix}`;
}

export function mockReceiptId(): string {
  const suffix = Math.floor(Math.random() * 900000 + 100000);
  return `RR-${new Date().getFullYear()}-${suffix}`;
}
