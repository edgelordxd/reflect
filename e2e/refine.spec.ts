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
