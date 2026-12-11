import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
  /** Shown instead of the default card, e.g. for a small inline section. */
  label?: string;
}

interface State {
  error: Error | null;
}

/**
 * Section-level error boundary. One failing card can never blank the whole
 * app — navigation stays mounted because boundaries live inside the shells.
 */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("RescueRoad section error", error, info.componentStack);
  }

  override render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          className="rounded-3xl border border-border bg-card p-6 text-center shadow-card"
        >
          <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-destructive/10">
            <AlertTriangle className="size-5 text-destructive" aria-hidden="true" />
          </span>
          <h2 className="mt-3 font-display text-lg font-bold">Something went wrong</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We couldn't load {this.props.label ?? "this section"}.
          </p>
          <Button
            variant="secondary"
            className="mt-4 h-11 rounded-2xl font-semibold"
            onClick={() => this.setState({ error: null })}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try Again
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
