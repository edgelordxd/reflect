import { test, expect } from './fixtures';

/* What a finished guide offers: a simpler take, a deeper round, and the expert note for big-money topics. */

test('Simpler writes a simpler guide and hides the button', async ({ app, page }) => {
  await app.tyreGuide();
  await page.getByRole('tab', { name: '3 After' }).click();
  const rewrite = page.waitForRequest(
    (r) => r.url().endsWith('/api/guide') && JSON.stringify(r.postDataJSON()).includes('simpler'),
  );
  await page.getByRole('button', { name: 'Simpler' }).click();
  await rewrite;
  await app.guideDone();
  await app.dismissSafety();
  await expect(page.getByRole('tab', { name: '1 Prepare' })).toHaveAttribute('aria-selected', 'true');
  // A simpler guide cannot get simpler: the button is gone.
  await page.getByRole('tab', { name: '3 After' }).click();
  await expect(page.getByRole('button', { name: 'Simpler' })).toHaveCount(0);
});

test('deeper round: follow-up questions, then a detailed guide', async ({ app, page }) => {
  await app.tyreGuide();
  await page.getByRole('tab', { name: '3 After' }).click();
  await page.getByRole('button', { name: 'Answer 2 more' }).click();
  await expect(page.getByRole('heading', { name: 'Do you know if your wheel nuts are locking nuts?' })).toBeVisible();
  await app.answer('No locking nuts');
  await app.answer('Just home');
  await app.guideDone();
});

test('mortgage: expert note and a loan computed by code', async ({ app, page }) => {
  await app.open();
  await app.ask('understand a mortgage');
  await expect(page.getByText('1 of 5', { exact: true })).toBeVisible();
  for (const option of ['Just exploring', '150-300k', '10-20%', '25 years', 'Fixed']) await app.answer(option);
  await app.guideDone();
  await expect(page.getByText('Not a replacement for a specialist')).toBeVisible();
  await page.getByRole('tab', { name: /Numbers/ }).click();
  await expect(page.getByText('Monthly')).toBeVisible();
});

test('check yourself: the answer and why show right after a tap, never blocking', async ({ app, page }) => {
  await app.tyreGuide();
  await page.getByRole('tab', { name: '3 After' }).click();
  const quiz = page.locator('.quiz');
  await expect(quiz.getByText('Optional')).toBeVisible();
  await quiz.getByRole('button', { name: 'Once the wheel is in the air' }).click();
  await expect(quiz.getByText('Not quite.')).toBeVisible();
  await expect(quiz.getByRole('button', { name: 'Before jacking up the car' })).toBeDisabled();
  await quiz.getByRole('button', { name: 'Up to 80 km/h' }).click();
  await expect(quiz.getByText('1 of 2 right')).toBeVisible();
});

test('key number card and sources from a search on a money topic', async ({ app, page }) => {
  // A specialist topic is searched before the guide is written: the sources come with it, no second search.
  const afterSearches: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/api/sources')) afterSearches.push(request.url());
  });
  await app.open();
  await app.ask('understand a mortgage');
  for (const option of ['Just exploring', '150-300k', '10-20%', '25 years', 'Fixed']) await app.answer(option);
  await app.guideDone();
  await page.getByRole('tab', { name: /Numbers/ }).click();
  await expect(page.locator('.stat').getByText('$1,112')).toBeVisible();
  // Long row values wrap inside the card: nothing wider than the screen, no row without its value.
  await expect(page.locator('.stat').getByText(/check it with your bank/)).toBeVisible();
  await expect(page.locator('.stat-row')).toHaveCount(3);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.getByRole('tab', { name: /Ask/ }).click();
  const sources = page.getByRole('region', { name: 'Sources' });
  await expect(sources.getByRole('link', { name: /tax\.gov\.ua/ })).toHaveAttribute('href', 'https://tax.gov.ua/');
  expect(afterSearches).toHaveLength(0);
});
