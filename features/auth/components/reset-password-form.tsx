"use client";

import { zodResolver } from "@hookform/resolvers/zod";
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
import { AuthAlert } from "@/features/auth/components/auth-alert";
import { useUpdatePassword } from "@/features/auth/hooks/use-update-password";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/features/auth/schemas/auth.schema";
import { cn } from "@/lib/utils/cn";

interface ResetPasswordFormProps {
  className?: string;
}

const defaultValues: ResetPasswordFormValues = {
  password: "",
  confirmPassword: "",
};

export function ResetPasswordForm({ className }: ResetPasswordFormProps) {
  const { updatePassword, isLoading, error } = useUpdatePassword();

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues,
  });

  async function handleSubmit(values: ResetPasswordFormValues) {
    await updatePassword(values);
  }

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Set a new password
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Choose a strong password for your account
        </p>
      </div>

      {error ? <AuthAlert variant="error">{error}</AuthAlert> : null}

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm new password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repeat your password"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <AtomButton type="submit" fullWidth disabled={isLoading}>
            {isLoading ? "Updating…" : "Update password"}
          </AtomButton>
        </form>
      </Form>
    </div>
  );
}
