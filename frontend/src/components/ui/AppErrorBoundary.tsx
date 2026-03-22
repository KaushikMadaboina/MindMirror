import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
  message: string;
};

export class AppErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: "",
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || "Unexpected runtime error",
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Keep console diagnostics for development while showing a user-friendly fallback.
    console.error("App crashed:", error, errorInfo);
  }

  private resetApp = () => {
    this.setState({ hasError: false, message: "" });
    window.location.reload();
  };

  private clearAndReset = () => {
    localStorage.clear();
    this.resetApp();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="grid min-h-screen place-items-center bg-app px-4">
        <div className="w-full max-w-xl rounded-2xl border border-rose-700/50 bg-mm-card p-6 shadow-soft">
          <h1 className="text-2xl font-semibold text-mm-text-primary">MindMirror hit a runtime error</h1>
          <p className="mt-2 text-sm text-mm-text-secondary">
            The app failed to render and showed a blank page. You can reload, or clear local saved data and restart.
          </p>
          <p className="mt-3 rounded-lg border border-slate-700 bg-slate-900 p-3 text-xs text-rose-300">{this.state.message}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={this.resetApp}
              className="rounded-lg bg-mm-primary px-4 py-2 text-sm font-semibold text-slate-950"
            >
              Reload App
            </button>
            <button
              type="button"
              onClick={this.clearAndReset}
              className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-mm-text-secondary"
            >
              Clear Local Data and Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
