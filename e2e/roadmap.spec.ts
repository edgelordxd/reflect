import { test, expect } from './fixtures';

/* Big topics: a project gets a roadmap of stages; each stage opens its own guide and is ticked once written. */

test('project: roadmap, a stage guide, back to the plan with the stage ticked', async ({ app, page }) => {
  await app.open();
  await app.ask('learn to sew my own shirts');
  for (const option of ['Never', 'Not yet', 'Weekends', 'Casual cotton shirt']) await app.answer(option);
  await app.guideDone();

  const map = page.locator('.roadmap');
  await expect(map.getByText('7 stages')).toBeVisible();

  const stageRequest = page.waitForRequest(
    (r) => r.url().endsWith('/api/guide') && JSON.stringify(r.postDataJSON()).includes('"step"'),
  );
  await map.getByRole('button', { name: 'Open stage guide' }).nth(1).click();
  const body = (await stageRequest).postDataJSON();
  expect(body.step).toMatchObject({ n: 2, title: 'Take your measurements' });
  await app.guideDone();
  await expect(page.getByText('Stage 2 of 7 · Take your measurements')).toBeVisible();

  // The end of a stage guide offers the next stage.
  await page.getByRole('tab', { name: '3 Check' }).click();
  await expect(page.getByText('Stage 3 of 7', { exact: true })).toBeVisible();
  const nextRequest = page.waitForRequest(
    (r) => r.url().endsWith('/api/guide') && JSON.stringify(r.postDataJSON()).includes('"step"'),
  );
  await page.getByRole('button', { name: 'Next stage' }).click();
  expect((await nextRequest).postDataJSON().step).toMatchObject({ n: 3, title: 'Choose and adjust a pattern' });
  await app.guideDone();
  await expect(page.getByText('Stage 3 of 7 · Choose and adjust a pattern')).toBeVisible();

  // Back goes to the plan, not home; the written stage opens again without a new request.
  await page.getByRole('button', { name: 'Back to the plan' }).first().click();
  await expect(map.getByRole('button', { name: 'Open again' })).toHaveCount(2);
  let wrote = false;
  page.on('request', (r) => {
    if (r.url().endsWith('/api/guide')) wrote = true;
  });
  await map.getByRole('button', { name: 'Open again' }).first().click();
  await expect(page.getByText('Stage 2 of 7 · Take your measurements')).toBeVisible();
  expect(wrote).toBe(false);
});

test('switch shape: a roadmap can become one short guide', async ({ app, page }) => {
  await app.open();
  await app.ask('learn to sew my own shirts');
  for (const option of ['Never', 'Not yet', 'Weekends', 'Casual cotton shirt']) await app.answer(option);
  await app.guideDone();

  await page.getByRole('tab', { name: '3 Start' }).click();
  // A map is short already: no "Simpler" and no follow-up round on it.
  await expect(page.getByRole('button', { name: 'Simpler' })).toHaveCount(0);
  const rewrite = page.waitForRequest((r) => r.url().endsWith('/api/guide') && r.postDataJSON().roadmap === false);
  await page.getByRole('button', { name: 'One short guide' }).click();
  await rewrite;
});
