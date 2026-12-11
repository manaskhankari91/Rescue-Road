import { Link, useRouterState } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { Clock, Home, LifeBuoy, ListChecks, User } from "lucide-react";
import type { ReactNode } from "react";

import { LocationPill } from "@/components/layout/LocationPill";
import { RoleSwitcher } from "@/components/layout/RoleSwitcher";
import { ActiveRequestBanner } from "@/components/rescue/ActiveRequestBanner";
import { useRescue } from "@/lib/rescue-store";
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";
import { RequirePermission } from "@/components/layout/AccessDenied";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/requests", label: "Requests", icon: ListChecks },
  { to: "/history", label: "History", icon: Clock },
  { to: "/profile", label: "Profile", icon: User },
] as const;

function Brand() {
  return (
    <Link to="/" className="focus-ring flex items-center gap-2 rounded-full">
      <span className="gradient-accent flex size-9 items-center justify-center rounded-2xl shadow-glow">
        <LifeBuoy className="size-5 text-accent-foreground" aria-hidden="true" />
      </span>
      <span className="font-display text-lg font-bold tracking-tight text-surface-foreground">
        Rescue<span className="text-accent">Road</span>
      </span>
    </Link>
  );
}

function Avatar() {
  const { user } = useRescue();
  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  return (
    <Link
      to="/profile"
      aria-label="Your profile"
      className="focus-ring flex size-10 items-center justify-center rounded-full border border-surface-foreground/20 bg-surface-foreground/10 text-sm font-bold text-surface-foreground transition-colors hover:bg-surface-foreground/20"
    >
      {initials}
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className="min-h-screen bg-background">
      <header className="gradient-hero sticky top-0 z-40 border-b border-surface-foreground/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Brand />
          <div className="flex items-center gap-2">
            <RoleSwitcher className="hidden sm:flex" />
            <LocationPill className="hidden sm:flex" />
            <Avatar />
          </div>
        </div>
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 pb-3 sm:hidden">
          <LocationPill className="w-full max-w-none" />
          <RoleSwitcher />
        </div>

        <nav className="mx-auto hidden max-w-5xl items-center gap-1 px-6 pb-3 md:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.to;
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
              </Link>
            );
          })}
        </nav>
      </header>

      {pathname === "/track" ? null : <ActiveRequestBanner />}


      <motion.main
        key={pathname}
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-5xl px-4 pb-28 pt-5 sm:px-6 md:pb-16 md:pt-8"
      >
        <RequirePermission
          permission="request:view-own"
          title="Access restricted"
          description="The customer app is only available to customer accounts."
        >
          <ErrorBoundary label="this page">{children}</ErrorBoundary>
        </RequirePermission>
      </motion.main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur md:hidden"
      >
        <div className="mx-auto flex max-w-lg items-stretch justify-between px-2 py-1.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "focus-ring flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-2 text-[11px] font-semibold transition-colors",
                  active ? "text-accent-foreground" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-xl transition-colors",
                    active ? "bg-accent/20 text-accent-foreground" : "text-muted-foreground",
                  )}
                >
                  <item.icon className="size-5" aria-hidden="true" />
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

export function SectionHeading({
  title,
  action,
  description,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold text-foreground sm:text-xl">{title}</h2>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
