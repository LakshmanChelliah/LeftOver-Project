import { Suspense } from "react";
import { CalculatorApp } from "@/components/calculator/calculator-app";
import { ErrorBoundary } from "@/components/error-boundary";

export default function Home() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<p className="p-8 text-center text-muted-foreground">Loading…</p>}>
        <CalculatorApp />
      </Suspense>
    </ErrorBoundary>
  );
}
