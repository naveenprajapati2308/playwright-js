# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: login.spec.ts >> Login Tests @login >> [data-driven] login 2: "invalidUser" @regression
- Location: tests\specs\login.spec.ts:59:9

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('#flash')
Expected substring: "Your username is invalid"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toContainText" with timeout 10000ms
  - waiting for locator('#flash')
    - waiting for" https://the-internet.herokuapp.com/login" navigation to finish...
    - navigated to "https://the-internet.herokuapp.com/login"

```

```yaml
- link "Fork me on GitHub":
  - /url: https://github.com/tourdedave/the-internet
  - img "Fork me on GitHub"
- heading "Login Page" [level=2]
- heading "This is where you can log into the secure area. Enter tomsmith for the username and SuperSecretPassword! for the password. If the information is wrong you should see error messages." [level=4]:
  - text: This is where you can log into the secure area. Enter
  - emphasis: tomsmith
  - text: for the username and
  - emphasis: SuperSecretPassword!
  - text: for the password. If the information is wrong you should see error messages.
- text: Username
- textbox "Username"
- text: Password
- textbox "Password"
- button " Login"
- separator
- text: Powered by
- link "Elemental Selenium":
  - /url: http://elementalselenium.com/
```

# Test source

```ts
  1  | import { Page, Locator, expect } from '@playwright/test';
  2  | 
  3  | /**
  4  |  * BasePage — shared Playwright actions used by all page objects.
  5  |  */
  6  | export class BasePage {
  7  |   protected page: Page;
  8  | 
  9  |   constructor(page: Page) {
  10 |     this.page = page;
  11 |   }
  12 | 
  13 |   // ── Navigation ────────────────────────────────────────────────────────────
  14 | 
  15 |   async navigateTo(path: string) {
  16 |     await this.page.goto(path);
  17 |   }
  18 | 
  19 |   async getTitle(): Promise<string> {
  20 |     return this.page.title();
  21 |   }
  22 | 
  23 |   async getCurrentUrl(): Promise<string> {
  24 |     return this.page.url();
  25 |   }
  26 | 
  27 |   // ── Element interactions ──────────────────────────────────────────────────
  28 | 
  29 |   async click(selector: string) {
  30 |     await this.page.locator(selector).click();
  31 |   }
  32 | 
  33 |   async fill(selector: string, value: string) {
  34 |     await this.page.locator(selector).clear();
  35 |     await this.page.locator(selector).fill(value);
  36 |   }
  37 | 
  38 |   async getText(selector: string): Promise<string> {
  39 |     return (await this.page.locator(selector).innerText()).trim();
  40 |   }
  41 | 
  42 |   async getValue(selector: string): Promise<string | null> {
  43 |     return this.page.locator(selector).inputValue();
  44 |   }
  45 | 
  46 |   async selectOption(selector: string, value: string) {
  47 |     await this.page.locator(selector).selectOption({ label: value });
  48 |   }
  49 | 
  50 |   async getSelectedOption(selector: string): Promise<string> {
  51 |     const selected = await this.page.locator(`${selector} option:checked`).innerText();
  52 |     return selected.trim();
  53 |   }
  54 | 
  55 |   async isVisible(selector: string): Promise<boolean> {
  56 |     return this.page.locator(selector).isVisible();
  57 |   }
  58 | 
  59 |   async isEnabled(selector: string): Promise<boolean> {
  60 |     return this.page.locator(selector).isEnabled();
  61 |   }
  62 | 
  63 |   // ── Assertions ────────────────────────────────────────────────────────────
  64 | 
  65 |   async assertVisible(selector: string) {
  66 |     await expect(this.page.locator(selector)).toBeVisible();
  67 |   }
  68 | 
  69 |   async assertText(selector: string, text: string) {
> 70 |     await expect(this.page.locator(selector)).toContainText(text);
     |                                               ^ Error: expect(locator).toContainText(expected) failed
  71 |   }
  72 | 
  73 |   async assertUrl(path: string) {
  74 |     await expect(this.page).toHaveURL(new RegExp(path));
  75 |   }
  76 | 
  77 |   async assertTitle(text: string) {
  78 |     await expect(this.page).toHaveTitle(new RegExp(text));
  79 |   }
  80 | 
  81 |   async assertEnabled(selector: string) {
  82 |     await expect(this.page.locator(selector)).toBeEnabled();
  83 |   }
  84 | 
  85 |   async assertValue(selector: string, value: string) {
  86 |     await expect(this.page.locator(selector)).toHaveValue(value);
  87 |   }
  88 | 
  89 |   // ── Screenshot ────────────────────────────────────────────────────────────
  90 | 
  91 |   async takeScreenshot(name: string): Promise<Buffer> {
  92 |     return this.page.screenshot({ path: `reports/screenshots/${name}.png`, fullPage: true });
  93 |   }
  94 | }
  95 | 
```