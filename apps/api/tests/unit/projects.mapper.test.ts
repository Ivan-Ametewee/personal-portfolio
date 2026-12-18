import { describe, expect, it } from 'vitest';
import { toProjectDetailDto, toProjectSummaryDto } from '../../src/modules/projects/projects.mapper.js';
import { detailRecord, resolveUrl, summaryRecord } from '../helpers/project-fixtures.js';

describe('toProjectSummaryDto', () => {
  it('maps the catalogue fields', () => {
    expect(toProjectSummaryDto(summaryRecord(), resolveUrl)).toEqual({
      id: 'p0000000-0000-4000-8000-000000000001',
      title: 'Sample Project',
      slug: 'sample-project',
      shortDescription: 'A sample.',
      category: { name: 'Software Engineering', slug: 'software-engineering' },
      status: 'COMPLETED',
      featured: true,
      coverImage: { url: 'https://cdn.test/portfolio-public/projects/sample/cover.webp', altText: 'Dashboard screenshot' },
      technologies: [{ name: 'React', slug: 'react' }],
      startDate: '2025-01-01',
      endDate: null,
    });
  });

  it('handles a missing cover image and category', () => {
    const dto = toProjectSummaryDto(summaryRecord({ mediaAssets: [], category: null, categoryId: null }), resolveUrl);
    expect(dto.coverImage).toBeNull();
    expect(dto.category).toBeNull();
  });

  it('excludes administrative fields', () => {
    const dto = toProjectSummaryDto(summaryRecord(), resolveUrl);
    for (const field of ['published', 'publishedAt', 'displayOrder', 'createdAt', 'updatedAt', 'categoryId', 'contribution']) {
      expect(dto).not.toHaveProperty(field);
    }
  });
});

describe('toProjectDetailDto', () => {
  it('maps all public case-study fields', () => {
    const dto = toProjectDetailDto(detailRecord(), resolveUrl);
    expect(dto).toMatchObject({
      slug: 'sample-project',
      overview: 'Overview.',
      problemStatement: 'Problem.',
      objectives: ['Objective'],
      solution: 'Solution.',
      contribution: 'Contribution.',
      challenges: [],
      lessonsLearned: [],
      projectType: 'PERSONAL',
      technologies: [{ name: 'React', slug: 'react', category: 'FRONTEND' }],
      features: [{ title: 'Feature', description: 'Does things.', displayOrder: 1 }],
      media: [
        { url: 'https://cdn.test/portfolio-public/projects/sample/cover.webp', altText: 'Dashboard screenshot', caption: 'Main dashboard' },
      ],
      demo: null,
      repositoryUrl: null,
      liveUrl: null,
      startDate: '2025-01-01',
      publishedAt: '2026-01-01T00:00:00.000Z',
    });
  });

  it('exposes demo metadata only when a demo exists', () => {
    const dto = toProjectDetailDto(detailRecord({ demoType: 'INTERACTIVE', demoPath: '/demos/sample' }), resolveUrl);
    expect(dto.demo).toEqual({ enabled: true, type: 'INTERACTIVE', path: '/demos/sample' });
  });

  it('handles missing optional values consistently', () => {
    const dto = toProjectDetailDto(
      detailRecord({ problemStatement: null, solution: null, contribution: null, features: [], mediaAssets: [], objectives: null as never }),
      resolveUrl,
    );
    expect(dto).toMatchObject({ problemStatement: null, solution: null, contribution: null, features: [], media: [], objectives: [] });
  });

  it('excludes private fields', () => {
    const dto = toProjectDetailDto(detailRecord(), resolveUrl);
    for (const field of ['published', 'displayOrder', 'createdAt', 'updatedAt', 'categoryId', 'demoType', 'demoPath', 'mediaAssets', 'coverImage']) {
      expect(dto).not.toHaveProperty(field);
    }
  });
});
