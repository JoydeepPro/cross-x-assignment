import { Suspense } from "react";

import { FormSkeleton } from "@/components/feedback";
import { SignupForm } from "@/features/auth/components/signup-form";

export default function SignupPage() {
  return (
    <Suspense fallback={<FormSkeleton label="Loading sign up" />}>
      <SignupForm />
    </Suspense>
  );
}
