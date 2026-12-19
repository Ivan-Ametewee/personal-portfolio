import { Router } from 'express';
import { ok } from '../../common/responses/api-response.js';
import type { AppServices } from '../../services.js';
import { createAdminContactMessagesRouter } from '../admin-contact-messages/admin-contact-messages.routes.js';
import { createAdminEducationRouter } from '../admin-education/admin-education.routes.js';
import { createAdminExperienceRouter } from '../admin-experience/admin-experience.routes.js';
import { createAdminMediaRouter } from '../admin-media/admin-media.routes.js';
import { createAdminProfileRouter } from '../admin-profile/admin-profile.routes.js';
import { createAdminProjectsRouter } from '../admin-projects/admin-projects.routes.js';
import { createAdminSkillsRouter } from '../admin-skills/admin-skills.routes.js';
import { createAdminTechnologiesRouter } from '../admin-technologies/admin-technologies.routes.js';
import type { AdminContext } from './admin.service.js';

export interface AdminMeDto {
  id: string;
  email: string | null;
  role: AdminContext['role'];
  active: true;
}

/** Routes mounted behind `adminGuard`; `req.admin` is always set here. */
export function createAdminRouter(
  services: Pick<
    AppServices,
    | 'adminProjects'
    | 'adminExperience'
    | 'adminEducation'
    | 'adminSkills'
    | 'adminTechnologies'
    | 'adminContactMessages'
    | 'adminDashboard'
    | 'adminMedia'
    | 'adminProfile'
  >,
): Router {
  const router = Router();
  router.get('/me', (req, res) => {
    const { id, email, role } = req.admin!;
    // Only active administrators pass the guard; no tokens or auth internals are returned.
    res.json(ok<AdminMeDto>({ id, email, role, active: true }));
  });
  router.get('/dashboard', async (_req, res) => {
    res.json(ok(await services.adminDashboard.summary()));
  });
  router.use('/profile', createAdminProfileRouter(services.adminProfile));
  router.use('/projects', createAdminProjectsRouter(services.adminProjects));
  router.use('/experience', createAdminExperienceRouter(services.adminExperience));
  router.use('/education', createAdminEducationRouter(services.adminEducation));
  router.use('/skills', createAdminSkillsRouter(services.adminSkills));
  router.use('/technologies', createAdminTechnologiesRouter(services.adminTechnologies));
  router.use('/contact-messages', createAdminContactMessagesRouter(services.adminContactMessages));
  router.use('/media', createAdminMediaRouter(services.adminMedia));
  return router;
}
