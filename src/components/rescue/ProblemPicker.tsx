import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export function ProblemPicker({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string | null;
  onChange: (option: string) => void;
}) {
  const reduce = useReducedMotion();

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option, index) => {
        const selected = value === option;
        return (
          <motion.button
            key={option}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option)}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: reduce ? 0 : index * 0.04 }}
            {...(reduce ? {} : { whileTap: { scale: 0.96 } })}
            className={cn(
              "focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors",
              selected
                ? "border-accent bg-accent/15 text-foreground"
                : "border-border bg-card text-muted-foreground hover:border-accent/50 hover:text-foreground",
            )}
          >
            {selected ? <Check className="size-4 text-accent" aria-hidden="true" /> : null}
            {option}
          </motion.button>
        );
      })}
    </div>
  );
}
