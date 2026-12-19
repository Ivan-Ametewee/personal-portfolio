import { expect, type Page, test } from '@playwright/test';
import { ADMIN_EMAIL, ADMIN_PASSWORD, FakeBackend } from './support/fake-backend';

const WIDTHS = [320, 375, 390, 768, 1024, 1440];
/** Tailwind's md breakpoint: below it the header shows a menu button instead of links. */
const MENU_BREAKPOINT = 768;

const PUBLIC_PAGES = [
  '/',
  '/about',
  '/projects',
  '/projects/fault-code-reader',
  '/experience',
  '/contact',
  '/demos/regipay',
  '/demos/autodoc',
  '/demos/ksji-connect',
  '/demos/foresight',
  '/demos/network-monitoring',
  '/demos/enterprise-it-solutions',
  '/no-such-page',
  '/admin/login',
];
const ADMIN_PAGES = [
  '/admin',
  '/admin/profile',
  '/admin/projects',
  '/admin/projects/new',
  '/admin/projects/proj-seed/edit',
  '/admin/experience',
  '/admin/education',
  '/admin/skills',
  '/admin/technologies',
  '/admin/media',
  '/admin/messages',
  '/admin/messages/msg-seed',
];

type Audit = { overflow: number; offenders: string[]; oversizedImages: string[]; smallTargets: string[]; smallText: string[] };

/** Measures layout problems on the current page; runs in the browser. */
function audit(): Audit {
  const vw = document.documentElement.clientWidth;
  const label = (el: Element) =>
    `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
  const visible = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !el.closest('.sr-only, [hidden]') && getComputedStyle(el).visibility !== 'hidden';
  };
  const inScroller = (el: Element) => {
    for (let p = el.parentElement; p; p = p.parentElement) if (['auto', 'scroll'].includes(getComputedStyle(p).overflowX)) return true;
    return false;
  };
  const all = [...document.body.querySelectorAll('*')].filter(visible);
  return {
    overflow: document.documentElement.scrollWidth - vw,
    offenders: all
      .filter((el) => !inScroller(el) && el.getBoundingClientRect().right > vw + 1)
      .map(label)
      .slice(0, 5),
    oversizedImages: [...document.images]
      .filter(visible)
      .filter((img) => img.getBoundingClientRect().width > (img.parentElement?.getBoundingClientRect().width ?? vw) + 1)
      .map((img) => img.alt || img.src),
    smallTargets: [...document.querySelectorAll('button, input:not([type=checkbox]):not([type=radio]), select, textarea')]
      .filter(visible)
      .filter((el) => el.getBoundingClientRect().height < 24 || el.getBoundingClientRect().width < 24)
      .map(label),
    smallText: all
      .filter((el) => [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()))
      .filter((el) => parseFloat(getComputedStyle(el).fontSize) < 12)
      .map(label)
      .slice(0, 5),
  };
}

async function checkLayout(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('h1').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  const result = await page.evaluate(audit);
  expect
    .soft(result, `${path} at ${page.viewportSize()!.width}px`)
    .toEqual({ overflow: 0, offenders: [], oversizedImages: [], smallTargets: [], smallText: [] });
}

async function signIn(page: Page) {
  await page.goto('/admin/login');
  await page.getByLabel('Email').fill(ADMIN_EMAIL);
  await page.getByLabel('Password').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

for (const width of WIDTHS) {
  test.describe(`${width}px wide`, () => {
    test.use({ viewport: { width, height: 800 } });

    test.beforeEach(async ({ page }) => {
      await new FakeBackend().install(page);
    });

    test('public pages and demos fit the screen', async ({ page }) => {
      for (const path of PUBLIC_PAGES) await checkLayout(page, path);
    });

    test('admin pages fit the screen', async ({ page }) => {
      await signIn(page);
      for (const path of ADMIN_PAGES) await checkLayout(page, path);
    });

    test('site navigation works', async ({ page }) => {
      await page.goto('/');
      const header = page.getByRole('banner');
      if (width < MENU_BREAKPOINT) {
        await header.getByRole('button', { name: 'Open menu' }).click();
        await header.getByRole('link', { name: 'Experience' }).click();
        await expect(header.getByRole('button', { name: 'Open menu' })).toBeVisible();
      } else {
        await expect(header.getByRole('button', { name: 'Open menu' })).toBeHidden();
        await header.getByRole('link', { name: 'Experience' }).click();
      }
      await expect(page.getByRole('heading', { level: 1, name: 'Experience' })).toBeVisible();
    });
  });
}
