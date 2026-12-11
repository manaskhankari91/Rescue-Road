import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Car, LogOut, Mail, MapPin, Phone, ShieldCheck, UserCog } from "lucide-react";

import { AppShell, SectionHeading } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useRescue } from "@/lib/rescue-store";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — RescueRoad" },
      {
        name: "description",
        content:
          "Manage your RescueRoad account details, saved vehicle, default pickup location and role access.",
      },
      { property: "og:title", content: "Your profile — RescueRoad" },
      {
        property: "og:description",
        content: "Account details, saved vehicle and default pickup location.",
      },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, location, vehicle } = useRescue();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  const rows = [
    { icon: Phone, label: "Phone", value: user.phone },
    { icon: Mail, label: "Email", value: user.email },
    { icon: MapPin, label: "Default location", value: location.label },
    {
      icon: Car,
      label: "Saved vehicle",
      value: vehicle ? `${vehicle.make} ${vehicle.model} · ${vehicle.plate}` : "Not added yet",
    },
    { icon: UserCog, label: "Role", value: user.role },
  ];

  return (
    <AppShell>
      <SectionHeading title="Profile" description="Your RescueRoad account." />

      <section className="gradient-hero relative overflow-hidden rounded-4xl p-6 shadow-lift">
        <div className="gradient-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative flex items-center gap-4">
          <span className="flex size-16 items-center justify-center rounded-3xl bg-surface-foreground/15 text-xl font-bold text-surface-foreground">
            {initials}
          </span>
          <div>
            <h2 className="text-xl font-bold text-surface-foreground">{user.name}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-surface-foreground/70">
              <ShieldCheck className="size-4 text-accent" aria-hidden="true" />
              Verified customer since {new Date(user.createdAt).getFullYear()}
            </p>
          </div>
        </div>
      </section>

      <dl className="mt-6 divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card shadow-card">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-3 p-4">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-secondary">
              <row.icon className="size-4 text-muted-foreground" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {row.label}
              </dt>
              <dd className="truncate text-sm font-semibold capitalize text-card-foreground">
                {row.value}
              </dd>
            </div>
          </div>
        ))}
      </dl>

      <Button
        variant="ghost"
        className="mt-5 h-12 w-full rounded-2xl border border-border font-semibold text-destructive"
        onClick={() => {
          signOut();
          navigate({ to: "/auth" });
        }}
      >
        <LogOut className="size-4" aria-hidden="true" />
        Sign out
      </Button>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Demo mode · shared demo data is preserved when you switch roles.
      </p>
    </AppShell>
  );
}
