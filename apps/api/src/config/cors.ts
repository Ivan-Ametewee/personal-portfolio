import cors from 'cors';
import type { RequestHandler } from 'express';

/**
 * Allows only the configured frontend origin. Requests from other origins
 * receive no CORS headers, so browsers block them. Requests without an
 * Origin header (server-to-server, curl, health checks) are unaffected.
 */
export function createCors(frontendUrl: string): RequestHandler {
  const allowedOrigin = new URL(frontendUrl).origin;
  return cors({
    origin: (origin, callback) => callback(null, origin === allowedOrigin),
    exposedHeaders: ['X-Request-Id'],
  });
}
