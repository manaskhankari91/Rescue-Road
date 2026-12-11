import { createFileRoute } from "@tanstack/react-router";

import { HelperShell } from "@/components/layout/HelperShell";
import { HelperProfileCard } from "@/components/helper/HelperProfileCard";
import { OnlineToggle } from "@/components/helper/OnlineToggle";
import { HelperReviews } from "@/components/rescue/HelperReviews";
import { ServiceSettings } from "@/components/helper/ServiceSettings";
import { TrustBadges } from "@/components/rescue/TrustBadges";
import { SectionHeading } from "@/components/layout/AppShell";
import { useRescue } from "@/lib/rescue-store";

export const Route = createFileRoute("/helper/profile")({
  head: () => ({
    meta: [
      { title: "Helper profile — RescueRoad" },
      {
        name: "description",
        content:
          "Your RescueRoad helper profile: services offered, equipment, experience, service area, rating and verification status.",
      },
      { property: "og:title", content: "Helper profile — RescueRoad" },
      {
        property: "og:description",
        content: "Services, equipment, experience and verification for a RescueRoad service provider.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HelperProfile,
});

function HelperProfile() {
  const { helper, helperReviews, helperRating } = useRescue();

  return (
    <HelperShell>
      <SectionHeading title="Your profile" description="Details customers see when you accept a job." />
      <HelperProfileCard helper={helper} />
      <TrustBadges helper={helper} className="mt-4" />
      <HelperReviews reviews={helperReviews} rating={helperRating} className="mt-6" />

      <ServiceSettings className="mt-6" />

      <section className="gradient-hero mt-6 rounded-4xl p-5 shadow-lift">
        <OnlineToggle />
      </section>
    </HelperShell>
  );
}
