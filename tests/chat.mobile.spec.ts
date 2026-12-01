import { test, expect } from '@playwright/test';

test.describe('phone layout', () => {
  test('shows the chat first', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('chat')).toBeInViewport();
  });

  test('the arrow slides the chat away to show channels', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Show channels' }).tap();

    await expect(page.getByTestId('chat')).not.toBeInViewport();
  });

  test('tapping a channel opens its chat', async ({ page }) => {
    await page.goto('/my-language-app');
    await page.getByRole('button', { name: 'Show channels' }).tap();
    await page.getByTestId('channel-list').getByText('Components', { exact: true }).tap();

    const chat = page.getByTestId('chat');
    await expect(chat).toBeInViewport();
    await expect(chat.getByText('Components', { exact: true })).toBeVisible();
    await expect(page).toHaveURL(/\/my-language-app\/components$/);
  });

  test("tapping the arrow slides back to chat", async ({ page }) => {
    await page.goto('/');
    const chat = page.getByTestId('chat');

    await page.getByRole('button', { name: 'Show channels' }).tap();
    await expect(chat).not.toBeInViewport();

    await page.getByRole('button', { name: 'Back to chat' }).tap();
    await expect(chat).toBeInViewport();
  });
});