import { type FormEvent, useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { type SignOutReason, useAuth } from '../auth-provider';
import { signInErrorMessage } from '../sign-in-error';

const SIGN_OUT_MESSAGES: Record<SignOutReason, string> = {
  'not-admin': 'This account does not have administrator access.',
  'session-expired': 'Your session has expired. Please sign in again.',
};

/** Where to go after signing in: the admin page that sent the visitor here, else the dashboard. */
function redirectTarget(state: unknown): string {
  const from = (state as { from?: { pathname?: unknown } } | null)?.from?.pathname;
  return typeof from === 'string' && from.startsWith('/admin') && from !== '/admin/login' ? from : '/admin';
}

export function LoginPage() {
  const { status, signIn, signOutReason } = useAuth();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const online = useOnlineStatus();

  if (status === 'authenticated') return <Navigate to={redirectTarget(location.state)} replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!online) return;
    const form = event.currentTarget;
    // Read credentials straight from the form; the password is never kept in React state.
    const data = new FormData(form);
    setSubmitting(true);
    setError(null);
    try {
      await signIn(String(data.get('email') ?? ''), String(data.get('password') ?? ''));
    } catch (err) {
      setError(signInErrorMessage(err));
      const password = form.elements.namedItem('password');
      if (password instanceof HTMLInputElement) password.value = '';
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Administrator sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">Sign in to manage portfolio content.</p>
        <form className="mt-8 space-y-5" onSubmit={handleSubmit} aria-busy={submitting}>
          {!error && signOutReason && (
            <p role="alert" className="rounded-md border border-warning-foreground/30 bg-warning px-3 py-2 text-sm text-warning-foreground">
              {SIGN_OUT_MESSAGES[signOutReason]}
            </p>
          )}
          {error && (
            <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
          {!online && (
            <p id="sign-in-offline" className="rounded-md border bg-muted px-3 py-2 text-sm">
              You are offline. Signing in and managing content need a connection.
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="username" required disabled={status === 'loading'} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" autoComplete="current-password" required disabled={status === 'loading'} />
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={submitting || status === 'loading' || !online}
            aria-describedby={online ? undefined : 'sign-in-offline'}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>
    </main>
  );
}
