"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";

import { AtomButton } from "@/components/atoms";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ROUTES } from "@/constants/routes";
import { AuthAlert } from "@/features/auth/components/auth-alert";
import { useRequestPasswordReset } from "@/features/auth/hooks/use-request-password-reset";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/features/auth/schemas/auth.schema";
import { cn } from "@/lib/utils/cn";

interface ForgotPasswordFormProps {
  className?: string;
}

const defaultValues: ForgotPasswordFormValues = {
  email: "",
};

export function ForgotPasswordForm({ className }: ForgotPasswordFormProps) {
  const { requestReset, isLoading, error, successMessage } =
    useRequestPasswordReset();

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues,
  });

  async function handleSubmit(values: ForgotPasswordFormValues) {
    await requestReset(values);
  }

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Reset your password
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Enter your email and we&apos;ll send you a reset link
        </p>
      </div>

      {error ? <AuthAlert variant="error">{error}</AuthAlert> : null}
      {successMessage ? (
        <AuthAlert variant="success">{successMessage}</AuthAlert>
      ) : null}

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    disabled={isLoading || Boolean(successMessage)}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <AtomButton
            type="submit"
            fullWidth
            disabled={isLoading || Boolean(successMessage)}
          >
            {isLoading ? "Sending…" : "Send reset link"}
          </AtomButton>
        </form>
      </Form>

      <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
        <Link
          href={ROUTES.login}
          className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
