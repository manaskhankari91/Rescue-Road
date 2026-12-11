import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { Car, LifeBuoy, Lock, Mail, ShieldCheck, Wrench } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { ROLE_HOME } from "@/lib/permissions";
import type { UserRole } from "@/types/rescue";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — RescueRoad" },
      {
        name: "description",
        content:
          "Sign in to RescueRoad to request roadside assistance, manage helper jobs or operate the marketplace.",
      },
      { property: "og:title", content: "Sign in — RescueRoad" },
      {
        property: "og:description",
        content: "Access your RescueRoad customer, helper or admin experience.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignInPage,
});

const DEMO_ROLES: { role: UserRole; label: string; icon: typeof Car }[] = [
  { role: "customer", label: "Continue as Demo Customer", icon: Car },
  { role: "helper", label: "Continue as Demo Helper", icon: Wrench },
  { role: "admin", label: "Continue as Demo Admin", icon: ShieldCheck },
];

function SignInPage() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const { signIn, signInAsDemo } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const session = await signIn(identifier, password);
      toast.success("Signed in", { description: `Welcome back, ${session.name.split(" ")[0]}.` });
      navigate({ to: ROLE_HOME[session.role] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="gradient-hero flex min-h-screen items-center justify-center px-4 py-10">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-4xl border border-border bg-card p-6 shadow-lift sm:p-8"
      >
        <div className="flex items-center gap-2">
          <span className="gradient-accent flex size-10 items-center justify-center rounded-2xl shadow-glow">
            <LifeBuoy className="size-5 text-accent-foreground" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            Rescue<span className="text-accent">Road</span>
          </span>
        </div>

        <h1 className="mt-6 font-display text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in to request or provide roadside assistance.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="identifier">Email or phone</Label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="identifier"
                name="identifier"
                autoComplete="username"
                inputMode="email"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder="you@example.com or 9876543210"
                className="h-12 rounded-2xl pl-9"
                aria-invalid={Boolean(error)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="h-12 rounded-2xl pl-9"
                aria-invalid={Boolean(error)}
              />
            </div>
          </div>

          {error ? (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={busy}
            className="gradient-accent h-12 w-full rounded-2xl font-bold text-accent-foreground shadow-glow"
          >
            {busy ? "Signing in…" : "Sign In"}
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Demo mode
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <div className="grid gap-2">
          {DEMO_ROLES.map((option) => (
            <Button
              key={option.role}
              type="button"
              variant="secondary"
              className="h-12 justify-start rounded-2xl font-semibold"
              onClick={() => {
                const session = signInAsDemo(option.role);
                toast.success(`Demo mode · ${session.name}`, {
                  description: "Shared demo data is preserved across roles.",
                });
                navigate({ to: ROLE_HOME[option.role] });
              }}
            >
              <option.icon className="size-4" aria-hidden="true" />
              {option.label}
            </Button>
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to RescueRoad?{" "}
          <Link to="/signup" className="focus-ring rounded font-bold text-accent underline">
            Create an account
          </Link>
        </p>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Demo authentication only — passwords are validated, never stored.
        </p>
      </motion.div>
    </main>
  );
}
