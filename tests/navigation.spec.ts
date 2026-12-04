import { test, expect } from '@playwright/test';
import { servers, serverDetails } from '../src/data';
import { slugifyChannelText } from '../src/lib/slugify';

type ServerData = { channels: { text: string }[] };

test.describe('navigation', () => {
  test('clicking a server opens it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Cynda Media Lab' }).click();

    await expect(page).toHaveURL(/\/cynda-media-lab$/);
    await expect(
      page.getByTestId('channel-list').getByText('MIT and FIT Learning Hub', { exact: true })
    ).toBeVisible();
  });

  test('clicking a channel updates the URL', async ({ page }) => {
    await page.goto('/my-language-app');
    await page.getByTestId('channel-list').getByText('Components', { exact: true }).click();

    await expect(page).toHaveURL(/\/my-language-app\/components$/);
  });

  test('the Front Page button goes home', async ({ page }) => {
    await page.goto('/fabric-ventures');
    await page.getByRole('button', { name: 'Front Page' }).click();

    await expect(page).toHaveURL(/\/$/);
  });

  test('an unknown server redirects home', async ({ page }) => {
    await page.goto('/not-a-real-server');

    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe('deep links', () => {
  for (const server of servers) {
    const { channels } = serverDetails[server.slug] as ServerData;

    for (const channel of channels) {
      const url = `/${server.slug}/${slugifyChannelText(channel.text)}`;

      test(`${url} opens #${channel.text}`, async ({ page }) => {
        await page.goto(url);
        await expect(page).toHaveURL(new RegExp(`${url}$`));
        await expect(page.getByText(channel.text, { exact: true })).toHaveCount(2);
      });
    }
  }
});