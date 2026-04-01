"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type Props = { children: ReactNode };

type State = { hasError: boolean; message?: string };

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Calculator error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Alert variant="destructive" className="max-w-lg mx-auto mt-8">
          <AlertTitle>Something went wrong</AlertTitle>
          <AlertDescription>
            {this.state.message ?? "Please refresh the page."}
          </AlertDescription>
        </Alert>
      );
    }
    return this.props.children;
  }
}
