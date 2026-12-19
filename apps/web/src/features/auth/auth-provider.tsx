import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiClient } from '@/lib/api/api-client';
import { queryKeys } from '@/lib/query-keys';
import { getSupabase } from '@/lib/supabase/supabase-client';

export type AuthClient = Pick<SupabaseClient['auth'], 'getSession' | 'onAuthStateChange' | 'signInWithPassword' | 'signOut'>;

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

/** Why the app signed the user out, so the login page can explain it. */
export type SignOutReason = 'not-admin' | 'session-expired';

type AuthContextValue = {
  status: AuthStatus;
  session: Session | null;
  /** Rejects with the Supabase AuthError when sign-in fails. */
  signIn: (email: string, password: string) => Promise<void>;
  signOut: (reason?: SignOutReason) => Promise<void>;
  signOutReason: SignOutReason | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children, client }: { children: ReactNode; client?: AuthClient }) {
  const [auth] = useState<AuthClient>(() => client ?? getSupabase().auth);
  // undefined until the stored session has been restored.
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [signOutReason, setSignOutReason] = useState<SignOutReason | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    auth.getSession().then(
      ({ data }) => active && setSession(data.session),
      () => active && setSession(null),
    );
    const { data } = auth.onAuthStateChange((_event, next) => setSession(next));
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [auth]);

  useEffect(() => {
    // Never keep one account's private data around for the next one.
    if (session === null) queryClient.removeQueries({ queryKey: queryKeys.admin.all });
  }, [session, queryClient]);

  useEffect(() => {
    // getSession refreshes an expired access token before handing it out.
    apiClient.setAccessTokenProvider(async () => (await auth.getSession()).data.session?.access_token);
    return () => apiClient.setAccessTokenProvider(undefined);
  }, [auth]);

  // Stable callbacks, so effects that depend on them do not re-run when auth state changes.
  const signIn = useCallback(
    async (email: string, password: string) => {
      const { error } = await auth.signInWithPassword({ email, password });
      if (error) throw error;
      setSignOutReason(null);
    },
    [auth],
  );

  const signOut = useCallback(
    async (reason?: SignOutReason) => {
      setSignOutReason(reason ?? null);
      await auth.signOut();
    },
    [auth],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      status: session === undefined ? 'loading' : session ? 'authenticated' : 'unauthenticated',
      session: session ?? null,
      signIn,
      signOut,
      signOutReason,
    }),
    [session, signIn, signOut, signOutReason],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
