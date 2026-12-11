import { useNavigate } from "@tanstack/react-router";
import { Car, ShieldCheck, Wrench } from "lucide-react";

import { useRescue, type AppRole } from "@/lib/rescue-store";
import { cn } from "@/lib/utils";

const OPTIONS: {
  role: AppRole;
  label: string;
  icon: typeof Car;
  to: "/" | "/helper" | "/admin";
}[] = [
  { role: "customer", label: "Customer", icon: Car, to: "/" },
  { role: "helper", label: "Helper", icon: Wrench, to: "/helper" },
  { role: "admin", label: "Admin", icon: ShieldCheck, to: "/admin" },
];

/**
 * Development role switch. Real authentication will replace this with a
 * session-derived role — the rest of the app only reads `role` from the store.
 */
export function RoleSwitcher({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const { role, setRole, activeRequest, helperActiveJob } = useRescue();
  const navigate = useNavigate();

  return (
    <div
      role="group"
      aria-label="Switch demo role"
      className={cn(
        "inline-flex items-center gap-1 rounded-full p-1",
        tone === "dark" ? "bg-surface-foreground/10" : "border border-border bg-secondary",
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const active = role === option.role;
        return (
          <button
            key={option.role}
            type="button"
            aria-pressed={active}
            onClick={() => {
              setRole(option.role);
              // During a demo hand-off, land on the screen that matters for that role.
              if (option.role === "customer" && activeRequest) {
                const live = ["ACCEPTED", "ARRIVING", "ARRIVED", "IN_SERVICE", "COMPLETED"].includes(
                  activeRequest.status,
                );
                navigate({ to: live ? "/track" : "/requests" });
                return;
              }
              if (option.role === "helper" && helperActiveJob) {
                navigate({ to: "/helper/job" });
                return;
              }
              navigate({ to: option.to });
            }}
            className={cn(
              "focus-ring flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors",
              active
                ? "gradient-accent text-accent-foreground shadow-glow"
                : tone === "dark"
                  ? "text-surface-foreground/70 hover:text-surface-foreground"
                  : "text-muted-foreground hover:text-foreground",
            )}
          >
            <option.icon className="size-3.5" aria-hidden="true" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
