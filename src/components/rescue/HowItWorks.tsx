import { motion, useReducedMotion } from "motion/react";
import { CreditCard, MapPin, Search, Wrench } from "lucide-react";

const STEPS = [
  {
    icon: Wrench,
    title: "Request help",
    description: "Tell us what's wrong with your vehicle and where you are.",
  },
  {
    icon: Search,
    title: "We find a provider",
    description: "Nearby verified experts receive your request instantly.",
  },
  {
    icon: MapPin,
    title: "Track their arrival",
    description: "Follow your provider's live ETA on the rescue map.",
  },
  {
    icon: CreditCard,
    title: "Get back on the road",
    description: "Service, transparent payment and a quick rating.",
  },
] as const;

export function HowItWorks() {
  const reduce = useReducedMotion();

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((step, index) => (
        <motion.article
          key={step.title}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.35, delay: reduce ? 0 : index * 0.06 }}
          className="rounded-3xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-accent/15 text-accent">
              <step.icon className="size-5" aria-hidden="true" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Step {index + 1}
            </span>
          </div>
          <h3 className="mt-3 text-base font-bold">{step.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>
        </motion.article>
      ))}
    </div>
  );
}
