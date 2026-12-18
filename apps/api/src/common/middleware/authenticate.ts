import type { RequestHandler } from 'express';
import type { AuthIdentity, TokenVerifier } from '../../modules/auth/token-verifier.js';
import { AppError } from '../errors/app-error.js';

declare global {
  namespace Express {
    interface Request {
      /** Set by `authenticate` once the bearer token is verified. */
      auth?: AuthIdentity;
    }
  }
}

const BEARER = /^Bearer\s+(\S+)\s*$/i;

/** Extracts the bearer token from an Authorization header value, if well-formed. */
export function extractBearerToken(header: string | undefined): string | undefined {
  return header ? BEARER.exec(header)?.[1] : undefined;
}

/** Requires a valid Supabase access token; attaches the verified identity to `req.auth`. */
export function authenticate(verifier: TokenVerifier): RequestHandler {
  return async (req, _res, next) => {
    const token = extractBearerToken(req.get('Authorization'));
    if (!token) return next(AppError.unauthorized('A bearer access token is required.'));
    try {
      req.auth = await verifier.verify(token);
      next();
    } catch (err) {
      next(err);
    }
  };
}
