/**
 * Demo/runtime configuration for RescueRoad.
 * Every simulated timing lives here so behaviour can be tuned in one place
 * (and replaced by server-driven values once a backend exists).
 */
export const RESCUE_CONFIG = {
  /** Mock service radius used to match helpers to customers. */
  serviceRadiusKm: 5,
  /** How long a helper has to accept an incoming request. */
  incomingRequestTimeoutSeconds: 20,
  /**
   * Safety net for solo demos: if no helper accepts within this window the
   * system auto-assigns the closest helper. Set to `null` to disable.
   */
  autoMatchFallbackMs: 30_000,
  /** Delay between MATCHED and ACCEPTED so the confirmation animation reads. */
  acceptConfirmationMs: 700,
  /**
   * Demo movement speed: how much wall-clock time one ETA minute takes while
   * the helper marker travels toward the customer (deliberately not instant).
   */
  tripSimulationMsPerEtaMinute: 8_000,
  /** Mock helper reply delay in the customer↔helper chat. */
  chatReplyMs: 1_400,
  /** Mock payout share of the customer price that the helper keeps. */
  helperEarningShare: 0.75,
  /** Selectable service radii on the helper availability screen. */
  serviceRadiusOptions: [3, 5, 10, 15],
} as const;
