"use client";

import { useEffect } from "react";

import { ErrorFallback } from "@/components/molecules/error-fallback";

interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorFallback
      title="Something went wrong"
      message={
        error.message || "We could not load this page. Please try again."
      }
      onRetry={reset}
      variant="page"
    />
  );
}
