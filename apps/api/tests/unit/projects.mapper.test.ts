import { describe, expect, it } from 'vitest';
import { toProjectSummaryDto } from '../../src/modules/projects/projects.mapper.js';
import { resolveUrl, summaryRecord } from '../helpers/project-fixtures.js';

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
