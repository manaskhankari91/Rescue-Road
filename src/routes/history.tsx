import { createFileRoute, Link } from "@tanstack/react-router";

import { AppShell, SectionHeading } from "@/components/layout/AppShell";
import { RequestCard } from "@/components/rescue/RequestCard";
import { Button } from "@/components/ui/button";
import { useRescue } from "@/lib/rescue-store";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Request history — RescueRoad" },
      {
        name: "description",
        content:
          "Review every past RescueRoad request: service type, helper, location, fare and the rating you gave.",
      },
      { property: "og:title", content: "Request history — RescueRoad" },
      {
        property: "og:description",
        content: "Every past roadside request with helper, fare and rating details.",
      },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { customerRequests: requests } = useRescue();
  const past = requests.filter((r) => r.status === "COMPLETED" || r.status === "CANCELLED");

  return (
    <AppShell>
      <SectionHeading title="History" description="All your previous roadside requests." />
      {past.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-10 text-center shadow-card">
          <p className="text-base font-semibold">Nothing here yet</p>
          <p className="mt-2 text-sm text-muted-foreground">Completed requests will show up here.</p>
          <Button asChild className="mt-6 h-12 rounded-2xl px-6 font-bold">
            <Link to="/request">Request Assistance</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {past.map((request, index) => (
            <RequestCard key={request.id} request={request} index={index} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
