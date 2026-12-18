import { describe, expect, it, vi } from 'vitest';
import { createSupabaseTokenVerifier } from '../../src/modules/auth/token-verifier.js';

type GetUserResult = { data: { user: { id: string; email?: string } | null }; error: { status?: number; message: string } | null };

function verifierReturning(result: GetUserResult) {
  const getUser = vi.fn(async () => result);
  return { verifier: createSupabaseTokenVerifier(() => ({ auth: { getUser } }) as never), getUser };
}

describe('Supabase token verifier', () => {
  it('resolves a valid token to its identity', async () => {
    const { verifier, getUser } = verifierReturning({ data: { user: { id: 'user-1', email: 'a@example.com' } }, error: null });
    await expect(verifier.verify('valid-token')).resolves.toEqual({ userId: 'user-1', email: 'a@example.com' });
    expect(getUser).toHaveBeenCalledWith('valid-token');
  });

  it.each([
    ['invalid signature', 403, 'invalid JWT: unable to parse or verify signature'],
    ['expired', 403, 'invalid JWT: token is expired'],
    ['deleted user', 404, 'User from sub claim in JWT does not exist'],
  ])('rejects %s tokens with 401', async (_label, status, message) => {
    const { verifier } = verifierReturning({ data: { user: null }, error: { status, message } });
    await expect(verifier.verify('bad-token')).rejects.toMatchObject({
      statusCode: 401,
      code: 'UNAUTHORIZED',
      message: 'Invalid or expired access token.',
    });
  });

  it('rejects an empty token without calling Supabase', async () => {
    const { verifier, getUser } = verifierReturning({ data: { user: null }, error: null });
    await expect(verifier.verify('')).rejects.toMatchObject({ statusCode: 401 });
    expect(getUser).not.toHaveBeenCalled();
  });

  it('treats Supabase outages as server errors, not bad credentials', async () => {
    const { verifier } = verifierReturning({ data: { user: null }, error: { status: 502, message: 'bad gateway' } });
    await expect(verifier.verify('token')).rejects.not.toHaveProperty('statusCode', 401);
  });

  it('never includes the token in the error', async () => {
    const { verifier } = verifierReturning({ data: { user: null }, error: { status: 502, message: 'bad gateway' } });
    const err = await verifier.verify('secret-token-value').catch((e: unknown) => e);
    expect(JSON.stringify(err, Object.getOwnPropertyNames(err))).not.toContain('secret-token-value');
  });
});
