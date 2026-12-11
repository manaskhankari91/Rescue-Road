import { Star } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import type { HelperReview } from "@/types/rescue";

/** Mock customer reviews for a provider (no real personal information). */
export function HelperReviews({
  reviews,
  rating,
  className,
}: {
  reviews: HelperReview[];
  rating: number;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <section className={cn("rounded-4xl border border-border bg-card p-6 shadow-card", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
          Customer reviews
        </h2>
        <p className="flex items-center gap-1.5 font-display text-lg font-bold">
          <Star className="size-4 fill-accent text-accent" aria-hidden="true" />
          {rating.toFixed(1)}
        </p>
      </div>

      {reviews.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No reviews yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {reviews.slice(0, 5).map((review, index) => (
            <motion.li
              key={review.id}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: reduce ? 0 : index * 0.05 }}
              className="rounded-2xl bg-secondary p-4"
            >
              <p className="flex items-center gap-1" aria-label={`${review.rating} out of 5`}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star
                    key={value}
                    className={cn(
                      "size-3.5",
                      value <= review.rating ? "fill-accent text-accent" : "text-muted-foreground/50",
                    )}
                    aria-hidden="true"
                  />
                ))}
                <span className="ml-1 text-xs font-bold">{review.rating.toFixed(1)}</span>
              </p>
              <p className="mt-2 text-sm text-card-foreground">“{review.comment}”</p>
              <p className="mt-1 text-xs text-muted-foreground">
                — {review.author} · {review.when}
              </p>
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  );
}
