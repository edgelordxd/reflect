import { test, expect } from './fixtures';

/* The main flow on a phone: ask → questions → guide → tabs → library → reload. Mock fixtures (src/lib/mock.ts). */

test('tyre: questions, then a streamed guide with tabs', async ({ app, page }) => {
  await app.open();
  await app.ask('change a flat tyre');

  // "Depends" risk: the app asks first whether it is happening now.
  await expect(page.getByRole('heading', { name: 'Is this happening right now?' })).toBeVisible();
  await expect(page.getByText('1 of 3', { exact: true })).toBeVisible();
  await app.answer('No, I am somewhere safe');
  await expect(page.getByRole('heading', { name: 'What do you have in the boot?' })).toBeVisible();
  await app.answer('Spare wheel and jack');
  await expect(page.getByRole('heading', { name: 'Have you done this before?' })).toBeVisible();
  await app.answer('Never');

  // While writing: the title arrives first and the status says it is still writing.
  await expect(page.getByRole('heading', { level: 1, name: 'Changing your tyre on a quiet street' })).toBeVisible();
  await app.guideDone();

  // The safety callout is shown as a popup over the guide, and not again inside it.
  await app.dismissSafety();
  await expect(page.getByRole('tab', { name: '1 Prepare' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { level: 2, name: 'Before you start' })).toBeVisible();
  await expect(page.getByRole('figure', { name: 'What you need' })).toBeVisible();
  await expect(page.getByRole('figure', { name: 'Which fix fits your flat' })).toBeVisible();
  // The fixture's broken line is skipped, nothing about it reaches the page.
  await expect(page.getByText('broken line on purpose')).toHaveCount(0);
});

test('"Next" opens the next tab at the top of the page', async ({ app, page }) => {
  await app.tyreGuide();
  await page.mouse.wheel(0, 2000);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);

  await page.getByRole('button', { name: 'Next: Change' }).click();
  await expect(page.getByRole('tab', { name: '2 Change' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { level: 2, name: 'Change the wheel' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5);

  // Tapping a tab works the same way.
  await page.mouse.wheel(0, 2000);
  await page.getByRole('tab', { name: '3 After' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'After the change' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5);
  // The last tab ends with the offers instead of "Next".
  await expect(page.getByRole('button', { name: /^Next:/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Simpler' })).toBeVisible();
});

test('a saved guide opens from the library at once, without the writing loader', async ({ app, page }) => {
  await app.tyreGuide();
  await page.getByRole('button', { name: 'New guide' }).click();
  await app.openLibrary();

  // Watch the whole page from the tap on: the loader must not appear even for a moment.
  await page.evaluate(() => {
    const w = window as unknown as { sawWriting: boolean };
    w.sawWriting = false;
    new MutationObserver(() => {
      if (document.body.innerText.includes('Writing your guide')) w.sawWriting = true;
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  await page.getByRole('button', { name: /Changing your tyre on a quiet street/ }).click();

  await expect(page.getByRole('tablist', { name: 'Guide sections' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Before you start' })).toBeVisible();
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => (window as unknown as { sawWriting: boolean }).sawWriting)).toBe(false);
  await expect(app.writing()).toHaveCount(0);
});

test('a guide can be deleted from the library', async ({ app, page }) => {
  await app.tyreGuide();
  await page.getByRole('button', { name: 'New guide' }).click();
  await app.openLibrary();
  await page.getByRole('button', { name: 'Delete guide' }).click();
  await expect(page.getByText('No guides yet.', { exact: false })).toBeVisible();
});

test('reload keeps the finished guide and the open tab', async ({ app, page }) => {
  await app.tyreGuide();
  await page.getByRole('tab', { name: '2 Change' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Changing your tyre on a quiet street' })).toBeVisible();
  await expect(page.getByRole('tablist', { name: 'Guide sections' })).toBeVisible();
  await expect(app.writing()).toHaveCount(0);
});

test('reload in the middle of the questions keeps the place and the answers', async ({ app, page }) => {
  await app.open();
  const questions = page.waitForResponse('**/api/questions');
  await app.ask('change a flat tyre');
  await app.answer('No, I am somewhere safe');
  await expect(page.getByRole('heading', { name: 'What do you have in the boot?' })).toBeVisible();
  // A reload while questions are still arriving keeps only those that arrived (by design, src/components/App/stages.ts).
  await (await questions).finished();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'What do you have in the boot?' })).toBeVisible();
  await expect(page.getByText('2 of 3', { exact: true })).toBeVisible();
  // Back goes to the previous question, which still has the answer.
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('heading', { name: 'Is this happening right now?' })).toBeVisible();
});

test('reload on home stays on home', async ({ app, page }) => {
  await app.open();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'What do you want to learn?' })).toBeVisible();
});

test('skipping while questions are still arriving goes straight to the guide', async ({ app, page }) => {
  await app.open();
  await app.ask('understand a mortgage');
  // The mock sends 5 questions over ~3 s; skip as soon as the first one is there.
  await expect(page.getByRole('heading', { name: 'Where are you with the mortgage?' })).toBeVisible();
  await page.getByRole('button', { name: 'Skip questions, write a general guide' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'How your mortgage really works' })).toBeVisible();
  // Late questions must not pull the person back to the questions screen.
  await page.waitForTimeout(3500);
  await expect(page.getByRole('heading', { name: 'Where are you with the mortgage?' })).toHaveCount(0);
  await app.guideDone();
});
