import { Router } from 'express';
import { createHealthRouter } from '../modules/health/health.routes.js';
import { createProfileRouter } from '../modules/profile/profile.routes.js';
import { createProjectCategoriesRouter } from '../modules/project-categories/project-categories.routes.js';
import { createProjectsRouter } from '../modules/projects/projects.routes.js';
import { createTechnologiesRouter } from '../modules/technologies/technologies.routes.js';
import { createExperienceRouter } from '../modules/experience/experience.routes.js';
import { createEducationRouter } from '../modules/education/education.routes.js';
import { createSkillCategoriesRouter, createSkillsRouter } from '../modules/skills/skills.routes.js';
import { createContactMessagesRouter } from '../modules/contact-messages/contact-messages.routes.js';
import type { AppConfig } from '../app.js';
import { createRateLimit } from '../common/middleware/rate-limit.js';
import { noStore } from '../common/middleware/no-store.js';
import { adminGuard } from '../common/middleware/require-admin.js';
import { createAdminRouter } from '../modules/admin/admin.routes.js';
import type { AppServices } from '../services.js';

/** The single place the API version prefix is defined. */
export const API_V1_PREFIX = '/api/v1';

/** Aggregates all v1 module routers. Modules declare paths relative to the prefix. */
export function createV1Router(services: AppServices, config: AppConfig): Router {
  const router = Router();
  router.use('/health', createHealthRouter(services.health));
  router.use('/profile', createProfileRouter(services.profile));
  router.use('/projects', createProjectsRouter(services.projects));
  router.use('/project-categories', createProjectCategoriesRouter(services.projectCategories));
  router.use('/technologies', createTechnologiesRouter(services.technologies));
  router.use('/experience', createExperienceRouter(services.experience));
  router.use('/education', createEducationRouter(services.education));
  router.use('/skills', createSkillsRouter(services.skills));
  router.use('/skill-categories', createSkillCategoriesRouter(services.skills));
  router.use(
    '/contact-messages',
    createContactMessagesRouter(
      services.contactMessages,
      createRateLimit({
        max: config.CONTACT_RATE_LIMIT_MAX ?? 5,
        windowMs: config.CONTACT_RATE_LIMIT_WINDOW_MS ?? 15 * 60 * 1000,
      }),
    ),
  );
  // Every /admin route requires a verified token and an active administrator.
  // Responses, including 401/403, are private and must never be cached.
  router.use('/admin', noStore, ...adminGuard(services.auth, services.admin), createAdminRouter(services));
  return router;
}
