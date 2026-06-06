import { Suspense } from "react";

import { FormSkeleton } from "@/components/feedback";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<FormSkeleton label="Loading" />}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
