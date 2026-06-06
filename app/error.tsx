"use client";

import { useEffect } from "react";

import { ErrorFallback } from "@/components/molecules/error-fallback";

interface RootErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RootError({ error, reset }: RootErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorFallback
      title="Application error"
      message={
        error.message || "Something unexpected happened. Please try again."
      }
      onRetry={reset}
      variant="page"
      className="min-h-screen"
    />
  );
}
