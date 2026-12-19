import { describe, expect, it, vi } from 'vitest';
import { apiClient, createApiClient, readApiBaseUrl } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/api-error';
import { endpoints } from '@/lib/api/endpoints';

const BASE = 'http://api.test/api/v1';

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function setup(response: Response | Error, getAccessToken?: () => string | null) {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => {
    if (response instanceof Error) throw response;
    return response;
  });
  const client = createApiClient({ baseUrl: `${BASE}/`, fetch: fetchMock as unknown as typeof fetch, getAccessToken });
  const call = () => {
    const [url, init] = fetchMock.mock.calls[0]!;
    return { url, init, headers: new Headers(init.headers) };
  };
  return { client, fetchMock, call };
}

async function rejection(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.then(
    () => undefined,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

describe('api client', () => {
  it('unwraps the data of a success envelope', async () => {
    const { client, call } = setup(jsonResponse(200, { success: true, data: { items: [1] } }));
    await expect(client.get(endpoints.projects.list)).resolves.toEqual({ items: [1] });
    expect(call().url).toBe(`${BASE}/projects`);
    expect(call().init.method).toBe('GET');
  });

  it('serializes query parameters, skipping empty values', async () => {
    const { client, call } = setup(jsonResponse(200, { success: true, data: {} }));
    await client.get(endpoints.projects.list, { query: { search: 'react app', limit: 10, featured: true, category: undefined, cursor: '' } });
    expect(call().url).toBe(`${BASE}/projects?search=react+app&limit=10&featured=true`);
  });

  it('encodes path segments', () => {
    expect(endpoints.projects.detail('a/b?c')).toBe('/projects/a%2Fb%3Fc');
  });

  it('sends JSON bodies', async () => {
    const { client, call } = setup(jsonResponse(201, { success: true, data: { id: '1' } }));
    await client.post(endpoints.contactMessages, { fullName: 'Jane' });
    expect(call().init.method).toBe('POST');
    expect(call().init.body).toBe('{"fullName":"Jane"}');
    expect(call().headers.get('Content-Type')).toBe('application/json');
  });

  it('sends FormData without forcing a content type', async () => {
    const { client, call } = setup(jsonResponse(201, { success: true, data: {} }));
    const form = new FormData();
    form.append('altText', 'Cover');
    await client.post(endpoints.admin.media.list, form);
    expect(call().init.body).toBe(form);
    expect(call().headers.has('Content-Type')).toBe(false);
  });

  it('attaches a bearer token when one is available', async () => {
    const { client, call } = setup(jsonResponse(200, { success: true, data: {} }), () => 'token-123');
    await client.get(endpoints.admin.me);
    expect(call().headers.get('Authorization')).toBe('Bearer token-123');
  });

  it('omits the Authorization header without a session', async () => {
    const { client, call } = setup(jsonResponse(200, { success: true, data: {} }), () => null);
    await client.get(endpoints.profile);
    expect(call().headers.has('Authorization')).toBe(false);
  });

  it('uses a token provider set after creation', async () => {
    const { client, call } = setup(jsonResponse(200, { success: true, data: {} }));
    client.setAccessTokenProvider(async () => 'later-token');
    await client.get(endpoints.admin.me);
    expect(call().headers.get('Authorization')).toBe('Bearer later-token');
  });

  it('returns undefined for 204 responses', async () => {
    const { client } = setup(new Response(null, { status: 204 }));
    await expect(client.delete(endpoints.admin.media.detail('x'))).resolves.toBeUndefined();
  });

  it('normalizes the API error envelope', async () => {
    const body = { success: false, error: { code: 'NOT_FOUND', message: 'Project not found.', requestId: 'req-1' } };
    const { client } = setup(jsonResponse(404, body));
    const error = await rejection(client.get(endpoints.projects.detail('missing')));
    expect(error).toMatchObject({ status: 404, code: 'NOT_FOUND', message: 'Project not found.', requestId: 'req-1' });
  });

  it('keeps validation details', async () => {
    const details = [{ field: 'email', message: 'Invalid email.' }];
    const { client } = setup(jsonResponse(400, { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid.', details } }));
    const error = await rejection(client.post(endpoints.contactMessages, {}));
    expect(error.details).toEqual(details);
  });

  it('flags 401 responses as unauthorized', async () => {
    const { client } = setup(jsonResponse(401, { success: false, error: { code: 'UNAUTHORIZED', message: 'No.' } }));
    expect((await rejection(client.get(endpoints.admin.me))).isUnauthorized).toBe(true);
  });

  it('normalizes non-JSON error responses', async () => {
    const { client } = setup(new Response('<html>Bad gateway</html>', { status: 502 }));
    const error = await rejection(client.get(endpoints.profile));
    expect(error).toMatchObject({ status: 502, code: 'INVALID_RESPONSE' });
  });

  it('rejects a 2xx response without a data envelope', async () => {
    const { client } = setup(new Response('ok', { status: 200 }));
    expect((await rejection(client.get(endpoints.health))).code).toBe('INVALID_RESPONSE');
  });

  it('normalizes network failures', async () => {
    const { client } = setup(new TypeError('Failed to fetch'));
    const error = await rejection(client.get(endpoints.profile));
    expect(error).toMatchObject({ status: 0, code: 'NETWORK_ERROR', isNetworkError: true });
  });

  it('rethrows aborts instead of reporting a network error', async () => {
    const controller = new AbortController();
    controller.abort();
    const abortError = new DOMException('Aborted', 'AbortError');
    const { client } = setup(abortError);
    await expect(client.get(endpoints.profile, { signal: controller.signal })).rejects.toBe(abortError);
  });
});

describe('base URL configuration', () => {
  it('reads VITE_API_BASE_URL', () => {
    expect(readApiBaseUrl({ VITE_API_BASE_URL: ' https://api.example.com/api/v1 ' })).toBe('https://api.example.com/api/v1');
  });

  it('fails clearly when it is missing', () => {
    expect(() => readApiBaseUrl({})).toThrow(/VITE_API_BASE_URL/);
  });

  it('configures the shared client from the environment', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(200, { success: true, data: 'ok' }));
    await apiClient.get(endpoints.health);
    expect(fetchSpy.mock.calls[0]![0]).toBe(`${BASE}/health`);
    fetchSpy.mockRestore();
  });
});
