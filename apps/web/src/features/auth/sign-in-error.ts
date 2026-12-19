import { isAuthApiError, isAuthRetryableFetchError } from '@supabase/supabase-js';

/** Turns a sign-in failure into a message that is safe and useful to show. */
export function signInErrorMessage(error: unknown): string {
  if (isAuthRetryableFetchError(error)) {
    return 'Unable to reach the sign-in service. Check your connection and try again.';
  }
  if (isAuthApiError(error)) {
    if (error.code === 'invalid_credentials') return 'Incorrect email or password.';
    if (error.code === 'email_not_confirmed') return 'Confirm your email address before signing in.';
    if (error.status === 429) return 'Too many sign-in attempts. Wait a moment and try again.';
  }
  return 'Sign-in failed. Please try again.';
}
