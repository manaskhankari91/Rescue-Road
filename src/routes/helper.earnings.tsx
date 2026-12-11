import { createFileRoute } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { CalendarDays, Clock, TrendingUp, Wallet } from "lucide-react";
import { useState } from "react";

import { EarningsChart } from "@/components/helper/EarningsChart";
import { HelperShell } from "@/components/layout/HelperShell";
import { StatCard } from "@/components/helper/StatCard";
import { SectionHeading } from "@/components/layout/AppShell";
import { ServiceIcon } from "@/components/rescue/service-icons";
import { SegmentedTabs } from "@/components/helper/SegmentedTabs";
import { EARNINGS_SERIES, HELPER_EARNINGS, HELPER_TODAY_STATS, getService } from "@/data/mock";
import { useRescue } from "@/lib/rescue-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/helper/earnings")({
  head: () => ({
    meta: [
      { title: "Earnings — RescueRoad Helper" },
      {
        name: "description",
        content:
          "Review your RescueRoad earnings for today, this week and this month, plus a breakdown of recently completed roadside jobs.",
      },
      { property: "og:title", content: "Earnings — RescueRoad Helper" },
      {
        property: "og:description",
        content: "Demo earnings summary and recent completed jobs for RescueRoad helpers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HelperEarnings,
});

type Period = "today" | "week" | "month";

const PERIOD_LABEL: Record<Period, string> = {
  today: "Today",
  week: "This week",
  month: "This month",
};

function HelperEarnings() {
  const reduce = useReducedMotion();
  const [period, setPeriod] = useState<Period>("today");
  const { helperEarningsToday, helperCompletedJobs, paymentFor } = useRescue();
  const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

  const totals: Record<Period, number> = {
    today: helperEarningsToday,
    week: HELPER_EARNINGS.week + (helperEarningsToday - HELPER_EARNINGS.today),
    month: HELPER_EARNINGS.month + (helperEarningsToday - HELPER_EARNINGS.today),
  };
  const jobsCount: Record<Period, number> = {
    today: HELPER_TODAY_STATS.completed + helperCompletedJobs.length,
    week: 71 + helperCompletedJobs.length,
    month: 284 + helperCompletedJobs.length,
  };
  const total = totals[period];
  const jobs = jobsCount[period];
  const perJob = jobs > 0 ? Math.round(total / jobs) : 0;

  const sessionJobs = helperCompletedJobs.map((request) => {
    const payment = paymentFor(request.id);
    const paid = payment?.paymentStatus === "PAID" || payment?.paymentStatus === "PAID_CASH";
    return {
      id: request.id,
      service: request.serviceType,
      label: request.problemType ?? "Roadside assistance",
      amount: request.helperEarning ?? 0,
      when: "Just now",
      status: paid
        ? payment?.paymentStatus === "PAID_CASH"
          ? "Paid in cash"
          : "Paid"
        : payment?.paymentStatus === "FAILED"
          ? "Payment failed"
          : "Awaiting payment",
      paid,
    };
  });
  const recent: {
    id: string;
    service: (typeof helperCompletedJobs)[number]["serviceType"];
    label: string;
    amount: number;
    when: string;
    status?: string;
    paid?: boolean;
  }[] = [...sessionJobs, ...HELPER_EARNINGS.recent];

  return (
    <HelperShell>
      <SectionHeading
        title="Earnings"
        description="Demo figures for the RescueRoad helper experience."
      />

      <SegmentedTabs
        ariaLabel="Earnings period"
        value={period}
        onChange={setPeriod}
        options={(Object.keys(PERIOD_LABEL) as Period[]).map((value) => ({
          value,
          label: PERIOD_LABEL[value],
        }))}
      />

      <motion.section
        key={period}
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-hero mt-4 rounded-4xl p-6 shadow-lift"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-surface-foreground/60">
          {PERIOD_LABEL[period]} earnings
        </p>
        <p className="mt-2 font-display text-4xl font-bold text-surface-foreground">
          {rupees(total)}
        </p>
        <p className="mt-1 text-sm text-surface-foreground/75">
          {jobs} jobs completed · {rupees(perJob)} average per job
        </p>
      </motion.section>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4">
        <StatCard index={0} icon={Wallet} label="Today" value={rupees(totals.today)} />
        <StatCard index={1} icon={CalendarDays} label="This week" value={rupees(totals.week)} />
        <StatCard index={2} icon={TrendingUp} label="This month" value={rupees(totals.month)} />
        <StatCard
          index={3}
          icon={Clock}
          label="Pending payout"
          value={rupees(HELPER_EARNINGS.payoutPending)}
          hint="Settles next Monday"
        />
      </div>

      <EarningsChart data={EARNINGS_SERIES} className="mt-4" />

      <section className="mt-8">
        <SectionHeading title="Recent jobs" description="Completed roadside assistance payouts." />
        <div className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card shadow-card">
          {recent.map((job, index) => (
            <motion.div
              key={job.id}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: reduce ? 0 : index * 0.05 }}
              className={cn("flex items-center gap-4 p-4")}
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent/15">
                <ServiceIcon type={job.service} className="size-5 text-accent" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-card-foreground">
                  {getService(job.service).name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {job.label} · {job.when}
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-base font-bold tabular-nums">
                  {rupees(job.amount)}
                </p>
                {job.status ? (
                  <p
                    className={cn(
                      "text-[11px] font-bold",
                      job.paid ? "text-success" : "text-warning-foreground",
                    )}
                  >
                    {job.status}
                  </p>
                ) : null}
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </HelperShell>
  );
}
