import { networkError, toApiError } from './api-error';

export type QueryValue = string | number | boolean | null | undefined;

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** Plain objects are sent as JSON; FormData is sent as multipart. */
  body?: unknown;
  /** Undefined, null and empty-string values are omitted. */
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
};

export type AccessTokenProvider = () => string | null | undefined | Promise<string | null | undefined>;

export type ApiClientOptions = {
  baseUrl: string;
  getAccessToken?: AccessTokenProvider;
  fetch?: typeof fetch;
};

export type ApiClient = ReturnType<typeof createApiClient>;

function buildUrl(baseUrl: string, path: string, query?: Record<string, QueryValue>): string {
  const url = `${baseUrl.replace(/\/+$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') params.append(key, String(value));
  }
  const search = params.toString();
  return search ? `${url}?${search}` : url;
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

export function createApiClient({ baseUrl, getAccessToken, fetch: fetchImpl }: ApiClientOptions) {
  const doFetch: typeof fetch = fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
  let tokenProvider = getAccessToken;

  async function request<T>(path: string, { method = 'GET', body, query, signal }: RequestOptions = {}): Promise<T> {
    const headers = new Headers({ Accept: 'application/json' });
    let payload: BodyInit | undefined;
    if (body instanceof FormData) {
      payload = body; // the browser sets the multipart boundary
    } else if (body !== undefined) {
      headers.set('Content-Type', 'application/json');
      payload = JSON.stringify(body);
    }

    const token = await tokenProvider?.();
    if (token) headers.set('Authorization', `Bearer ${token}`);

    let response: Response;
    try {
      response = await doFetch(buildUrl(baseUrl, path, query), { method, headers, body: payload, signal });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw networkError();
    }

    if (response.status === 204) return undefined as T;
    const json = await readJson(response);
    if (!response.ok) throw toApiError(response.status, json);
    if (typeof json !== 'object' || json === null || !('data' in json)) throw toApiError(response.status, json);
    return (json as { data: T }).data;
  }

  return {
    request,
    get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) => request<T>(path, options),
    post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
      request<T>(path, { ...options, method: 'POST', body }),
    patch: <T>(path: string, body: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
      request<T>(path, { ...options, method: 'PATCH', body }),
    delete: <T = void>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
      request<T>(path, { ...options, method: 'DELETE' }),
    /** Called by the auth layer once a session exists; the token is read fresh for every request. */
    setAccessTokenProvider(provider: AccessTokenProvider | undefined) {
      tokenProvider = provider;
    },
  };
}

export function readApiBaseUrl(env: Record<string, string | undefined>): string {
  const value = env.VITE_API_BASE_URL?.trim();
  if (!value) throw new Error('VITE_API_BASE_URL is not set. Copy apps/web/.env.example to apps/web/.env.');
  return value;
}

/** Shared client for the app, configured from VITE_API_BASE_URL. */
export const apiClient = createApiClient({ baseUrl: readApiBaseUrl(import.meta.env) });
