import { expect, type Page } from '@playwright/test';

//Helpers for Playwright tests 2
export async function gotoHydrated(page: Page, url: string) {
  await page.goto(url);
  await expect(page.locator('html[data-hydrated]')).toBeAttached();
}