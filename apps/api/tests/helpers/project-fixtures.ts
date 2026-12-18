import type { ProjectDetailRecord, ProjectSummaryRecord } from '../../src/modules/projects/projects.repository.js';

const now = new Date('2026-01-01T00:00:00Z');

export const categoryRow = {
  id: 'c0000000-0000-4000-8000-000000000001',
  name: 'Software Engineering',
  slug: 'software-engineering',
  description: null,
  displayOrder: 0,
  createdAt: now,
  updatedAt: now,
};

export const technologyRow = {
  id: 't0000000-0000-4000-8000-000000000001',
  name: 'React',
  slug: 'react',
  category: 'FRONTEND' as const,
  iconUrl: null,
  websiteUrl: null,
  createdAt: now,
  updatedAt: now,
};

export const mediaRow = {
  id: 'm0000000-0000-4000-8000-000000000001',
  projectId: 'p0000000-0000-4000-8000-000000000001',
  bucket: 'portfolio-public',
  storagePath: 'projects/sample/cover.webp',
  fileName: 'cover.webp',
  mimeType: 'image/webp',
  fileSize: 1024n,
  altText: 'Dashboard screenshot',
  caption: 'Main dashboard',
  mediaType: 'IMAGE' as const,
  visibility: 'PUBLIC' as const,
  displayOrder: 0,
  uploadedBy: null,
  createdAt: now,
  updatedAt: now,
};

const projectBase = {
  id: 'p0000000-0000-4000-8000-000000000001',
  categoryId: categoryRow.id,
  title: 'Sample Project',
  slug: 'sample-project',
  shortDescription: 'A sample.',
  overview: 'Overview.',
  problemStatement: 'Problem.',
  objectives: ['Objective'],
  solution: 'Solution.',
  contribution: 'Contribution.',
  architecture: null,
  implementationDetails: null,
  challenges: [],
  lessonsLearned: [],
  status: 'COMPLETED' as const,
  projectType: 'PERSONAL' as const,
  demoType: 'NONE' as const,
  demoPath: null,
  repositoryUrl: null,
  liveUrl: null,
  featured: true,
  published: true,
  displayOrder: 0,
  startDate: new Date('2025-01-01T00:00:00Z'),
  endDate: null,
  publishedAt: now,
  createdAt: now,
  updatedAt: now,
};

export function summaryRecord(overrides: Partial<ProjectSummaryRecord> = {}): ProjectSummaryRecord {
  return {
    ...projectBase,
    category: categoryRow,
    technologies: [{ projectId: projectBase.id, technologyId: technologyRow.id, displayOrder: 0, technology: technologyRow }],
    mediaAssets: [mediaRow],
    ...overrides,
  };
}

export function detailRecord(overrides: Partial<ProjectDetailRecord> = {}): ProjectDetailRecord {
  return {
    ...summaryRecord(),
    features: [
      {
        id: 'f0000000-0000-4000-8000-000000000001',
        projectId: projectBase.id,
        title: 'Feature',
        description: 'Does things.',
        displayOrder: 1,
        createdAt: now,
        updatedAt: now,
      },
    ],
    ...overrides,
  };
}

export const resolveUrl = (a: { bucket: string; storagePath: string }) => `https://cdn.test/${a.bucket}/${a.storagePath}`;
