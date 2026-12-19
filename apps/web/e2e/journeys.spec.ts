import { expect, type Page, test } from '@playwright/test';
import { ADMIN_EMAIL, ADMIN_PASSWORD, FakeBackend } from './support/fake-backend';

let backend: FakeBackend;

test.beforeEach(async ({ page }) => {
  backend = new FakeBackend();
  await backend.install(page);
});

async function signIn(page: Page) {
  await page.goto('/admin/login');
  await page.getByLabel('Email').fill(ADMIN_EMAIL);
  await page.getByLabel('Password').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test.describe('visitor journeys', () => {
  test('1. opens the homepage', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Sample Portfolio Owner' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Fault Code Reader' })).toBeVisible();
  });

  test('2. browses projects and filters by category', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation').first().getByRole('link', { name: 'Projects' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Fault Code Reader' })).toBeVisible();
    await page
      .getByRole('link', { name: 'Networking' })
      .or(page.getByRole('button', { name: 'Networking' }))
      .first()
      .click();
    await expect(page.getByRole('link', { name: 'Fault Code Reader' })).toHaveCount(0);
  });

  test('3. opens a project case study', async ({ page }) => {
    await page.goto('/projects');
    await page.getByRole('link', { name: 'Fault Code Reader' }).click();
    await expect(page).toHaveURL(/\/projects\/fault-code-reader$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Fault Code Reader' })).toBeVisible();
    await expect(page.getByText('Drivers cannot interpret fault codes.')).toBeVisible();
  });

  test('4. submits a contact message', async ({ page }) => {
    await page.goto('/contact');
    await page.getByLabel('Name').fill('Esi Visitor');
    await page.getByLabel('Email').fill('esi@example.test');
    await page.getByLabel('Subject').fill('Collaboration');
    await page.getByRole('textbox', { name: 'Message' }).fill('I would like to talk about a networking project.');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('heading', { name: 'Message sent' })).toBeVisible();
    expect(backend.requests.filter((r) => r.method === 'POST' && r.path === '/contact-messages')).toEqual([
      expect.objectContaining({
        body: {
          fullName: 'Esi Visitor',
          email: 'esi@example.test',
          subject: 'Collaboration',
          message: 'I would like to talk about a networking project.',
        },
      }),
    ]);
  });
});

test.describe('administrator journeys', () => {
  test('5. logs in, and a wrong password is refused', async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel('Email').fill(ADMIN_EMAIL);
    await page.getByLabel('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('alert')).toContainText('Incorrect email or password.');
    await signIn(page);
    await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
  });

  test('6–7, 9. creates a draft, edits and publishes it, and visitors then see it', async ({ page }) => {
    await signIn(page);
    await page.goto('/admin/projects/new');
    await page.getByLabel('Title').fill('Network Health Board');
    await expect(page.getByLabel('Slug')).toHaveValue('network-health-board');
    await page.getByLabel('Short description').fill('Shows device status for a small office network.');
    await page.getByLabel('Overview', { exact: true }).fill('A monitoring board built on SNMP polling.');
    await page.getByLabel('Category').selectOption({ label: 'Networking' });
    await page.getByRole('group', { name: 'Technologies' }).getByLabel('TypeScript').check();
    await page.getByRole('button', { name: 'Create project' }).click();
    await expect(page.getByText('Created “Network Health Board” as a draft.')).toBeVisible();

    // A draft is not public.
    const visitor = await page.context().newPage();
    await backend.install(visitor);
    await visitor.goto('/projects/network-health-board');
    await expect(visitor.getByRole('heading', { level: 1, name: 'Project not found' })).toBeVisible();

    await page.getByRole('link', { name: 'Edit Network Health Board' }).click();
    await page.getByLabel('Short description').fill('Live device status and alerts for a small office network.');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Saved changes to “Network Health Board”.')).toBeVisible();
    await page.getByRole('link', { name: 'Edit Network Health Board' }).click();
    await page.getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByText('Published: visible in the public catalogue.')).toBeVisible();

    await visitor.goto('/projects');
    await expect(visitor.getByRole('link', { name: 'Network Health Board' })).toBeVisible();
    await expect(visitor.getByText('Live device status and alerts for a small office network.')).toBeVisible();
    await visitor.getByRole('link', { name: 'Network Health Board' }).click();
    await expect(visitor.getByRole('heading', { level: 1, name: 'Network Health Board' })).toBeVisible();
  });

  test('8. views a contact message and marks it read', async ({ page }) => {
    await signIn(page);
    await page.goto('/admin/messages');
    await page.getByRole('link', { name: /Question about the fault code reader/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Question about the fault code reader' })).toBeVisible();
    await expect(page.getByText('Does the reader work with older vehicles?')).toBeVisible();
    await page.getByRole('button', { name: 'Mark as read' }).click();
    await expect.poll(() => backend.messages[0]!.status).toBe('READ');
  });

  test('admin pages are unavailable without signing in', async ({ page }) => {
    await page.goto('/admin/projects');
    await expect(page).toHaveURL(/\/admin\/login$/);
    expect(backend.requests.some((r) => r.path.startsWith('/admin') && r.path !== '/admin/me')).toBe(false);
  });
});
