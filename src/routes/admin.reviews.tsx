import { createFileRoute } from "@tanstack/react-router";
import { EyeOff, Eye, Star } from "lucide-react";
import { useState } from "react";

import { AdminPageHeading, EmptyState } from "@/components/layout/AdminShell";
import { AdminButton, ConfirmAction, Panel, Pill } from "@/components/admin/AdminUI";
import { SegmentedTabs } from "@/components/helper/SegmentedTabs";
import { HELPER_REVIEWS, getHelper } from "@/data/mock";
import { useRescue } from "@/lib/rescue-store";
import type { HelperReview } from "@/types/rescue";

type Filter = "all" | "low" | "hidden";

export const Route = createFileRoute("/admin/reviews")({
  head: () => ({
    meta: [
      { title: "Review Moderation — RescueRoad Admin" },
      {
        name: "description",
        content: "Moderate customer reviews, monitor low ratings and hide abusive feedback.",
      },
      { property: "og:title", content: "Review Moderation — RescueRoad Admin" },
      { property: "og:description", content: "Ratings and review moderation for RescueRoad." },
    ],
  }),
  component: AdminReviews,
});

function AdminReviews() {
  const { ratings, hiddenReviewIds, toggleReviewHidden } = useRescue();
  const [filter, setFilter] = useState<Filter>("all");

  // Session ratings become reviews alongside the shipped mock reviews.
  const sessionReviews: HelperReview[] = ratings
    .filter((rating) => rating.toUserId.startsWith("helper"))
    .map((rating) => ({
      id: rating.id,
      helperId: rating.toUserId,
      author: "You",
      rating: rating.rating,
      comment: rating.comment || rating.tags.join(", ") || "No comment",
      when: new Date(rating.createdAt).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    }));

  const all = [...sessionReviews, ...HELPER_REVIEWS];
  const rows = all.filter((review) => {
    if (filter === "hidden") return hiddenReviewIds.includes(review.id);
    if (filter === "low") return review.rating <= 3;
    return true;
  });

  const average = all.length
    ? all.reduce((sum, review) => sum + review.rating, 0) / all.length
    : 0;

  return (
    <div>
      <AdminPageHeading
        title="Reviews"
        description="Hidden reviews stay on record — nothing is permanently deleted."
        action={
          <Pill tone="accent">
            <Star className="size-3.5" aria-hidden="true" />
            {average.toFixed(1)} average
          </Pill>
        }
      />

      <SegmentedTabs
        className="mb-4"
        ariaLabel="Filter reviews"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "All" },
          { value: "low", label: "Low ratings" },
          { value: "hidden", label: "Hidden" },
        ]}
      />

      {rows.length === 0 ? (
        <EmptyState title="No reviews in this view" hint="Ratings appear here as jobs complete." />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {rows.map((review) => {
            const hidden = hiddenReviewIds.includes(review.id);
            return (
              <Panel key={review.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-card-foreground">
                      {getHelper(review.helperId)?.name ?? review.helperId}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {review.author} · {review.when}
                    </p>
                  </div>
                  <Pill tone={review.rating <= 3 ? "warning" : "success"}>
                    <Star className="size-3.5" aria-hidden="true" />
                    {review.rating.toFixed(1)}
                  </Pill>
                </div>
                <p
                  className={
                    hidden
                      ? "mt-3 text-sm italic text-muted-foreground line-through"
                      : "mt-3 text-sm text-card-foreground"
                  }
                >
                  {review.comment}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  {hidden ? (
                    <AdminButton onClick={() => toggleReviewHidden(review.id)}>
                      <Eye className="size-3.5" aria-hidden="true" /> Restore
                    </AdminButton>
                  ) : (
                    <ConfirmAction
                      tone="ghost"
                      label={
                        <>
                          <EyeOff className="size-3.5" aria-hidden="true" /> Hide review
                        </>
                      }
                      title="Hide this review?"
                      description="The review stays on record for audit but is hidden from the provider's public profile."
                      confirmLabel="Hide review"
                      onConfirm={() => toggleReviewHidden(review.id)}
                    />
                  )}
                  {hidden ? <Pill tone="danger">Hidden from profile</Pill> : null}
                </div>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
