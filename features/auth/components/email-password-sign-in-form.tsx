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
import { useSignInWithPassword } from "@/features/auth/hooks/use-sign-in-with-password";
import {
  signInSchema,
  type SignInFormValues,
} from "@/features/auth/schemas/auth.schema";
import { cn } from "@/lib/utils/cn";

interface EmailPasswordSignInFormProps {
  redirectTo?: string;
  className?: string;
}

const defaultValues: SignInFormValues = {
  email: "",
  password: "",
};

export function EmailPasswordSignInForm({
  redirectTo,
  className,
}: EmailPasswordSignInFormProps) {
  const { signIn, isLoading, error } = useSignInWithPassword({ redirectTo });

  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues,
  });

  async function handleSubmit(values: SignInFormValues) {
    await signIn(values);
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
              <div className="flex items-center justify-between">
                <FormLabel>Password</FormLabel>
                <Link
                  href={ROUTES.forgotPassword}
                  className="text-xs text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300"
                >
                  Forgot password?
                </Link>
              </div>
              <FormControl>
                <Input
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  disabled={isLoading}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <AtomButton type="submit" fullWidth disabled={isLoading}>
          {isLoading ? "Signing in…" : "Sign in with email"}
        </AtomButton>
      </form>
    </Form>
  );
}
