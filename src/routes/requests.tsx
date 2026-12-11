import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { motion, useReducedMotion } from "motion/react";
import { MapPin, Navigation, XCircle } from "lucide-react";
import { useState } from "react";

import { AppShell, SectionHeading } from "@/components/layout/AppShell";
import { CancelRequestDialog } from "@/components/rescue/CancelRequestDialog";
import { RequestCard } from "@/components/rescue/RequestCard";
import { StatusBadge, statusLabel } from "@/components/rescue/StatusBadge";
import { StatusTimeline } from "@/components/rescue/StatusTimeline";
import { Button } from "@/components/ui/button";
import { getHelper, getService } from "@/data/mock";
import { CUSTOMER_STATUS_COPY, canCancelRequest } from "@/lib/request-machine";
import { useRescue } from "@/lib/rescue-store";

export const Route = createFileRoute("/requests")({
  head: () => ({
    meta: [
      { title: "Your active request — RescueRoad" },
      {
        name: "description",
        content:
          "See your active RescueRoad request at a glance — matched helper, live status, ETA and pickup location — then open live tracking.",
      },
      { property: "og:title", content: "Your active request — RescueRoad" },
      {
        property: "og:description",
        content: "Track your matched helper, ETA and request status in real time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RequestsPage,
});

function RequestsPage() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const { activeRequest, customerRequests: requests, cancelRequest, resetDraft } = useRescue();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const open = requests.filter(
    (r) => r.status !== "COMPLETED" && r.status !== "CANCELLED" && r.id !== activeRequest?.id,
  );

  if (!activeRequest) {
    return (
      <AppShell>
        <SectionHeading title="Requests" description="Your live and pending assistance requests." />
        {open.length > 0 ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {open.map((request, index) => (
              <RequestCard key={request.id} request={request} index={index} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-card p-10 text-center shadow-card">
            <p className="text-base font-semibold">No active request</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              When you request assistance, live matching, ETA and helper tracking appear here.
            </p>
            <Button asChild className="mt-6 h-12 rounded-2xl px-6 font-bold">
              <Link to="/request">Request Assistance</Link>
            </Button>
          </div>
        )}
      </AppShell>
    );
  }

  const service = getService(activeRequest.serviceType);
  const helper = activeRequest.helperId ? getHelper(activeRequest.helperId) ?? null : null;
  const copy = CUSTOMER_STATUS_COPY[activeRequest.status];

  return (
    <AppShell>
      <SectionHeading title="Active request" description={`${service.name} · ${activeRequest.id}`} />

      <motion.section
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-hero relative overflow-hidden rounded-4xl p-6 shadow-lift"
      >
        <div className="gradient-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <StatusBadge
              status={activeRequest.status}
              className="bg-surface-foreground/15 text-surface-foreground"
            />
            {activeRequest.etaMinutes ? (
              <span className="text-sm font-semibold text-surface-foreground/80">
                ETA {activeRequest.etaMinutes} min
              </span>
            ) : null}
          </div>

          <h2 className="mt-4 text-2xl font-bold text-surface-foreground sm:text-3xl">
            {copy.headline(helper?.name)}
          </h2>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-surface-foreground/70">
            <MapPin className="size-3.5 text-accent" aria-hidden="true" />
            {activeRequest.pickupLocation.label}
          </p>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Detail label="Service" value={service.name} />
            <Detail label="Helper" value={helper?.name ?? "Matching…"} />
            <Detail label="Status" value={statusLabel(activeRequest.status)} />
            <Detail
              label="ETA"
              value={activeRequest.etaMinutes ? `${activeRequest.etaMinutes} min` : "—"}
            />
          </dl>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              className="gradient-accent h-12 flex-1 rounded-2xl font-bold text-accent-foreground shadow-glow active:scale-[0.99]"
            >
              <Link to={helper ? "/track" : "/searching"}>
                <Navigation className="size-4" aria-hidden="true" />
                {helper ? "Track Helper" : "View matching"}
              </Link>
            </Button>
            {canCancelRequest(activeRequest.status) ? (
              <Button
                variant="ghost"
                onClick={() => setConfirmOpen(true)}
                className="h-12 rounded-2xl border border-surface-foreground/25 font-semibold text-surface-foreground"
              >
                <XCircle className="size-4" aria-hidden="true" />
                Cancel request
              </Button>
            ) : null}
          </div>
        </div>
      </motion.section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-3xl border border-border bg-card p-5 shadow-card">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-muted-foreground">
            Status timeline
          </h3>
          <StatusTimeline status={activeRequest.status} />
          {helper && activeRequest.status !== "COMPLETED" ? (
            <p className="mt-5 rounded-2xl bg-secondary p-3 text-sm text-muted-foreground">
              {helper.name} updates this status from the Helper app as the job progresses.
            </p>
          ) : null}
        </div>

        {open.length > 0 ? (
          <div>
            <SectionHeading title="Other requests" />
            <div className="grid gap-3">
              {open.map((request, index) => (
                <RequestCard key={request.id} request={request} index={index} />
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <CancelRequestDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        keepLabel="Keep request"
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

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-bold uppercase tracking-wider text-surface-foreground/55">
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-sm font-semibold text-surface-foreground">{value}</dd>
    </div>
  );
}
