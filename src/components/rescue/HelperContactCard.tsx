import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, MessageSquare, Phone, Star } from "lucide-react";
import { toast } from "sonner";

import { HelperChat } from "@/components/rescue/HelperChat";
import { Button } from "@/components/ui/button";
import { getService } from "@/data/mock";
import { cn } from "@/lib/utils";
import type { Helper } from "@/types/rescue";
import { useState } from "react";

/** Compact helper identity card with mock Call / Message actions. */
export function HelperContactCard({
  helper,
  requestId,
  className,
}: {
  helper: Helper;
  requestId: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [chatOpen, setChatOpen] = useState(false);
  const initials = helper.name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={cn("rounded-3xl border border-border bg-card p-5 shadow-card", className)}
    >
      <div className="flex items-start gap-4">
        <span
          className="flex size-14 shrink-0 items-center justify-center rounded-3xl bg-secondary text-base font-bold text-secondary-foreground"
          aria-hidden="true"
        >
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-base font-bold text-card-foreground">{helper.name}</h3>
            {helper.verified ? (
              <BadgeCheck className="size-4 shrink-0 text-accent" aria-label="Verified provider" />
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-xs font-semibold text-muted-foreground">
            {helper.serviceTypes.map((type) => getService(type).name).join(" · ")}
          </p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Star className="size-3.5 fill-accent text-accent" aria-hidden="true" />
              {helper.rating.toFixed(1)} · {helper.totalJobs} completed jobs
            </span>
            {helper.verified ? (
              <span className="rounded-full bg-success/15 px-2 py-0.5 font-semibold text-success">
                Verified Provider
              </span>
            ) : null}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button
          variant="secondary"
          className="h-12 rounded-2xl font-semibold"
          onClick={() =>
            toast.success(`Calling ${helper.name}…`, { description: "Simulated call for this demo." })
          }
        >
          <Phone className="size-4" aria-hidden="true" />
          Call
        </Button>
        <Button
          variant="secondary"
          className="h-12 rounded-2xl font-semibold"
          onClick={() => setChatOpen(true)}
        >
          <MessageSquare className="size-4" aria-hidden="true" />
          Message
        </Button>
      </div>

      <HelperChat
        open={chatOpen}
        onOpenChange={setChatOpen}
        requestId={requestId}
        helperName={helper.name}
      />
    </motion.section>
  );
}
