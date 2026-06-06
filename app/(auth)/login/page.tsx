import { Suspense } from "react";

import { FormSkeleton } from "@/components/feedback";
import { LoginForm } from "@/features/auth";

export default function LoginPage() {
  return (
    <Suspense fallback={<FormSkeleton label="Loading sign in" />}>
      <LoginForm />
    </Suspense>
  );
}
