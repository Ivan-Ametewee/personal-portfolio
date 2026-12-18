import { z } from 'zod';

/** Resource identifier (any RFC 9562 UUID). */
export const uuidSchema = z.uuid({ message: 'Must be a valid UUID.' });

/** Route params for `/:id` resources. */
export const idParamsSchema = z.object({ id: uuidSchema });
