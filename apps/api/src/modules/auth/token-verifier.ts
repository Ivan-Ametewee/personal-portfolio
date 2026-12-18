import type { SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../../common/errors/app-error.js';

/** Identity proven by a verified Supabase access token. */
export interface AuthIdentity {
  userId: string;
  email: string | null;
}

export interface TokenVerifier {
  /** Resolves the token's identity, or throws 401 for missing, invalid or expired tokens. */
  verify(accessToken: string): Promise<AuthIdentity>;
}

const INVALID_TOKEN_MESSAGE = 'Invalid or expired access token.';

/**
 * Verifies tokens with Supabase Auth, which checks the signature and expiry server-side.
 * The token itself is never logged or attached to errors.
 */
export function createSupabaseTokenVerifier(getClient: () => Pick<SupabaseClient, 'auth'>): TokenVerifier {
  return {
    async verify(accessToken) {
      if (!accessToken) throw AppError.unauthorized(INVALID_TOKEN_MESSAGE);
      const { data, error } = await getClient().auth.getUser(accessToken);
      if (data.user) return { userId: data.user.id, email: data.user.email ?? null };
      // Supabase answers bad, expired or revoked tokens with 4xx; anything else is an outage.
      if (!error || (error.status !== undefined && error.status < 500)) {
        throw AppError.unauthorized(INVALID_TOKEN_MESSAGE);
      }
      throw new Error(`Supabase Auth unavailable (status ${error.status ?? 'unknown'})`);
    },
  };
}
