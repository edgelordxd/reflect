import { test, expect } from '@playwright/test';

/* The presentation at /deck: keys, buttons and the #n address move between slides. */

test('deck: arrows and buttons change slides, the address keeps the slide', async ({ page }) => {
  await page.goto('/deck');
  await expect(page.getByRole('heading', { name: 'reflect' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Попередній слайд' })).toBeDisabled();

  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { name: 'Друг, який спершу питає' })).toBeVisible();
  await expect(page).toHaveURL(/#2$/);

  await page.getByRole('button', { name: 'Наступний слайд' }).click();
  await expect(page.getByRole('heading', { name: /Дорослі 22–40/ })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: /Дорослі 22–40/ })).toBeVisible();

  await page.keyboard.press('End');
  await expect(page.getByRole('heading', { name: 'Дякую' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Наступний слайд' })).toBeDisabled();
});
