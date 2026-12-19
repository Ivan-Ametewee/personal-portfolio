import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { siteUrl } from '@/config/site';
import { PROFILE, PROJECT_SUMMARY, stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const meta = (selector: string) => document.head.querySelector(selector)?.getAttribute('content') ?? null;
const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null;

beforeEach(() => {
  document.head.innerHTML = '';
  document.title = '';
});

describe('page metadata', () => {
  it.each([
    ['/about', 'About | Ivan Seyram Ametewee', 'https://portfolio.test/about'],
    ['/projects?category=networking&search=x', 'Projects | Ivan Seyram Ametewee', 'https://portfolio.test/projects'],
    ['/experience', 'Experience | Ivan Seyram Ametewee', 'https://portfolio.test/experience'],
    ['/contact', 'Contact | Ivan Seyram Ametewee', 'https://portfolio.test/contact'],
  ])('%s has a title, description, canonical URL and social tags', async (path, title, url) => {
    stubApi();
    renderRoute(path);
    await waitFor(() => expect(document.title).toBe(title));
    expect(meta('meta[name="description"]')).toBeTruthy();
    expect(canonical()).toBe(url);
    expect(meta('meta[property="og:title"]')).toBe(title);
    expect(meta('meta[property="og:url"]')).toBe(url);
    expect(meta('meta[property="og:description"]')).toBe(meta('meta[name="description"]'));
    expect(meta('meta[name="twitter:card"]')).toBe('summary');
    expect(meta('meta[name="robots"]')).toBeNull();
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
  });

  it('describes the homepage from the profile', async () => {
    stubApi();
    renderRoute('/');
    await waitFor(() => expect(meta('meta[name="description"]')).toBe(`${PROFILE.fullName}: Software Developer.`));
    expect(document.title).toBe('Ivan Seyram Ametewee');
    expect(meta('meta[property="og:type"]')).toBe('profile');
    expect(canonical()).toBe('https://portfolio.test/');
  });

  it('gives project pages project-specific metadata', async () => {
    const path = `/projects/${PROJECT_SUMMARY.slug}`;
    const { coverImage: _cover, ...summary } = PROJECT_SUMMARY;
    stubApi({
      [path]: {
        status: 200,
        data: {
          ...summary,
          overview: 'Overview.',
          problemStatement: null,
          objectives: [],
          solution: null,
          contribution: null,
          architecture: null,
          implementationDetails: null,
          challenges: [],
          lessonsLearned: [],
          projectType: 'PERSONAL',
          features: [],
          demo: null,
          repositoryUrl: null,
          liveUrl: null,
          publishedAt: null,
          technologies: [],
          media: [{ url: 'https://cdn.test/shot.webp', altText: 'Shot', caption: null }],
        },
      },
    });
    renderRoute(path);
    await waitFor(() => expect(document.title).toBe(`${PROJECT_SUMMARY.title} | Ivan Seyram Ametewee`));
    expect(meta('meta[name="description"]')).toBe(PROJECT_SUMMARY.shortDescription);
    expect(canonical()).toBe(`https://portfolio.test${path}`);
    expect(meta('meta[property="og:type"]')).toBe('article');
    expect(meta('meta[property="og:image"]')).toBe('https://cdn.test/shot.webp');
    expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
  });

  it('keeps not-found pages out of search results', async () => {
    stubApi();
    renderRoute('/projects/missing');
    await screen.findByRole('heading', { name: 'Project not found' });
    await waitFor(() => expect(meta('meta[name="robots"]')).toBe('noindex'));
    expect(document.title).toBe('Project not found | Ivan Seyram Ametewee');
    expect(canonical()).toBeNull();
  });

  it('removes noindex again when leaving a not-found page', async () => {
    stubApi();
    const { router } = renderRoute('/nowhere');
    await waitFor(() => expect(meta('meta[name="robots"]')).toBe('noindex'));
    await router.navigate('/about');
    await waitFor(() => expect(document.title).toBe('About | Ivan Seyram Ametewee'));
    expect(meta('meta[name="robots"]')).toBeNull();
  });
});

describe('siteUrl', () => {
  it('prefers VITE_APP_URL without a trailing slash and falls back to the page origin', () => {
    expect(siteUrl({ VITE_APP_URL: 'https://example.dev//' })).toBe('https://example.dev');
    expect(siteUrl({ VITE_APP_URL: '  ' })).toBe(globalThis.location.origin);
  });
});
