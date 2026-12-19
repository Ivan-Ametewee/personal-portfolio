import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ProjectCard } from '@/features/projects/components/ProjectCard';
import type { ProjectSummary } from '@/features/projects/projects.types';
import { PROJECT_SUMMARY } from './helpers/fetch-stub';

const base = PROJECT_SUMMARY as unknown as ProjectSummary;

function renderCard(project: Partial<ProjectSummary> = {}, headingLevel?: 'h2' | 'h3') {
  return render(
    <MemoryRouter>
      <ProjectCard project={{ ...base, ...project }} headingLevel={headingLevel} />
    </MemoryRouter>,
  );
}

describe('ProjectCard', () => {
  it('links the title to the case study and shows status, category and summary', () => {
    renderCard();
    const link = screen.getByRole('link', { name: 'Diagnostics Dashboard' });
    expect(link.getAttribute('href')).toBe('/projects/diagnostics-dashboard');
    expect(screen.getByRole('heading', { level: 3, name: 'Diagnostics Dashboard' })).toBeTruthy();
    expect(screen.getByRole('article').textContent).toContain('Status: Prototype');
    expect(screen.getByText('Software Engineering')).toBeTruthy();
    expect(screen.getByText('Reads vehicle fault codes and explains them.')).toBeTruthy();
  });

  it('lists four technologies and counts the rest', () => {
    renderCard();
    const list = screen.getByText(/TypeScript, React, Node\.js, PostgreSQL/);
    expect(list.textContent).toBe('Technologies: TypeScript, React, Node.js, PostgreSQL and 1 more');
    expect(list.textContent).not.toContain('Docker');
  });

  it('omits the technology line, category and image when there are none', () => {
    const { container } = renderCard({ technologies: [], category: null, coverImage: null });
    expect(screen.queryByText(/Technologies:/)).toBeNull();
    expect(screen.queryByText('Software Engineering')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });

  it('shows a cover image lazily, treating a missing alt text as decorative', () => {
    const { container } = renderCard({ coverImage: { url: 'https://cdn.example/cover.png', altText: null } as ProjectSummary['coverImage'] });
    const img = container.querySelector('img')!;
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('loading')).toBe('lazy');
  });

  it('can be used under a page-level heading', () => {
    renderCard({}, 'h2');
    expect(screen.getByRole('heading', { level: 2, name: 'Diagnostics Dashboard' })).toBeTruthy();
  });
});
