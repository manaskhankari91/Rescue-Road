import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SearchX, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { CancelRequestDialog } from "@/components/rescue/CancelRequestDialog";
import { HelperCard, HelperCardSkeleton } from "@/components/rescue/HelperCard";
import { SearchRadar } from "@/components/rescue/SearchRadar";
import { SearchTimeline, type TimelineStep } from "@/components/rescue/SearchTimeline";
import { Button } from "@/components/ui/button";
import { RESCUE_CONFIG } from "@/lib/config";
import { useRescue } from "@/lib/rescue-store";

export const Route = createFileRoute("/searching")({
  head: () => ({
    meta: [
      { title: "Finding nearby help — RescueRoad" },
      {
        name: "description",
        content:
          "RescueRoad checks available roadside experts near you, ranks the best match on distance and rating, and contacts the closest available helper.",
      },
      { property: "og:title", content: "Finding nearby help — RescueRoad" },
      {
        property: "og:description",
        content: "We're contacting verified roadside experts near you right now.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchingPage,
});

function SearchingPage() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const { activeRequest, cancelRequest, matchHelper, matchesFor, resetDraft } = useRescue();
  const [revealed, setRevealed] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  /** Search rounds — each "Keep Searching" starts a new round. */
  const [round, setRound] = useState(0);
  const [searchTimedOut, setSearchTimedOut] = useState(false);

  const requestId = activeRequest?.id ?? null;
  const matches = useMemo(() => (requestId ? matchesFor(requestId).slice(0, 4) : []), [requestId, matchesFor]);
  const noHelpers = matches.length === 0;

  useEffect(() => {
    if (!activeRequest) navigate({ to: "/" });
  }, [activeRequest, navigate]);

  // Progressive discovery + demo safety net so a solo demo never stalls.
  useEffect(() => {
    if (!activeRequest || activeRequest.status !== "SEARCHING" || noHelpers) return;
    const timers = matches.map((_, index) =>
      setTimeout(() => setRevealed((count) => Math.max(count, index + 1)), 900 + index * 1100),
    );
    // No infinite spinner: after the search window we hand control back.
    const fallback = setTimeout(() => {
      setSearchTimedOut(true);
    }, RESCUE_CONFIG.autoMatchFallbackMs);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(fallback);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRequest?.id, activeRequest?.status, noHelpers, matches.length, round]);

  // A helper accepted (helper app or fallback) — move straight into tracking.
  useEffect(() => {
    if (!activeRequest || activeRequest.status === "SEARCHING") return;
    if (activeRequest.status === "CANCELLED") return;
    toast.success("Help found!", { description: "A nearby helper accepted your request." });
    navigate({ to: "/track" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRequest?.status]);

  if (!activeRequest) return null;

  const allRevealed = revealed >= matches.length;
  const statusMessage = noHelpers
    ? "No nearby helpers available"
    : revealed === 0
      ? "Finding the best nearby helper…"
      : allRevealed
        ? "Contacting the closest available helper…"
        : `${revealed} helper${revealed > 1 ? "s" : ""} found nearby`;

  const steps: TimelineStep[] = [
    { label: "Request submitted", state: "done" },
    { label: "Location confirmed", state: "done" },
    { label: "Finding nearby helpers", state: allRevealed ? "done" : "active" },
    { label: "Waiting for a helper to accept", state: allRevealed ? "active" : "pending" },
  ];

  if (searchTimedOut && activeRequest.status === "SEARCHING") {
    return (
      <AppShell>
        <div className="mx-auto max-w-md rounded-4xl border border-border bg-card p-8 text-center shadow-card">
          <span className="mx-auto flex size-14 items-center justify-center rounded-3xl bg-secondary">
            <SearchX className="size-6 text-muted-foreground" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-xl font-bold">We're still looking for help</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We couldn't find an available provider immediately. Your request is still open.
          </p>
          <div className="mt-6 grid gap-2">
            <Button
              onClick={() => {
                setSearchTimedOut(false);
                setRevealed(0);
                setRound((value) => value + 1);
                // Widen the search — the closest available helper is contacted.
                matchHelper(activeRequest.id);
              }}
              className="gradient-accent h-12 rounded-2xl font-bold text-accent-foreground shadow-glow"
            >
              Keep Searching
            </Button>
            <Button asChild variant="secondary" className="h-12 rounded-2xl font-semibold">
              <Link to="/request">Try Another Service</Link>
            </Button>
            <Button
              variant="ghost"
              onClick={() => setConfirmOpen(true)}
              className="h-12 rounded-2xl border border-destructive/30 font-semibold text-destructive"
            >
              Cancel Request
            </Button>
          </div>
        </div>

        <CancelRequestDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          onConfirm={() => {
            cancelRequest(activeRequest.id);
            resetDraft();
            toast.success("Request cancelled", { description: "No helper was dispatched." });
            navigate({ to: "/" });
          }}
        />
      </AppShell>
    );
  }

  if (noHelpers) {
    return (
      <AppShell>
        <div className="mx-auto max-w-md rounded-4xl border border-border bg-card p-8 text-center shadow-card">
          <span className="mx-auto flex size-14 items-center justify-center rounded-3xl bg-secondary">
            <SearchX className="size-6 text-muted-foreground" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-xl font-bold">No nearby helpers available</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We couldn't find an available provider right now.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Button
              onClick={() => setRevealed(0)}
              className="gradient-accent h-12 flex-1 rounded-2xl font-bold text-accent-foreground shadow-glow"
            >
              Try Again
            </Button>
            <Button asChild variant="secondary" className="h-12 flex-1 rounded-2xl font-semibold">
              <Link to="/request">Change Service</Link>
            </Button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl pb-24 sm:pb-6">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-hero relative overflow-hidden rounded-4xl p-6 text-center shadow-lift sm:p-8"
        >
          <div className="gradient-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative">
            <h1 className="font-display text-2xl font-bold text-surface-foreground sm:text-3xl">
              Finding nearby help
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-sm text-surface-foreground/70">
              Checking available roadside experts near you...
            </p>
            <div className="mt-6">
              <SearchRadar radiusKm={RESCUE_CONFIG.serviceRadiusKm} />
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={statusMessage}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                {...(reduce ? {} : { exit: { opacity: 0, y: -8 } })}
                transition={{ duration: 0.25 }}
                className="mt-8 text-sm font-bold text-surface-foreground"
                aria-live="polite"
              >
                {statusMessage}
              </motion.p>
            </AnimatePresence>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-surface-foreground/60">
              Request {activeRequest.id} · {activeRequest.pickupLocation.label}
            </p>
          </div>
        </motion.div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
          <section aria-live="polite">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">
              Helpers discovered nearby
            </h2>
            <div className="grid gap-3">
              <AnimatePresence initial={false}>
                {matches.slice(0, revealed).map((match, index) => (
                  <motion.div
                    key={match.helper.id}
                    initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <HelperCard helper={match.helper} index={index} />
                  </motion.div>
                ))}
              </AnimatePresence>
              {revealed < matches.length ? <HelperCardSkeleton /> : null}
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-5 shadow-card">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-muted-foreground">
              Request status
            </h2>
            <SearchTimeline steps={steps} />
            <div className="mt-5 space-y-1 rounded-2xl bg-secondary p-3 text-sm">
              <p className="font-semibold">
                Estimated response · {activeRequest.estimatedResponseTime ?? "8-15 min"}
              </p>
              <p className="text-xs text-muted-foreground">
                Estimated starting price · ₹{activeRequest.estimatedPrice ?? 299}+
              </p>
            </div>
            <Button
              variant="ghost"
              onClick={() => setConfirmOpen(true)}
              className="mt-4 h-12 w-full rounded-2xl border border-destructive/30 font-semibold text-destructive"
            >
              <XCircle className="size-4" aria-hidden="true" />
              Cancel Request
            </Button>
          </section>
        </div>
      </div>

      <CancelRequestDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        onConfirm={() => {
          cancelRequest(activeRequest.id);
          resetDraft();
          toast.success("Request cancelled", { description: "No helper was dispatched." });
          navigate({ to: "/" });
        }}
      />
    </AppShell>
  );
}
