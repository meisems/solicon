import { Component, type ReactNode } from "react";

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    // The boot screen would otherwise stay on top of the message.
    document.getElementById("boot")?.remove();
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="crash">
        <h1>This page hit a problem.</h1>
        <p>
          <a href="">Reload it</a> or go to the <a href="/">start page</a>.
        </p>
      </main>
    );
  }
}
