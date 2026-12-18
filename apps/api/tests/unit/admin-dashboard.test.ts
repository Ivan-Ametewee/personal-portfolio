import { describe, expect, it, vi } from 'vitest';
import { createAdminDashboardRepository, createAdminDashboardService } from '../../src/modules/admin-dashboard/admin-dashboard.service.js';

describe('admin dashboard', () => {
  it('derives the summary from database counts', async () => {
    const service = createAdminDashboardService({
      counts: async () => ({ projects: 12, publishedProjects: 8, contactMessages: 20, unreadMessages: 3, experience: 4, education: 2 }),
    });
    expect(await service.summary()).toEqual({
      projects: { total: 12, published: 8, drafts: 4 },
      contactMessages: { total: 20, unread: 3 },
      experienceRecords: 4,
      educationRecords: 2,
    });
  });

  it('counts with the right filters', async () => {
    const count = () => vi.fn().mockResolvedValue(1);
    const prisma = { project: { count: count() }, contactMessage: { count: count() }, experience: { count: count() }, education: { count: count() } };
    await createAdminDashboardRepository(prisma as never).counts();
    expect(prisma.project.count).toHaveBeenCalledWith({ where: { published: true } });
    expect(prisma.contactMessage.count).toHaveBeenCalledWith({ where: { status: 'UNREAD' } });
  });

  it('hides database failures', async () => {
    const service = createAdminDashboardService({ counts: async () => Promise.reject(new Error('timeout')) });
    await expect(service.summary()).rejects.toMatchObject({ code: 'DATABASE_ERROR' });
  });
});
