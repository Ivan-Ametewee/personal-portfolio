import { slugSchema } from '@portfolio/validation';
import { z } from 'zod';
import { paginationQuerySchema } from '../../common/pagination/cursor.js';
import { ProjectStatus } from '../../generated/prisma/enums.js';

/** GET /projects query. Unknown parameters are rejected rather than ignored. */
export const listProjectsQuerySchema = paginationQuerySchema
  .extend({
    category: slugSchema.optional(),
    featured: z
      .enum(['true', 'false'], { message: 'featured must be true or false.' })
      .transform((v) => v === 'true')
      .optional(),
    status: z.enum(ProjectStatus).optional(),
    technology: slugSchema.optional(),
    search: z.string().trim().min(1, 'search must not be empty.').max(100, 'search must be at most 100 characters.').optional(),
  })
  .strict();

export type ListProjectsQuery = z.infer<typeof listProjectsQuerySchema>;

/** Shape of the decoded catalogue cursor. */
export const projectCursorSchema = z.object({ displayOrder: z.number().int(), id: z.uuid() });
