import { motion, useReducedMotion } from "motion/react";
import { Clock, Check } from "lucide-react";

import { ServiceIcon } from "@/components/rescue/service-icons";
import { cn } from "@/lib/utils";
import type { ServiceDefinition } from "@/types/rescue";

interface ServiceCardProps {
  service: ServiceDefinition;
  selected?: boolean;
  index?: number;
  /** Admin deactivated this service — it can be seen but not requested. */
  unavailable?: boolean;
  onSelect: (service: ServiceDefinition) => void;
}

export function ServiceCard({
  service,
  selected = false,
  index = 0,
  unavailable = false,
  onSelect,
}: ServiceCardProps) {
  const reduce = useReducedMotion();

  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      disabled={unavailable}
      aria-disabled={unavailable}
      onClick={() => {
        if (!unavailable) onSelect(service);
      }}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: reduce ? 0 : index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      {...(reduce || unavailable ? {} : { whileHover: { y: -4 }, whileTap: { scale: 0.975 } })}
      className={cn(
        "focus-ring group relative flex min-h-[168px] w-full flex-col justify-between overflow-hidden rounded-3xl border p-5 text-left transition-colors",
        selected
          ? "border-accent bg-accent/10 shadow-lift"
          : "border-border bg-card shadow-card hover:border-accent/50",
        unavailable && "cursor-not-allowed opacity-60 hover:border-border",
      )}
    >
      <div className="flex items-start justify-between">
        <span
          className={cn(
            "flex size-12 items-center justify-center rounded-2xl transition-colors",
            selected ? "gradient-accent" : "bg-secondary",
          )}
        >
          <ServiceIcon
            type={service.type}
            className={selected ? "size-6 text-accent-foreground" : "size-6 text-accent"}
          />
        </span>
        {selected ? (
          <motion.span
            initial={reduce ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex size-6 items-center justify-center rounded-full bg-accent text-accent-foreground"
          >
            <Check className="size-4" aria-hidden="true" />
            <span className="sr-only">Selected</span>
          </motion.span>
        ) : null}
      </div>

      <div className="mt-4 space-y-1">
        <h3 className="text-base font-semibold text-card-foreground">{service.name}</h3>
        <p className="text-sm text-muted-foreground">{service.tagline}</p>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <Clock className="size-3.5 text-accent" aria-hidden="true" />
        <span>{unavailable ? "Currently unavailable" : service.eta}</span>
      </div>
    </motion.button>
  );
}
