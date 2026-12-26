import { Component, type ErrorInfo, type ReactNode } from "react";

export interface ErrorBoundaryProps {
  children: ReactNode;
  /** Short label included in the structured console line, e.g. "app" or
   * "page". */
  scope?: string;
  /** Changing this key clears an error, e.g. when the route changes. */
  resetKey?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches exceptions thrown while rendering a React tree and shows a
 * recoverable message with a reload action. It never shows the error message
 * or a stack trace to the visitor; it logs one structured JSON line to the
 * console instead.
 *
 * React error boundaries only catch errors during render, lifecycle and
 * constructors. Errors thrown inside event handlers, timers or async
 * callbacks are not caught here -- those handlers must handle their own
 * errors (most pages already render an inline alert).
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidUpdate(previous: ErrorBoundaryProps): void {
    if (this.state.hasError && previous.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  override componentDidCatch(error: Error, _info: ErrorInfo): void {
    console.error(
      JSON.stringify({
        level: "error",
        event: "render_error",
        scope: this.props.scope ?? "page",
        message: error instanceof Error ? error.message : String(error),
      }),
    );
  }

  private reload = (): void => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  override render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }
    return (
      <div className="page error-boundary" role="alert">
        <h1>Something went wrong</h1>
        <p>This page could not be shown. Reload the page to try again.</p>
        <button type="button" className="button-primary" onClick={this.reload}>
          Reload page
        </button>
      </div>
    );
  }
}

/** Small wrapper that keeps the call sites readable. */
export function PageBoundary({
  children,
  scope = "page",
  resetKey,
}: {
  children: ReactNode;
  scope?: string;
  resetKey?: string;
}) {
  return (
    <ErrorBoundary scope={scope} {...(resetKey !== undefined ? { resetKey } : {})}>
      {children}
    </ErrorBoundary>
  );
}
