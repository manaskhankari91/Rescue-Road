import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { CURRENT_HELPER_ID, CURRENT_USER, getHelper } from "@/data/mock";
import { ADMIN_USER } from "@/data/admin-mock";
import { isValidEmail, isValidPhone, sanitizeText } from "@/lib/sanitize";
import { useRescue } from "@/lib/rescue-store";
import type { UserRole } from "@/types/rescue";

/**
 * Mock authentication layer.
 *
 * Deliberately structured like a real auth provider: a single `session`
 * object, async `signIn`/`signUp`/`signOut` calls, and a role that the rest of
 * the app reads through permissions. Swapping in a real provider means
 * replacing the bodies of these three functions — no screen changes.
 *
 * Security notes for the demo:
 * - passwords are validated then discarded; nothing is ever stored
 * - no card, CVV, UPI PIN or OTP is ever collected anywhere in the app
 * - the client-side role is a *demo convenience*, never real authorization;
 *   a production backend must derive the role from the verified session
 */
export interface Session {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  demo: boolean;
}

export interface SignUpInput {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  accountType: "customer" | "helper";
}

interface AuthState {
  session: Session | null;
  signIn: (identifier: string, password: string) => Promise<Session>;
  signUp: (input: SignUpInput) => Promise<Session>;
  signInAsDemo: (role: UserRole) => Session;
  signOut: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

function sessionFor(role: UserRole, overrides?: Partial<Session>): Session {
  const base: Session =
    role === "admin"
      ? { userId: ADMIN_USER.id, name: ADMIN_USER.name, email: "admin@rescueroad.demo", role, demo: true }
      : role === "helper"
        ? {
            userId: CURRENT_HELPER_ID,
            name: getHelper(CURRENT_HELPER_ID)?.name ?? "Raj Sharma",
            email: "raj.sharma@rescueroad.demo",
            role,
            demo: true,
          }
        : { userId: CURRENT_USER.id, name: CURRENT_USER.name, email: CURRENT_USER.email, role, demo: true };
  return { ...base, ...overrides };
}

export function validateCredentials(identifier: string, password: string): string | null {
  const value = identifier.trim();
  if (!value) return "Enter your email or phone number.";
  if (!isValidEmail(value) && !isValidPhone(value)) return "Enter a valid email or 10-digit phone number.";
  if (password.length < 6) return "Password must be at least 6 characters.";
  return null;
}

export function validateSignUp(input: SignUpInput): Partial<Record<keyof SignUpInput, string>> {
  const errors: Partial<Record<keyof SignUpInput, string>> = {};
  if (sanitizeText(input.fullName, 60).length < 2) errors.fullName = "Enter your full name.";
  if (!isValidPhone(input.phone)) errors.phone = "Enter a valid 10-digit phone number.";
  if (!isValidEmail(input.email)) errors.email = "Enter a valid email address.";
  if (input.password.length < 6) errors.password = "Use at least 6 characters.";
  return errors;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { setRole } = useRescue();
  // Demo starts signed in as the demo customer so the product is explorable;
  // signing out returns to the polished auth screen.
  const [session, setSession] = useState<Session | null>(() => sessionFor("customer"));

  const apply = useCallback(
    (next: Session) => {
      setSession(next);
      setRole(next.role);
      return next;
    },
    [setRole],
  );

  const signIn = useCallback<AuthState["signIn"]>(
    async (identifier, password) => {
      const error = validateCredentials(identifier, password);
      if (error) throw new Error(error);
      // Mock verification only — the password is never stored or transmitted.
      await new Promise((resolve) => setTimeout(resolve, 450));
      const email = isValidEmail(identifier) ? identifier.trim() : CURRENT_USER.email;
      return apply(sessionFor("customer", { email }));
    },
    [apply],
  );

  const signUp = useCallback<AuthState["signUp"]>(
    async (input) => {
      const errors = validateSignUp(input);
      const first = Object.values(errors)[0];
      if (first) throw new Error(first);
      await new Promise((resolve) => setTimeout(resolve, 500));
      return apply(
        sessionFor(input.accountType, {
          name: sanitizeText(input.fullName, 60),
          email: input.email.trim().toLowerCase(),
        }),
      );
    },
    [apply],
  );

  const signInAsDemo = useCallback<AuthState["signInAsDemo"]>(
    (role) => apply(sessionFor(role)),
    [apply],
  );

  const signOut = useCallback(() => {
    setSession(null);
    setRole("customer");
  }, [setRole]);

  const value = useMemo<AuthState>(
    () => ({ session, signIn, signUp, signInAsDemo, signOut }),
    [session, signIn, signUp, signInAsDemo, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
