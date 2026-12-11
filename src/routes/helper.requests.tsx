import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { Inbox, MapPin, WifiOff } from "lucide-react";
import { useState, type ReactNode } from "react";

import { HelperShell } from "@/components/layout/HelperShell";
import { IncomingRequestCard } from "@/components/helper/IncomingRequestCard";
import { OnlineToggle } from "@/components/helper/OnlineToggle";
import { SectionHeading } from "@/components/layout/AppShell";
import { StatusBadge } from "@/components/rescue/StatusBadge";
import { ServiceIcon } from "@/components/rescue/service-icons";
import { Button } from "@/components/ui/button";
import { SegmentedTabs } from "@/components/helper/SegmentedTabs";
import { getCustomer, getService } from "@/data/mock";
import { useRescue } from "@/lib/rescue-store";
import type { ServiceRequest } from "@/types/rescue";

export const Route = createFileRoute("/helper/requests")({
  head: () => ({
    meta: [
      { title: "Incoming requests — RescueRoad Helper" },
      {
        name: "description",
        content:
          "See nearby roadside assistance requests that match your services, with distance, ETA and a countdown to accept or decline.",
      },
      { property: "og:title", content: "Incoming requests — RescueRoad Helper" },
      {
        property: "og:description",
        content: "Accept or decline nearby roadside assistance requests within your service radius.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HelperRequests,
});

type Tab = "active" | "completed" | "cancelled";

function HelperRequests() {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<Tab>("active");
  const {
    helperOnline,
    helperBlockedReason,
    helperSuspended,
    providerStatus,
    helper,
    incomingOffers,
    helperActiveJob,
    serviceRadiusKm,
    helperCompletedJobs,
    helperCancelledJobs,
  } = useRescue();
  const verificationBlocked = helperSuspended || providerStatus(helper.id) !== "VERIFIED";

  const history = tab === "completed" ? helperCompletedJobs : helperCancelledJobs;

  return (
    <HelperShell>
      <SectionHeading
        title="Requests"
        description={`Customers within ${serviceRadiusKm} km who need your services.`}
      />

      <SegmentedTabs
        ariaLabel="Request lists"
        value={tab}
        onChange={setTab}
        options={[
          {
            value: "active",
            label: `Active${incomingOffers.length > 0 ? ` (${incomingOffers.length})` : ""}`,
          },
          {
            value: "completed",
            label: `Completed${helperCompletedJobs.length > 0 ? ` (${helperCompletedJobs.length})` : ""}`,
          },
          {
            value: "cancelled",
            label: `Cancelled${helperCancelledJobs.length > 0 ? ` (${helperCancelledJobs.length})` : ""}`,
          },
        ]}
      />

      <div className="mt-5">
        {tab !== "active" ? (
          history.length === 0 ? (
            <EmptyState
              icon={<Inbox className="size-6 text-muted-foreground" aria-hidden="true" />}
              title={tab === "completed" ? "No completed jobs yet" : "No cancelled jobs"}
              body={
                tab === "completed"
                  ? "Jobs you finish in this session will be listed here with your payout."
                  : "Requests cancelled by customers after you accepted will appear here."
              }
            />
          ) : (
            <div className="space-y-3">
              {history.map((request, index) => (
                <HistoryCard key={request.id} request={request} index={index} reduce={!!reduce} />
              ))}
            </div>
          )
        ) : (
          <>
            {helperActiveJob ? (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-accent/40 bg-accent/10 p-4">
                <p className="text-sm font-semibold">You already have an active job in progress.</p>
                <Button asChild className="h-10 rounded-full px-4 font-semibold">
                  <Link to="/helper/job">Open active job</Link>
                </Button>
              </div>
            ) : null}

            {verificationBlocked ? (
              <div
                role="status"
                className="mb-6 rounded-3xl border border-destructive/40 bg-destructive/10 p-4 text-sm font-semibold"
              >
                {helperBlockedReason} You won't receive live customer requests until this is
                resolved by the RescueRoad team.
              </div>
            ) : null}

            {!helperOnline ? (
              <EmptyState
                icon={<WifiOff className="size-6 text-muted-foreground" aria-hidden="true" />}
                title="You're offline"
                body="Go online to start receiving nearby assistance requests."
              >
                <div className="gradient-hero mt-5 rounded-3xl p-4">
                  <OnlineToggle />
                </div>
              </EmptyState>
            ) : incomingOffers.length === 0 ? (
              <EmptyState
                icon={<Inbox className="size-6 text-muted-foreground" aria-hidden="true" />}
                title="No requests right now"
                body="You're online and waiting. New matching requests will appear here instantly."
              >
                <div className="mt-5 space-y-3" aria-hidden="true">
                  <div className="h-3 w-2/3 animate-pulse rounded-full bg-muted" />
                  <div className="h-3 w-1/2 animate-pulse rounded-full bg-muted" />
                </div>
              </EmptyState>
            ) : (
              <div className="space-y-5">
                {incomingOffers.map((offer, index) => (
                  <motion.div
                    key={offer.request.id}
                    initial={reduce ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: reduce ? 0 : index * 0.08 }}
                  >
                    <IncomingRequestCard offer={offer} />
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </HelperShell>
  );
}

function HistoryCard({
  request,
  index,
  reduce,
}: {
  request: ServiceRequest;
  index: number;
  reduce: boolean;
}) {
  const customer = getCustomer(request.customerId);
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: reduce ? 0 : index * 0.05 }}
      className="rounded-3xl border border-border bg-card p-4 shadow-card"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent/15">
          <ServiceIcon type={request.serviceType} className="size-5 text-accent" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-card-foreground">
              {getService(request.serviceType).name}
            </p>
            <StatusBadge status={request.status} />
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5" aria-hidden="true" />
            {request.pickupLocation.label} · {customer.name}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>Problem: {request.problemType ?? "Not specified"}</span>
            {request.distanceKm ? <span>{request.distanceKm} km</span> : null}
            {request.rating ? <span>Rated {request.rating} ★</span> : null}
            {request.status === "COMPLETED" ? (
              <span className="font-bold text-success">
                Earned ₹{(request.helperEarning ?? 0).toLocaleString("en-IN")}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function EmptyState({
  icon,
  title,
  body,
  children,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-4xl border border-border bg-card p-8 text-center shadow-card">
      <span className="mx-auto flex size-14 items-center justify-center rounded-3xl bg-secondary">
        {icon}
      </span>
      <h2 className="mt-4 font-display text-lg font-bold">{title}</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      {children}
    </div>
  );
}
