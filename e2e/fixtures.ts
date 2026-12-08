import { test as base, expect, type Page } from '@playwright/test';

/* Shared setup for every e2e test:
   - a fresh "returning visitor": intro and motion offer already seen, calm background (no moving canvas);
   - Math.random seeded, so question colours and diagram ids are the same on every run;
   - photo search answered "nothing found" (no network to Openverse/Commons in tests);
   - a separate fake IP per test, so the in-memory rate limit (12 guides an hour) never trips. */

export const test = base.extend<{ app: App }>({
  page: async ({ page }, provide) => {
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('e2e:init')) {
        sessionStorage.setItem('e2e:init', '1');
        localStorage.setItem('intro:v1', '1');
        localStorage.setItem('bgOffer:v1', '1');
        localStorage.setItem('bg:v1', 'still');
      }
      let seed = 42;
      Math.random = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };
    });
    await page.setExtraHTTPHeaders({ 'x-forwarded-for': fakeIp() });
    await page.route('**/api/photo**', (r) => r.fulfill({ json: { photo: null } }));
    await provide(page);
  },
  app: async ({ page }, provide) => {
    await provide(new App(page));
  },
});
export { expect };

/** A random address from 10.0.0.0/8: the server keys its limit by x-forwarded-for. */
const fakeIp = () => `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 250) + 1).join('.')}`;

/** Steps a person takes, in their words; tests read as the flow. */
export class App {
  constructor(readonly page: Page) {}

  async open() {
    await this.page.goto('/');
    await expect(this.page.getByRole('heading', { name: 'What do you want to learn?' })).toBeVisible();
  }

  async ask(request: string) {
    await this.page.getByRole('textbox', { name: 'What do you want to learn?' }).fill(request);
    await this.page.getByRole('button', { name: 'Continue' }).click();
  }

  async answer(option: string) {
    await this.page.getByRole('button', { name: option, exact: true }).click();
  }

  /** The guide finished writing (the guide screen is no longer aria-busy) and its tabs are there. */
  async guideDone() {
    await expect(this.page.locator('main.guide')).toHaveAttribute('aria-busy', 'false', { timeout: 20_000 });
    await expect(this.page.getByRole('tablist', { name: 'Guide sections' })).toBeVisible();
    await expect(this.writing()).toHaveCount(0);
  }

  writing() {
    return this.page.getByText(/Writing your guide/);
  }

  async dismissSafety() {
    const popup = this.page.getByRole('alertdialog');
    await expect(popup).toBeVisible();
    await popup.getByRole('button', { name: 'Got it' }).click();
    await expect(popup).toBeHidden();
  }

  /** Tyre flow to a finished guide: safe place, spare wheel, first time. */
  async tyreGuide() {
    await this.open();
    await this.ask('change a flat tyre');
    await this.answer('No, I am somewhere safe');
    await this.answer('Spare wheel and jack');
    await this.answer('Never');
    await this.guideDone();
    await this.dismissSafety();
  }

  async openLibrary() {
    await this.page.getByRole('button', { name: 'Menu' }).click();
    await this.page.getByRole('button', { name: /Your guides/ }).click();
    await expect(this.page.getByRole('heading', { name: 'Your guides' })).toBeVisible();
  }
}
