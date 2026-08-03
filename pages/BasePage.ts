import { Page, Locator, expect } from '@playwright/test';

/**
 * BasePage — shared Playwright actions used by all page objects.
 */
export class BasePage {
  protected page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Navigation ────────────────────────────────────────────────────────────

  async navigateTo(path: string) {
    await this.page.goto(path);
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  // ── Element interactions ──────────────────────────────────────────────────

  async click(selector: string) {
    await this.page.locator(selector).click();
  }

  async fill(selector: string, value: string) {
    await this.page.locator(selector).clear();
    await this.page.locator(selector).fill(value);
  }


  async fillReactInput(locator: Locator, value: string) {
    await locator.evaluate((el: HTMLInputElement | HTMLTextAreaElement, val: string) => {
      const proto = el.tagName === 'TEXTAREA'
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (setter) {
        setter.call(el, val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('blur', { bubbles: false }));
        el.dispatchEvent(new Event('focusout', { bubbles: true }));
      }
    }, value);
  }

  async getText(selector: string): Promise<string> {
    return (await this.page.locator(selector).innerText()).trim();
  }

  async getValue(selector: string): Promise<string | null> {
    return this.page.locator(selector).inputValue();
  }

  async selectOption(selector: string, value: string) {
    await this.page.locator(selector).selectOption({ label: value });
  }

  async getSelectedOption(selector: string): Promise<string> {
    const selected = await this.page.locator(`${selector} option:checked`).innerText();
    return selected.trim();
  }

  async isVisible(selector: string): Promise<boolean> {
    return this.page.locator(selector).isVisible();
  }

  async isEnabled(selector: string): Promise<boolean> {
    return this.page.locator(selector).isEnabled();
  }

  // ── Assertions ────────────────────────────────────────────────────────────

  async assertVisible(selector: string) {
    await expect(this.page.locator(selector)).toBeVisible();
  }

  async assertText(selector: string, text: string) {
    await expect(this.page.locator(selector)).toContainText(text);
  }

  async assertUrl(path: string) {
    await expect(this.page).toHaveURL(new RegExp(path));
  }

  async assertTitle(text: string) {
    await expect(this.page).toHaveTitle(new RegExp(text));
  }

  async assertEnabled(selector: string) {
    await expect(this.page.locator(selector)).toBeEnabled();
  }

  async assertValue(selector: string, value: string) {
    await expect(this.page.locator(selector)).toHaveValue(value);
  }

  // ── Screenshot ────────────────────────────────────────────────────────────

  async takeScreenshot(name: string): Promise<Buffer> {
    return this.page.screenshot({ path: `reports/screenshots/${name}.png`, fullPage: true });
  }
}
