import path from 'node:path';
import { test, expect } from './fixtures';

/* Screenshot tests: each key screen is compared with its baseline in e2e/__screenshots__. A moved button, text over
   text or a clipped tab fails here. After an intended design change: npm run e2e:update, look at the new images,
   commit them. */

const look = { stylePath: path.join(__dirname, 'screenshot.css') };
/* Viewport shots, not full-page ones: a full-page shot draws the fixed tab row in the middle of the page. */
const toBottom = (page: import('@playwright/test').Page) =>
  page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

test.beforeEach(async ({ page }) => {
  // Dates in the library and "saved at" stay the same on every run; timers keep running.
  await page.clock.setFixedTime(new Date('2026-12-08T12:00:00+02:00'));
});

test('home', async ({ app, page }) => {
  await app.open();
  await expect(page).toHaveScreenshot('home.png', look);
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page).toHaveScreenshot('home-menu.png', look);
});

test('questions', async ({ app, page }) => {
  await app.open();
  await app.ask('change a flat tyre');
  await expect(page.getByRole('heading', { name: 'Is this happening right now?' })).toBeVisible();
  await expect(page).toHaveScreenshot('question-safety.png', look);
  await app.answer('No, I am somewhere safe');
  await expect(page.getByRole('heading', { name: 'What do you have in the boot?' })).toBeVisible();
  await expect(page).toHaveScreenshot('question-2.png', look);
});

test('guide: safety popup, tabs, last tab with offers', async ({ app, page }) => {
  await app.open();
  await app.ask('change a flat tyre');
  await app.answer('No, I am somewhere safe');
  await app.answer('Spare wheel and jack');
  await app.answer('Never');
  await app.guideDone();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await expect(page).toHaveScreenshot('guide-safety-popup.png', look);
  await app.dismissSafety();
  await expect(page.getByRole('figure', { name: 'Which fix fits your flat' }).locator('svg').first()).toBeVisible();
  await expect(page).toHaveScreenshot('guide-tab-1.png', look);
  await toBottom(page);
  await expect(page).toHaveScreenshot('guide-tab-1-end.png', look);
  await page.getByRole('tab', { name: '2 Change' }).click();
  await expect(page).toHaveScreenshot('guide-tab-2.png', look);
  await page.getByRole('tab', { name: '3 After' }).click();
  await expect(page.getByRole('button', { name: 'Answer 2 more' })).toBeVisible();
  await toBottom(page);
  await expect(page).toHaveScreenshot('guide-tab-3-end.png', look);
});

test('library', async ({ app, page }) => {
  await app.tyreGuide();
  await page.getByRole('button', { name: 'New guide' }).click();
  await app.openLibrary();
  await expect(page).toHaveScreenshot('library.png', look);
});

test('urgent popup', async ({ app, page }) => {
  await app.open();
  await app.ask('I cut my finger');
  await expect(page.getByRole('alertdialog').getByRole('link', { name: 'Call 112' })).toBeVisible();
  await expect(page).toHaveScreenshot('urgent-popup.png', look);
});

test('unclear and refused', async ({ app, page }) => {
  await app.open();
  await app.ask('xzq');
  await expect(page.getByRole('heading', { name: 'What did you mean?' })).toBeVisible();
  await expect(page).toHaveScreenshot('unclear.png', look);
  await page.getByRole('button', { name: 'Back' }).click();
  await app.ask('write my essay for me');
  await expect(page.getByRole('heading', { name: 'I can’t help with that one' })).toBeVisible();
  await expect(page).toHaveScreenshot('refused.png', look);
});

test('roadmap: stages with a guide button each', async ({ app, page }) => {
  await app.open();
  await app.ask('learn to sew my own shirts');
  for (const option of ['Never', 'Not yet', 'Weekends', 'Casual cotton shirt']) await app.answer(option);
  await app.guideDone();
  await page.locator('.roadmap').scrollIntoViewIfNeeded();
  await expect(page).toHaveScreenshot('roadmap.png', look);
});
