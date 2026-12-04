import { test, expect } from '@playwright/test';

test.describe('front page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('has the right title', async ({ page }) => {
    await expect(page).toHaveTitle('Geo Portfolio');
  });

  test('lists the front page channels', async ({ page }) => {
    const channelList = page.getByTestId('channel-list');
    for (const name of ['general', 'PDPC Featured', 'directory', 'contact-me']) {
      await expect(channelList.getByText(name, { exact: true })).toBeVisible();
    }
  });

  test('shows the welcome message', async ({ page }) => {
    await expect(
      page.getByText("Hey, I'm Jorge. Welcome to my portfolio.")
    ).toBeVisible();
  });

  test('GeoBot says hello', async ({ page }) => {
    await expect(
      page.getByText('Feel free to ask me anything')
    ).toBeVisible({ timeout: 10_000 });
  });
});