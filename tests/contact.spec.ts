import { test, expect } from '@playwright/test';

test.describe('contact form', () => {
  test.beforeEach(async ({ page }) => {
    // Safety net: any API call this file didn't fake on purpose fails
    // instead of reaching the real server.
    await page.route('**/api/**', (route) => route.abort());

    await page.goto('/');
    await page.getByTestId('channel-list').getByText('contact-me', { exact: true }).click();
  });

  test('sends the message and shows a confirmation', async ({ page }) => {
    let sentBody: unknown;
    await page.route('**/api/contact', async (route) => {
      sentBody = route.request().postDataJSON();
      await route.fulfill({ json: { ok: true } });
    });

    await page.getByLabel('Your email').fill('test@example.com');
    await page.getByLabel('Subject').fill('Hello');
    await page.getByLabel('Message', { exact: true }).fill('Testing the contact form');
    await page.getByRole('button', { name: 'Send message' }).click();

    await expect(page.getByText('Message sent ✅')).toBeVisible();
    expect(sentBody).toEqual({
      email: 'test@example.com',
      subject: 'Hello',
      message: 'Testing the contact form',
      company: '',
    });
  });

  test('shows the error the server sends back', async ({ page }) => {
    await page.route('**/api/contact', (route) =>
      route.fulfill({
        status: 429,
        json: { error: 'Too many messages — please wait a few minutes and try again.' },
      })
    );

    await page.getByLabel('Your email').fill('test@example.com');
    await page.getByLabel('Subject').fill('Hello');
    await page.getByLabel('Message', { exact: true }).fill('Testing the contact form');
    await page.getByRole('button', { name: 'Send message' }).click();

    await expect(page.getByText('Too many messages')).toBeVisible();
  });
});