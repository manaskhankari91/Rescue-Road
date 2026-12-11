import { motion, useReducedMotion } from "motion/react";
import { LifeBuoy } from "lucide-react";

export function SearchRadar({ radiusKm = 5 }: { radiusKm?: number }) {
  const reduce = useReducedMotion();

  return (
    <div className="relative mx-auto flex size-56 items-center justify-center sm:size-64">
      {[0, 1, 2].map((ring) => (
        <motion.span
          key={ring}
          className="absolute rounded-full border border-accent/40"
          initial={{ width: "28%", height: "28%", opacity: 0.7 }}
          animate={
            reduce
              ? { width: "100%", height: "100%", opacity: 0.25 }
              : { width: ["28%", "100%"], height: ["28%", "100%"], opacity: [0.7, 0] }
          }
          transition={
            reduce
              ? { duration: 0 }
              : { duration: 2.6, repeat: Infinity, delay: ring * 0.85, ease: "easeOut" }
          }
          aria-hidden="true"
        />
      ))}
      <span
        className="absolute size-32 rounded-full sm:size-36"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--accent) 25%, transparent), transparent 70%)",
        }}
        aria-hidden="true"
      />
      <motion.span
        className="gradient-accent relative flex size-16 items-center justify-center rounded-3xl shadow-glow"
        {...(reduce
          ? {}
          : {
              animate: { scale: [1, 1.06, 1] },
              transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const },
            })}
      >
        <LifeBuoy className="size-8 text-accent-foreground" aria-hidden="true" />
      </motion.span>
      <span className="absolute -bottom-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground shadow-card">
        Searching within {radiusKm} km
      </span>
    </div>
  );
}
