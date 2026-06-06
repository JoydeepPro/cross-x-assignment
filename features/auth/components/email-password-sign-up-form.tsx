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
import { useSignUpWithPassword } from "@/features/auth/hooks/use-sign-up-with-password";
import {
  signUpSchema,
  type SignUpFormValues,
} from "@/features/auth/schemas/auth.schema";
import { cn } from "@/lib/utils/cn";

interface EmailPasswordSignUpFormProps {
  redirectTo?: string;
  className?: string;
}

const defaultValues: SignUpFormValues = {
  email: "",
  password: "",
  confirmPassword: "",
};

export function EmailPasswordSignUpForm({
  redirectTo,
  className,
}: EmailPasswordSignUpFormProps) {
  const { signUp, isLoading, error, needsEmailConfirmation } =
    useSignUpWithPassword({ redirectTo });

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues,
  });

  async function handleSubmit(values: SignUpFormValues) {
    await signUp(values);
  }

  if (needsEmailConfirmation) {
    return (
      <AuthAlert variant="info">
        Check your email to confirm your account before signing in.
      </AuthAlert>
    );
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className={cn("flex flex-col gap-4", className)}
        noValidate
      >
        {error ? <AuthAlert variant="error">{error}</AuthAlert> : null}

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
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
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
              <FormLabel>Confirm password</FormLabel>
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
          {isLoading ? "Creating account…" : "Create account"}
        </AtomButton>
      </form>
    </Form>
  );
}
