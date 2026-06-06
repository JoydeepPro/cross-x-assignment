"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { createClient } from "@/lib/supabase/client";
import {
  signInWithGoogle,
  signOut,
} from "@/features/auth/services/auth.service";

import type { AuthContextValue } from "@/features/auth/types/auth.types";
import type { Session, User } from "@supabase/supabase-js";
import type { SignInWithGoogleOptions } from "@/features/auth/types/auth.types";

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: React.ReactNode;
  initialSession: Session | null;
}

export function AuthProvider({ children, initialSession }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(initialSession);
  const [user, setUser] = useState<User | null>(initialSession?.user ?? null);
  const [isLoading, setIsLoading] = useState(!initialSession);

  useEffect(() => {
    const supabase = createClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setIsLoading(false);
    });

    if (!initialSession) {
      void supabase.auth.getSession().then(({ data }) => {
        setSession(data.session);
        setUser(data.session?.user ?? null);
        setIsLoading(false);
      });
    }

    return () => {
      subscription.unsubscribe();
    };
  }, [initialSession]);

  const handleSignInWithGoogle = useCallback(
    async (options?: SignInWithGoogleOptions) => {
      await signInWithGoogle(options);
    },
    [],
  );

  const handleSignOut = useCallback(async () => {
    await signOut();
    setSession(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      isLoading,
      isAuthenticated: Boolean(user),
      signInWithGoogle: handleSignInWithGoogle,
      signOut: handleSignOut,
    }),
    [user, session, isLoading, handleSignInWithGoogle, handleSignOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
