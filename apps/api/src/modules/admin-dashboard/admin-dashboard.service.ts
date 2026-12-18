import { withDatabaseErrors } from '../../common/errors/database-error.js';
import type { PrismaClient } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

export interface DashboardSummaryDto {
  projects: { total: number; published: number; drafts: number };
  contactMessages: { total: number; unread: number };
  experienceRecords: number;
  educationRecords: number;
}

export interface DashboardCounts {
  projects: number;
  publishedProjects: number;
  contactMessages: number;
  unreadMessages: number;
  experience: number;
  education: number;
}

export interface AdminDashboardRepository {
  /** Live counts from PostgreSQL; nothing is cached or hardcoded. */
  counts(): Promise<DashboardCounts>;
}

export function createAdminDashboardRepository(
  prisma?: Pick<PrismaClient, 'project' | 'contactMessage' | 'experience' | 'education'>,
): AdminDashboardRepository {
  const db = () => prisma ?? getPrisma();
  return {
    async counts() {
      const d = db();
      const [projects, publishedProjects, contactMessages, unreadMessages, experience, education] = await Promise.all([
        d.project.count(),
        d.project.count({ where: { published: true } }),
        d.contactMessage.count(),
        d.contactMessage.count({ where: { status: 'UNREAD' } }),
        d.experience.count(),
        d.education.count(),
      ]);
      return { projects, publishedProjects, contactMessages, unreadMessages, experience, education };
    },
  };
}

export interface AdminDashboardService {
  summary(): Promise<DashboardSummaryDto>;
}

export function createAdminDashboardService(repository: AdminDashboardRepository): AdminDashboardService {
  return {
    async summary() {
      const c = await withDatabaseErrors(() => repository.counts());
      return {
        projects: { total: c.projects, published: c.publishedProjects, drafts: c.projects - c.publishedProjects },
        contactMessages: { total: c.contactMessages, unread: c.unreadMessages },
        experienceRecords: c.experience,
        educationRecords: c.education,
      };
    },
  };
}
