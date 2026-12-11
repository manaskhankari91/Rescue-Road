import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BarChart3,
  Bell,
  CreditCard,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Search,
  Settings,
  Siren,
  Star,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { RoleSwitcher } from "@/components/layout/RoleSwitcher";
import { getHelper } from "@/data/mock";
import { requestCode } from "@/data/admin-mock";
import { useRescue } from "@/lib/rescue-store";
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/live", label: "Live Requests", icon: Siren },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/providers", label: "Providers", icon: Wrench },
  { to: "/admin/services", label: "Services", icon: LifeBuoy },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/reviews", label: "Reviews", icon: Star },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", icon: Settings },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { incomingOffers, requests } = useRescue();
  const liveCount = requests.filter(
    (req) => req.status !== "COMPLETED" && req.status !== "CANCELLED",
  ).length;

  return (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.to;
        const badge = item.to === "/admin/live" ? liveCount : 0;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={cn(
              "focus-ring flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-colors",
              active
                ? "bg-surface-foreground/15 text-surface-foreground"
                : "text-surface-foreground/65 hover:bg-surface-foreground/10 hover:text-surface-foreground",
            )}
          >
            <item.icon className="size-4" aria-hidden="true" />
            <span className="flex-1">{item.label}</span>
            {badge > 0 ? (
              <span className="gradient-accent rounded-full px-2 py-0.5 text-[10px] font-bold text-accent-foreground">
                {badge}
              </span>
            ) : null}
            {item.to === "/admin/live" && incomingOffers.length > 0 ? null : null}
          </Link>
        );
      })}
    </nav>
  );
}

/** Global search across requests, providers, customers and transactions. */
function GlobalSearch() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { requests, customers, payments, providerStatuses } = useRescue();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return null;
    const matchedRequests = requests
      .filter(
        (req) =>
          requestCode(req.id).toLowerCase().includes(q) ||
          req.id.toLowerCase().includes(q) ||
          req.pickupLocation.label.toLowerCase().includes(q),
      )
      .slice(0, 4);
    const providers = Object.keys(providerStatuses)
      .map((id) => getHelper(id))
      .filter((h): h is NonNullable<typeof h> => Boolean(h))
      .filter((h) => h.name.toLowerCase().includes(q))
      .slice(0, 4);
    const people = customers
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.replace(/\s/g, "").includes(q.replace(/\s/g, "")),
      )
      .slice(0, 4);
    const transactions = payments
      .filter((p) => (p.transactionId ?? "").toLowerCase().includes(q))
      .slice(0, 4);
    return { matchedRequests, providers, people, transactions };
  }, [query, requests, customers, payments, providerStatuses]);

  const empty =
    results !== null &&
    results.matchedRequests.length === 0 &&
    results.providers.length === 0 &&
    results.people.length === 0 &&
    results.transactions.length === 0;

  return (
    <div className="relative w-full max-w-md">
      <label className="sr-only" htmlFor="admin-search">
        Search RescueRoad
      </label>
      <div className="flex items-center gap-2 rounded-full border border-surface-foreground/20 bg-surface-foreground/10 px-3 py-2">
        <Search className="size-4 text-surface-foreground/60" aria-hidden="true" />
        <input
          id="admin-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search requests, providers, customers…"
          className="w-full bg-transparent text-sm text-surface-foreground placeholder:text-surface-foreground/50 focus:outline-none"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setQuery("")}
            className="focus-ring rounded-full p-1 text-surface-foreground/60"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {results ? (
        <div className="absolute inset-x-0 top-12 z-50 max-h-80 overflow-y-auto rounded-3xl border border-border bg-card p-2 shadow-card">
          {empty ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">No matching results.</p>
          ) : null}
          {results.matchedRequests.length ? (
            <ResultGroup title="Requests">
              {results.matchedRequests.map((req) => (
                <ResultRow
                  key={req.id}
                  label={requestCode(req.id)}
                  hint={req.pickupLocation.label}
                  onSelect={() => {
                    setQuery("");
                    navigate({ to: "/admin/live", search: { request: req.id } });
                  }}
                />
              ))}
            </ResultGroup>
          ) : null}
          {results.providers.length ? (
            <ResultGroup title="Providers">
              {results.providers.map((provider) => (
                <ResultRow
                  key={provider.id}
                  label={provider.name}
                  hint={provider.serviceDetails}
                  onSelect={() => {
                    setQuery("");
                    navigate({ to: "/admin/providers", search: { provider: provider.id } });
                  }}
                />
              ))}
            </ResultGroup>
          ) : null}
          {results.people.length ? (
            <ResultGroup title="Customers">
              {results.people.map((customer) => (
                <ResultRow
                  key={customer.id}
                  label={customer.name}
                  hint={customer.email}
                  onSelect={() => {
                    setQuery("");
                    navigate({ to: "/admin/customers", search: { customer: customer.id } });
                  }}
                />
              ))}
            </ResultGroup>
          ) : null}
          {results.transactions.length ? (
            <ResultGroup title="Transactions">
              {results.transactions.map((payment) => (
                <ResultRow
                  key={payment.id}
                  label={payment.transactionId ?? payment.id}
                  hint={`₹${payment.amount.toLocaleString("en-IN")}`}
                  onSelect={() => {
                    setQuery("");
                    navigate({ to: "/admin/payments" });
                  }}
                />
              ))}
            </ResultGroup>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function ResultGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="py-1">
      <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      {children}
    </div>
  );
}

function ResultRow({
  label,
  hint,
  onSelect,
}: {
  label: string;
  hint?: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="focus-ring flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2 text-left transition-colors hover:bg-secondary"
    >
      <span className="text-sm font-semibold text-card-foreground">{label}</span>
      {hint ? <span className="truncate text-xs text-muted-foreground">{hint}</span> : null}
    </button>
  );
}

function AdminNotificationBell() {
  const [open, setOpen] = useState(false);
  const { adminNotifications, unreadAdminNotifications, markAdminNotificationsRead } = useRescue();

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Notifications (${unreadAdminNotifications} unread)`}
        onClick={() => {
          setOpen((prev) => !prev);
          if (!open) markAdminNotificationsRead();
        }}
        className="focus-ring relative flex size-10 items-center justify-center rounded-full border border-surface-foreground/20 bg-surface-foreground/10 text-surface-foreground"
      >
        <Bell className="size-4.5" aria-hidden="true" />
        {unreadAdminNotifications > 0 ? (
          <span className="gradient-accent absolute -right-0.5 -top-0.5 flex size-4.5 items-center justify-center rounded-full text-[10px] font-bold text-accent-foreground">
            {unreadAdminNotifications}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-12 z-50 w-80 rounded-3xl border border-border bg-card p-2 shadow-card">
          {adminNotifications.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">No notifications.</p>
          ) : (
            adminNotifications.map((notification) => (
              <div key={notification.id} className="rounded-2xl px-3 py-2.5">
                <p className="text-sm font-bold text-card-foreground">{notification.title}</p>
                <p className="text-xs text-muted-foreground">{notification.body}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{notification.when}</p>
              </div>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [drawer, setDrawer] = useState(false);
  const { adminUser } = useRescue();

  return (
    <div className="min-h-screen bg-background">
      <header className="gradient-hero sticky top-0 z-40 border-b border-surface-foreground/10">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setDrawer(true)}
            className="focus-ring flex size-10 items-center justify-center rounded-full border border-surface-foreground/20 bg-surface-foreground/10 text-surface-foreground lg:hidden"
          >
            <Menu className="size-4.5" aria-hidden="true" />
          </button>

          <Link to="/admin" className="focus-ring flex items-center gap-2 rounded-full">
            <span className="gradient-accent flex size-9 items-center justify-center rounded-2xl shadow-glow">
              <LifeBuoy className="size-5 text-accent-foreground" aria-hidden="true" />
            </span>
            <span className="hidden font-display text-lg font-bold tracking-tight text-surface-foreground sm:inline">
              Rescue<span className="text-accent">Road</span>
              <span className="ml-2 rounded-full border border-surface-foreground/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-surface-foreground/70">
                Admin
              </span>
            </span>
          </Link>

          <div className="ml-auto hidden flex-1 justify-center md:flex">
            <GlobalSearch />
          </div>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <span className="hidden rounded-full border border-surface-foreground/20 px-3 py-1.5 text-xs font-bold text-surface-foreground/80 xl:inline">
              Viewing as: Admin
            </span>
            <RoleSwitcher className="hidden sm:inline-flex" />
            <AdminNotificationBell />
            <span
              className="flex size-10 items-center justify-center rounded-full border border-surface-foreground/20 bg-surface-foreground/10 text-sm font-bold text-surface-foreground"
              aria-hidden="true"
            >
              RA
            </span>
          </div>
        </div>

        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-4 pb-3 sm:px-6 md:hidden">
          <GlobalSearch />
          <RoleSwitcher className="w-full justify-center sm:hidden" />
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px] gap-6 px-4 py-6 sm:px-6">
        <aside className="sticky top-24 hidden h-fit w-60 shrink-0 rounded-3xl border border-border bg-surface p-3 lg:block">
          <div className="px-3 pb-3">
            <p className="text-sm font-bold text-surface-foreground">{adminUser.name}</p>
            <p className="text-xs text-surface-foreground/60">Platform Administrator</p>
          </div>
          <NavLinks />
        </aside>

        <motion.main
          key={pathname}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 flex-1 pb-16"
        >
          <ErrorBoundary label="this section">{children}</ErrorBoundary>

        </motion.main>
      </div>

      <AnimatePresence>
        {drawer ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-foreground/50 lg:hidden"
            onClick={() => setDrawer(false)}
          >
            <motion.div
              initial={reduce ? false : { x: -280 }}
              animate={{ x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: -280 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="gradient-hero h-full w-72 max-w-[85%] p-4"
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="font-display text-base font-bold text-surface-foreground">
                  Admin menu
                </p>
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={() => setDrawer(false)}
                  className="focus-ring rounded-full p-2 text-surface-foreground/70"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <NavLinks onNavigate={() => setDrawer(false)} />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function AdminPageHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card/60 p-10 text-center">
      <p className="text-sm font-bold text-card-foreground">{title}</p>
      {hint ? <p className="mt-1 text-sm text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
