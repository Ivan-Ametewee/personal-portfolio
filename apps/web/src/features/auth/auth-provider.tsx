import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { apiClient } from '@/lib/api/api-client';
import { getSupabase } from '@/lib/supabase/supabase-client';

export type AuthClient = Pick<SupabaseClient['auth'], 'getSession' | 'onAuthStateChange' | 'signInWithPassword' | 'signOut'>;

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

type AuthContextValue = {
  status: AuthStatus;
  session: Session | null;
  /** Rejects with the Supabase AuthError when sign-in fails. */
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children, client }: { children: ReactNode; client?: AuthClient }) {
  const [auth] = useState<AuthClient>(() => client ?? getSupabase().auth);
  // undefined until the stored session has been restored.
  const [session, setSession] = useState<Session | null | undefined>(undefined);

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
    // getSession refreshes an expired access token before handing it out.
    apiClient.setAccessTokenProvider(async () => (await auth.getSession()).data.session?.access_token);
    return () => apiClient.setAccessTokenProvider(undefined);
  }, [auth]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: session === undefined ? 'loading' : session ? 'authenticated' : 'unauthenticated',
      session: session ?? null,
      signIn: async (email, password) => {
        const { error } = await auth.signInWithPassword({ email, password });
        if (error) throw error;
      },
      signOut: async () => {
        await auth.signOut();
      },
    }),
    [auth, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
