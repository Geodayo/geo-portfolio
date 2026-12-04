import { test, expect, type Route } from '@playwright/test';
import { gotoHydrated } from './helpers';

test.describe('GeoBot chat', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/**', (route) => route.abort());
  });

  test('shows your message and GeoBot\'s reply', async ({ page }) => {
    let sentMessage: string | undefined;
    await page.route('**/api/chat', async (route) => {
      sentMessage = route.request().postDataJSON().message;
      await route.fulfill({ json: { reply: 'Hi! I am a fake GeoBot.', pointerTarget: null } });
    });

    // await page.goto('/');
    await gotoHydrated(page, '/');
    const input = page.getByPlaceholder('Send a message');
    await input.fill('Hello GeoBot');
    await input.press('Enter');

    await expect(page.getByText('Hello GeoBot')).toBeVisible();
    await expect(page.getByText('Hi! I am a fake GeoBot.')).toBeVisible();
    expect(sentMessage).toBe('Hello GeoBot');
  });

  test('shows the error the server sends back on failed message', async ({ page }) => {
    await page.route('**/api/chat', (route) =>
      route.fulfill({
        status: 500,
        json: { error: 'GeoBot is taking a nap.' },
      })
    );

    // await page.goto('/');
    await gotoHydrated(page, '/');
    const input = page.getByPlaceholder('Send a message');
    await input.fill('Hello GeoBot');
    await input.press('Enter');

    await expect(page.getByText('GeoBot is taking a nap.')).toBeVisible();
    await expect(page.getByPlaceholder('Send a message')).toBeEnabled();
  });

  test('shows a waiting state while GeoBot replies', async ({ page }) => {
    let pendingRoute: Route | undefined;
    await page.route('**/api/chat', (route) => { pendingRoute = route; });

    // await page.goto('/fabric-ventures');
    await gotoHydrated(page, '/fabric-ventures');
    const input = page.getByPlaceholder('Send a message');
    await input.fill('Hello GeoBot');
    await input.press('Enter');

    // While the request is held: GeoBot is typing and the input is locked
    await expect(page.getByText('GeoBot is typing...')).toBeVisible();
    await expect(page.getByPlaceholder('Waiting for a reply...')).toBeDisabled();

    // Release the request
    await expect.poll(() => pendingRoute).toBeDefined();
    await pendingRoute!.fulfill({ json: { reply: 'Sorry, I was napping.', pointerTarget: null } });

    // The waiting state ends
    await expect(page.getByText('Sorry, I was napping.')).toBeVisible();
    await expect(page.getByText('GeoBot is typing...')).toBeHidden();
    await expect(page.getByPlaceholder('Send a message')).toBeEnabled();
  });
});