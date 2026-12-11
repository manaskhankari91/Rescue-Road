import { Inbox, WifiOff, ServerCrash, RotateCcw, SearchX } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Standard empty state used by every list across the three roles. */
export function EmptyBlock({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: {
  icon?: typeof Inbox;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-dashed border-border bg-card/60 p-8 text-center",
        className,
      )}
    >
      <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-secondary">
        <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
      </span>
      <p className="mt-3 font-display text-base font-bold">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function NoResultsBlock({ onClear }: { onClear?: () => void }) {
  return (
    <EmptyBlock
      icon={SearchX}
      title="No results found"
      description="Try a different search term or clear the current filters."
      {...(onClear
        ? {
            action: (
              <Button variant="secondary" className="h-10 rounded-xl font-semibold" onClick={onClear}>
                Clear filters
              </Button>
            ),
          }
        : {})}
    />
  );
}

/** Generic card skeleton — used for helper cards, offers and profiles. */
export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-card" aria-hidden="true">
      <div className="flex items-center gap-3">
        <Skeleton className="size-11 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-1/3" />
          <Skeleton className="h-3 w-1/4" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        {Array.from({ length: lines }).map((_, index) => (
          <Skeleton key={index} className="h-3 w-full" />
        ))}
      </div>
    </div>
  );
}

/** Table skeleton for the admin screens. */
export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-3 rounded-2xl bg-secondary/60 p-3">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className="h-3 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function ListLoading({ count = 2 }: { count?: number }) {
  return (
    <div className="grid gap-3" role="status" aria-label="Loading">
      {Array.from({ length: count }).map((_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  );
}

/** Simulated connectivity / server problem states (demo only). */
export function ConnectionState({
  variant,
  onRetry,
}: {
  variant: "offline" | "error" | "unavailable";
  onRetry?: () => void;
}) {
  const map = {
    offline: {
      icon: WifiOff,
      title: "Connection lost",
      description: "We're trying to reconnect.",
    },
    error: {
      icon: RotateCcw,
      title: "Temporary error",
      description: "Something went wrong. Please try again.",
    },
    unavailable: {
      icon: ServerCrash,
      title: "RescueRoad is temporarily unavailable",
      description: "Our service is briefly offline. Please try again in a moment.",
    },
  } as const;
  const state = map[variant];
  return (
    <EmptyBlock
      icon={state.icon}
      title={state.title}
      description={state.description}
      {...(onRetry
        ? {
            action: (
              <Button className="h-11 rounded-2xl font-semibold" onClick={onRetry}>
                Retry
              </Button>
            ),
          }
        : {})}
    />
  );
}
