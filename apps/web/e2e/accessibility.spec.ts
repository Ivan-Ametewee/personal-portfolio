import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { ADMIN_EMAIL, ADMIN_PASSWORD, FakeBackend } from './support/fake-backend';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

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

/** Rule ids and the elements that broke them, for a readable failure message. */
async function violations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('h1').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
}

async function signIn(page: Page) {
  await page.goto('/admin/login');
  await page.getByLabel('Email').fill(ADMIN_EMAIL);
  await page.getByLabel('Password').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

/** Whether the focused element draws a visible indicator: an outline or a focus ring shadow. */
const focusIndicator = () => {
  const el = document.activeElement as HTMLElement | null;
  if (!el || el === document.body) return { tag: 'body', visible: false };
  const style = getComputedStyle(el);
  const outline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0;
  const ring = style.boxShadow !== 'none';
  const name = el.id || el.getAttribute('aria-label') || (el.textContent ?? '').trim().slice(0, 30);
  return { tag: `${el.tagName.toLowerCase()} "${name}"`, visible: outline || ring };
};

// Each check walks many pages, so allow more than the default 30 seconds.
test.describe.configure({ timeout: 180_000 });

test.beforeEach(async ({ page }) => {
  await new FakeBackend().install(page);
});

test.describe('automated WCAG checks', () => {
  test('public pages and demos have no violations', async ({ page }) => {
    for (const path of PUBLIC_PAGES) {
      await open(page, path);
      expect.soft(await violations(page), path).toEqual([]);
    }
  });

  test('admin pages have no violations', async ({ page }) => {
    await signIn(page);
    for (const path of ADMIN_PAGES) {
      await open(page, path);
      expect.soft(await violations(page), path).toEqual([]);
    }
  });

  test('interactive states have no violations', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await open(page, '/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    expect.soft(await violations(page), 'mobile menu open').toEqual([]);

    await open(page, '/contact');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText('Name is required.')).toBeVisible();
    expect.soft(await violations(page), 'contact form errors').toEqual([]);

    await open(page, '/demos/network-monitoring');
    await page.getByRole('button', { name: 'Pause polling' }).click();
    await page.getByRole('button', { name: 'Simulate an outage' }).click();
    await page.getByRole('button', { name: 'Poll now' }).click();
    expect.soft(await violations(page), 'network outage alerts').toEqual([]);
  });

  test('the dark theme colours keep sufficient contrast', async ({ page }) => {
    for (const path of ['/', '/projects/fault-code-reader', '/contact', '/demos/foresight']) {
      await open(page, path);
      await page.evaluate(() => document.documentElement.classList.add('dark'));
      expect.soft(await violations(page), `${path} (dark)`).toEqual([]);
    }
  });
});

test.describe('keyboard use', () => {
  test('the skip link moves focus to the main content', async ({ page }) => {
    await open(page, '/projects');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });

  test('every control reached with Tab shows a visible focus indicator', async ({ page }) => {
    for (const path of ['/', '/projects', '/contact', '/demos/regipay', '/admin/login']) {
      await open(page, path);
      const seen = new Set<string>();
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press('Tab');
        const focus = await page.evaluate(focusIndicator);
        if (focus.tag === 'body' || seen.has(focus.tag)) break;
        seen.add(focus.tag);
        expect.soft(focus.visible, `${path}: ${focus.tag}`).toBe(true);
      }
      expect(seen.size, `${path} has focusable controls`).toBeGreaterThan(1);
    }
  });

  test('a demo can be completed with the keyboard alone', async ({ page }) => {
    await open(page, '/demos/foresight');
    const question = page.getByRole('button', { name: 'Which customers owe me money?' });
    await question.focus();
    await page.keyboard.press('Enter');
    await expect(
      page
        .getByRole('region', { name: /answer/i })
        .or(page.getByText(/customers? owes?/))
        .first(),
    ).toBeVisible();
  });
});

test('reduced-motion preferences stop animations and transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/');
  const durations = await page.evaluate(() => {
    const probe = document.createElement('div');
    probe.className = 'animate-spin transition-colors';
    document.body.append(probe);
    const style = getComputedStyle(probe);
    return { animation: parseFloat(style.animationDuration), transition: parseFloat(style.transitionDuration) };
  });
  expect(durations.animation).toBeLessThan(0.01);
  expect(durations.transition).toBeLessThan(0.01);
});
