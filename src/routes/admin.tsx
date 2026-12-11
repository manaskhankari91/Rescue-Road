import { Outlet, createFileRoute } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";

import { AdminShell } from "@/components/layout/AdminShell";
import { AdminButton } from "@/components/admin/AdminUI";
import { isAdmin } from "@/lib/permissions";
import { useRescue } from "@/lib/rescue-store";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Control Center — RescueRoad" },
      {
        name: "description",
        content:
          "Monitor live roadside assistance requests, providers, customers, payments and platform analytics.",
      },
      { property: "og:title", content: "Admin Control Center — RescueRoad" },
      {
        property: "og:description",
        content: "Marketplace management for the RescueRoad roadside assistance platform.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const { role, setRole } = useRescue();

  if (!isAdmin(role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-card">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-destructive/10">
            <ShieldAlert className="size-6 text-destructive" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-xl font-bold text-card-foreground">
            Admin access required
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This area is restricted to platform administrators. Switch to the Admin role to continue
            in this demo.
          </p>
          <AdminButton className="mt-5" onClick={() => setRole("admin")}>
            Continue as Admin
          </AdminButton>
        </div>
      </div>
    );
  }

  return (
    <AdminShell>
      <Outlet />
    </AdminShell>
  );
}
