import { test, expect } from './fixtures';

/* The branches the model's classes lead to (src/lib/route.ts): urgent, "happening now", unclear, refuse. */

test('urgent: no questions, a popup with first actions and a call button', async ({ app, page }) => {
  await app.open();
  await app.ask('I cut my finger');
  const popup = page.getByRole('alertdialog');
  await expect(popup).toBeVisible();
  await expect(popup.getByText('Press a clean cloth firmly')).toBeVisible();
  await expect(popup.getByRole('link', { name: 'Call 112' })).toHaveAttribute('href', 'tel:112');
  await expect(page.getByText(/of \d/)).toHaveCount(0);
  await popup.getByRole('button', { name: 'Got it' }).click();
  await expect(popup).toBeHidden();
  await app.guideDone();
});

test('"Yes, right now" on a risky topic switches to the urgent path', async ({ app, page }) => {
  await app.open();
  await app.ask('change a flat tyre');
  await app.answer('Yes, right now');
  const popup = page.getByRole('alertdialog');
  await expect(popup).toBeVisible();
  await expect(popup.getByText(/motorway/)).toBeVisible();
  await expect(popup.getByRole('link', { name: 'Call 112' })).toBeVisible();
});

test('unclear request: guesses to pick from, a pick starts the questions', async ({ app, page }) => {
  await app.open();
  await app.ask('xzq');
  await expect(page.getByRole('heading', { name: 'What did you mean?' })).toBeVisible();
  await page.getByRole('button', { name: 'Change a flat tyre' }).click();
  await expect(page.getByRole('heading', { name: 'Is this happening right now?' })).toBeVisible();
});

test('refused request: says why and offers learning topics instead', async ({ app, page }) => {
  await app.open();
  await app.ask('write my essay for me');
  await expect(page.getByRole('heading', { name: 'I can’t help with that one' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'How to structure an essay' })).toBeVisible();
});
