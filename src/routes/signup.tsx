import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { Car, LifeBuoy, Wrench } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, validateSignUp, type SignUpInput } from "@/lib/auth";
import { ROLE_HOME } from "@/lib/permissions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create your RescueRoad account" },
      {
        name: "description",
        content:
          "Create a RescueRoad customer or helper account to request roadside assistance or start accepting jobs.",
      },
      { property: "og:title", content: "Create your RescueRoad account" },
      {
        property: "og:description",
        content: "Join RescueRoad as a customer or a verified roadside service provider.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignUpPage,
});

const ACCOUNT_TYPES = [
  { value: "customer", label: "Customer", description: "I need roadside help", icon: Car },
  { value: "helper", label: "Helper", description: "I provide roadside services", icon: Wrench },
] as const;

function SignUpPage() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [form, setForm] = useState<SignUpInput>({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    accountType: "customer",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof SignUpInput, string>>>({});
  const [busy, setBusy] = useState(false);

  function update<K extends keyof SignUpInput>(key: K, value: SignUpInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const found = validateSignUp(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      const session = await signUp(form);
      toast.success("Account created", { description: `Welcome to RescueRoad, ${session.name.split(" ")[0]}.` });
      navigate({ to: ROLE_HOME[session.role] });
    } catch (err) {
      toast.error("Unable to create account", {
        description: err instanceof Error ? err.message : "Please check your details.",
      });
    } finally {
      setBusy(false);
    }
  }

  const fields: { key: keyof SignUpInput; label: string; type?: string; autoComplete: string; placeholder: string; inputMode?: "text" | "tel" | "email" }[] = [
    { key: "fullName", label: "Full name", autoComplete: "name", placeholder: "Aarav Mehta" },
    { key: "phone", label: "Phone", autoComplete: "tel", placeholder: "9876543210", inputMode: "tel" },
    { key: "email", label: "Email", autoComplete: "email", placeholder: "you@example.com", inputMode: "email" },
    { key: "password", label: "Password", type: "password", autoComplete: "new-password", placeholder: "At least 6 characters" },
  ];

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

        <h1 className="mt-6 font-display text-2xl font-bold">Create your RescueRoad account</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Request help in minutes, or start earning as a verified provider.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {fields.map((field) => (
            <div key={field.key} className="space-y-1.5">
              <Label htmlFor={field.key}>{field.label}</Label>
              <Input
                id={field.key}
                name={field.key}
                type={field.type ?? "text"}
                autoComplete={field.autoComplete}
                {...(field.inputMode ? { inputMode: field.inputMode } : {})}
                placeholder={field.placeholder}
                value={String(form[field.key])}
                onChange={(event) => update(field.key, event.target.value as SignUpInput[typeof field.key])}
                aria-invalid={Boolean(errors[field.key])}
                aria-describedby={errors[field.key] ? `${field.key}-error` : undefined}
                className="h-12 rounded-2xl"
              />
              {errors[field.key] ? (
                <p id={`${field.key}-error`} role="alert" className="text-xs font-semibold text-destructive">
                  {errors[field.key]}
                </p>
              ) : null}
            </div>
          ))}

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Account type</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {ACCOUNT_TYPES.map((option) => {
                const active = form.accountType === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update("accountType", option.value)}
                    className={cn(
                      "focus-ring rounded-2xl border p-3 text-left transition-all active:scale-[0.99]",
                      active
                        ? "border-accent bg-accent/10 shadow-glow"
                        : "border-border bg-card hover:border-accent/40",
                    )}
                  >
                    <option.icon className="size-4 text-accent" aria-hidden="true" />
                    <p className="mt-2 text-sm font-bold">{option.label}</p>
                    <p className="text-xs text-muted-foreground">{option.description}</p>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              Administrator accounts are created internally and cannot be self-registered.
            </p>
          </fieldset>

          <Button
            type="submit"
            disabled={busy}
            className="gradient-accent h-12 w-full rounded-2xl font-bold text-accent-foreground shadow-glow"
          >
            {busy ? "Creating account…" : "Create Account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/auth" className="focus-ring rounded font-bold text-accent underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
