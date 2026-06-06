import { Suspense } from "react";

import { FormSkeleton } from "@/components/feedback";
import { ResetPasswordPageClient } from "@/features/auth/components/reset-password-page-client";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<FormSkeleton label="Loading" />}>
      <ResetPasswordPageClient />
    </Suspense>
  );
}
