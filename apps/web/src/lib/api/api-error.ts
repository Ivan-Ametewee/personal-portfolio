/** Codes produced by the client itself, alongside the API's own error codes. */
export const CLIENT_ERROR_CODES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  INVALID_RESPONSE: 'INVALID_RESPONSE',
} as const;

export type ApiErrorInit = {
  status: number;
  code: string;
  message: string;
  details?: unknown;
  requestId?: string;
};

/** Every failed API call surfaces as an ApiError, whatever went wrong. */
export class ApiError extends Error {
  /** HTTP status; 0 when no response was received. */
  readonly status: number;
  readonly code: string;
  readonly details: unknown;
  readonly requestId: string | undefined;

  constructor({ status, code, message, details, requestId }: ApiErrorInit) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isNetworkError(): boolean {
    return this.code === CLIENT_ERROR_CODES.NETWORK_ERROR;
  }
}

type ErrorEnvelope = { success: false; error: { code: string; message: string; details?: unknown; requestId?: string } };

function isErrorEnvelope(body: unknown): body is ErrorEnvelope {
  if (typeof body !== 'object' || body === null) return false;
  const { success, error } = body as Record<string, unknown>;
  if (success !== false || typeof error !== 'object' || error === null) return false;
  const { code, message } = error as Record<string, unknown>;
  return typeof code === 'string' && typeof message === 'string';
}

/** Builds an ApiError from a non-2xx response body, falling back when the body is not the API's error envelope. */
export function toApiError(status: number, body: unknown): ApiError {
  if (isErrorEnvelope(body)) return new ApiError({ status, ...body.error });
  return new ApiError({
    status,
    code: CLIENT_ERROR_CODES.INVALID_RESPONSE,
    message: `The server returned an unexpected response (HTTP ${status}).`,
  });
}

export function networkError(): ApiError {
  return new ApiError({
    status: 0,
    code: CLIENT_ERROR_CODES.NETWORK_ERROR,
    message: 'Unable to reach the server. Check your connection and try again.',
  });
}
