import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BriefcaseBusiness, Inbox, LayoutDashboard, LifeBuoy, User, Wallet } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { toast } from "sonner";

import { NotificationBell } from "@/components/helper/NotificationBell";
import { RoleSwitcher } from "@/components/layout/RoleSwitcher";
import { IncomingRequestCard } from "@/components/helper/IncomingRequestCard";
import { StatusBadge } from "@/components/rescue/StatusBadge";
import { getService } from "@/data/mock";
import { useRescue } from "@/lib/rescue-store";
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";
import { RequirePermission } from "@/components/layout/AccessDenied";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/helper", label: "Home", icon: LayoutDashboard },
  { to: "/helper/requests", label: "Requests", icon: Inbox },
  { to: "/helper/job", label: "Active Job", icon: BriefcaseBusiness },
  { to: "/helper/earnings", label: "Earnings", icon: Wallet },
  { to: "/helper/profile", label: "Profile", icon: User },
] as const;

/** Routes that render their own incoming-request UI, so the shell stays quiet. */
const OWNS_OFFER_UI = ["/helper/requests", "/helper/job"];

export function HelperShell({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { helper, helperOnline, incomingOffers, helperActiveJob } = useRescue();
  const seen = useRef<string[]>([]);

  useEffect(() => {
    incomingOffers.forEach((offer) => {
      if (seen.current.includes(offer.request.id)) return;
      seen.current = [...seen.current, offer.request.id];
      toast("New assistance request", {
        description: `${getService(offer.request.serviceType).name} needed ${offer.distanceKm} km away.`,
      });
    });
  }, [incomingOffers]);

  const topOffer = incomingOffers[0];
  const showOverlay = Boolean(topOffer) && !helperActiveJob && !OWNS_OFFER_UI.includes(pathname);

  return (
    <div className="min-h-screen bg-background">
      <header className="gradient-hero sticky top-0 z-40 border-b border-surface-foreground/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/helper" className="focus-ring flex items-center gap-2 rounded-full">
            <span className="gradient-accent flex size-9 items-center justify-center rounded-2xl shadow-glow">
              <LifeBuoy className="size-5 text-accent-foreground" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-surface-foreground">
              Rescue<span className="text-accent">Road</span>
              <span className="ml-2 rounded-full border border-surface-foreground/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-surface-foreground/70">
                Helper
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <RoleSwitcher className="hidden sm:inline-flex" />
            <NotificationBell />
            <span
              className={cn(
                "flex size-10 items-center justify-center rounded-full border text-sm font-bold text-surface-foreground",
                helperOnline
                  ? "border-success/60 bg-success/20"
                  : "border-surface-foreground/20 bg-surface-foreground/10",
              )}
              aria-hidden="true"
            >
              {helper.name
                .split(" ")
                .slice(0, 2)
                .map((part) => part[0])
                .join("")}
            </span>
          </div>
        </div>

        <div className="mx-auto max-w-5xl px-4 pb-3 sm:hidden">
          <RoleSwitcher className="w-full justify-center" />
        </div>

        <nav className="mx-auto hidden max-w-5xl items-center gap-1 px-6 pb-3 md:flex" aria-label="Helper">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.to;
            const badge = item.to === "/helper/requests" ? incomingOffers.length : 0;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "focus-ring relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-surface-foreground/15 text-surface-foreground"
                    : "text-surface-foreground/65 hover:text-surface-foreground",
                )}
              >
                <item.icon className="size-4" aria-hidden="true" />
                {item.label}
                {badge > 0 ? (
                  <span className="gradient-accent ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold text-accent-foreground">
                    {badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </header>

      {helperActiveJob ? (
        <Link
          to="/helper/job"
          className="focus-ring block border-b border-border bg-accent/12 transition-colors hover:bg-accent/20"
        >
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <span className="relative flex size-2.5">
                <span className="pulse-ring absolute inline-flex size-2.5 rounded-full bg-accent" />
                <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
              </span>
              Active job · {getService(helperActiveJob.serviceType).name}
            </span>
            <StatusBadge status={helperActiveJob.status} />
          </div>
        </Link>
      ) : null}

      <motion.main
        key={pathname}
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-5xl px-4 pb-32 pt-5 sm:px-6 md:pb-16 md:pt-8"
      >
        <RequirePermission
          permission="job:view-matching"
          title="Access restricted"
          description="The helper dashboard is only available to service provider accounts."
        >
          <ErrorBoundary label="this page">{children}</ErrorBoundary>
        </RequirePermission>
      </motion.main>

      {/* Impossible-to-miss incoming request, ride-hailing bottom-sheet style. */}
      <AnimatePresence>
        {showOverlay && topOffer ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-[70px] z-50 px-3 md:bottom-6 md:left-auto md:right-6 md:w-[420px] md:px-0"
          >
            <IncomingRequestCard offer={topOffer} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <nav
        aria-label="Helper"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur md:hidden"
      >
        <div className="mx-auto flex max-w-lg items-stretch justify-between px-1 py-1.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.to;
            const badge = item.to === "/helper/requests" ? incomingOffers.length : 0;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "focus-ring flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[10px] font-semibold transition-colors",
                  active ? "text-accent-foreground" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "relative flex size-9 items-center justify-center rounded-xl transition-colors",
                    active ? "bg-accent/20 text-accent-foreground" : "text-muted-foreground",
                  )}
                >
                  <item.icon className="size-5" aria-hidden="true" />
                  {badge > 0 ? (
                    <span className="gradient-accent absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full text-[9px] font-bold text-accent-foreground">
                      {badge}
                    </span>
                  ) : null}
                </span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
