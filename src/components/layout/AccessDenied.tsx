import { useRouter } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { can, type Permission } from "@/lib/permissions";
import { useRescue } from "@/lib/rescue-store";

/** Shared, polished authorization wall. */
export function AccessDenied({
  title = "Access restricted",
  description = "You don't have permission to view this page.",
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  const router = useRouter();
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center rounded-4xl border border-border bg-card p-8 text-center shadow-card"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10">
        <ShieldAlert className="size-6 text-destructive" aria-hidden="true" />
      </span>
      <h1 className="mt-4 font-display text-xl font-bold text-card-foreground">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Button
          variant="secondary"
          className="h-12 rounded-2xl px-6 font-semibold"
          onClick={() => router.history.back()}
        >
          Go Back
        </Button>
        {action}
      </div>
    </div>
  );
}

/**
 * Permission gate. Screens never decide authorization themselves — they ask
 * for a permission and this component renders the wall when it's missing.
 */
export function RequirePermission({
  permission,
  children,
  title,
  description,
  action,
}: {
  permission: Permission;
  children: ReactNode;
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  const { role } = useRescue();
  if (!can(role, permission)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <AccessDenied
          {...(title ? { title } : {})}
          {...(description ? { description } : {})}
          {...(action ? { action } : {})}
        />
      </div>
    );
  }
  return <>{children}</>;
}
