import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bell, BellRing, CheckCircle2, Inbox, ShieldCheck, Star, Wallet } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useRescue } from "@/lib/rescue-store";
import { cn } from "@/lib/utils";
import type { HelperNotification } from "@/types/rescue";

const ICONS: Record<HelperNotification["kind"], typeof Bell> = {
  request: Inbox,
  earning: Wallet,
  rating: Star,
  account: ShieldCheck,
};

/** Mock notification centre for the helper app (no push permissions). */
export function NotificationBell({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const { notifications, unreadNotifications, markNotificationsRead } = useRescue();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Notifications${unreadNotifications ? ` (${unreadNotifications} unread)` : ""}`}
        className={cn(
          "focus-ring relative flex size-10 items-center justify-center rounded-full border border-surface-foreground/20 bg-surface-foreground/10 text-surface-foreground transition-colors hover:bg-surface-foreground/20",
          className,
        )}
      >
        {unreadNotifications > 0 ? (
          <BellRing className="size-5" aria-hidden="true" />
        ) : (
          <Bell className="size-5" aria-hidden="true" />
        )}
        {unreadNotifications > 0 ? (
          <span className="gradient-accent absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full text-[9px] font-bold text-accent-foreground">
            {unreadNotifications}
          </span>
        ) : null}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle>Notifications</DialogTitle>
            <DialogDescription>Updates about requests, earnings and your account.</DialogDescription>
          </DialogHeader>

          <div className="max-h-80 space-y-2 overflow-y-auto">
            <AnimatePresence initial={false}>
              {notifications.map((notification, index) => {
                const Icon = ICONS[notification.kind];
                return (
                  <motion.div
                    key={notification.id}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: reduce ? 0 : index * 0.04 }}
                    className={cn(
                      "flex gap-3 rounded-2xl border p-3",
                      notification.read
                        ? "border-border bg-card"
                        : "border-accent/40 bg-accent/10",
                    )}
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-secondary">
                      <Icon className="size-4 text-accent" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-sm font-bold">
                        {notification.title}
                        {notification.read ? null : (
                          <span className="size-2 rounded-full bg-accent" aria-label="Unread" />
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{notification.body}</p>
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                        {notification.when}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <Button
            variant="secondary"
            onClick={markNotificationsRead}
            disabled={unreadNotifications === 0}
            className="h-11 rounded-2xl font-semibold"
          >
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Mark all as read
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
