import { motion, useReducedMotion } from "motion/react";
import { Star } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

/** Post-service rating with quick tags + optional comment. */
export function RatingPanel({
  initialRating,
  title = "Rate your experience",
  tags = [],
  onSubmit,
  onSkip,
  className,
}: {
  initialRating?: number | null;
  title?: string;
  /** Quick-select tags, e.g. "Professional", "Fast arrival". */
  tags?: string[];
  onSubmit: (rating: number, feedback: string, tags: string[]) => void;
  onSkip: () => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [rating, setRating] = useState(initialRating ?? 0);
  const [feedback, setFeedback] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  return (
    <section className={cn("rounded-3xl border border-border bg-card p-6 shadow-card", className)}>
      <h3 className="text-center text-base font-bold">{title}</h3>

      <div className="mt-4 flex justify-center gap-2" role="radiogroup" aria-label={title}>
        {[1, 2, 3, 4, 5].map((value) => (
          <motion.button
            key={value}
            type="button"
            role="radio"
            aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
            aria-checked={rating === value}

            onClick={() => setRating(value)}
            {...(reduce ? {} : { whileTap: { scale: 0.88 }, whileHover: { scale: 1.12 } })}
            className="focus-ring rounded-xl p-1"
          >
            <Star
              className={cn(
                "size-9 transition-colors",
                rating >= value ? "fill-accent text-accent" : "text-muted-foreground",
              )}
              aria-hidden="true"
            />
          </motion.button>
        ))}
      </div>

      {tags.length > 0 ? (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {tags.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setSelectedTags((prev) =>
                    prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
                  )
                }
                className={cn(
                  "focus-ring rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                  active
                    ? "gradient-accent border-transparent text-accent-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-secondary",
                )}
              >
                {tag}
              </button>
            );
          })}
        </div>
      ) : null}

      <label className="mt-5 block text-sm font-semibold" htmlFor="rescue-feedback">
        How was your experience?
      </label>
      <Textarea
        id="rescue-feedback"
        value={feedback}
        onChange={(event) => setFeedback(event.target.value)}
        placeholder="Optional feedback for your helper…"
        className="mt-2 min-h-24 rounded-2xl"
      />

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button
          disabled={rating === 0}
          onClick={() => onSubmit(rating, feedback, selectedTags)}
          className="gradient-accent h-12 flex-1 rounded-2xl font-bold text-accent-foreground shadow-glow active:scale-[0.99]"
        >
          Submit Rating
        </Button>
        <Button variant="ghost" onClick={onSkip} className="h-12 rounded-2xl font-semibold sm:w-32">
          Skip
        </Button>
      </div>
    </section>
  );
}
