import { vi } from 'vitest';

export const ADMIN_ME = { id: 'admin-1', email: 'admin@example.com', role: 'ADMIN', active: true };

type Reply = { status: number; body?: unknown };

const errorBody = (status: number) => ({
  success: false,
  error: { code: status === 403 ? 'FORBIDDEN' : status === 401 ? 'UNAUTHORIZED' : 'INTERNAL_SERVER_ERROR', message: 'Stubbed.', requestId: 'req' },
});

/** Stubs fetch for GET /admin/me. Replies are used in order; the last one repeats. */
export function stubAdminMe(...replies: Reply[]) {
  const queue = replies.length ? [...replies] : [{ status: 200 }];
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
    const { status, body } = queue.length > 1 ? queue.shift()! : queue[0]!;
    const payload = body ?? (status < 400 ? { success: true, data: ADMIN_ME } : errorBody(status));
    return new Response(JSON.stringify(payload), { status, headers: { 'Content-Type': 'application/json' } });
  });
}
