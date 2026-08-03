import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';

/**
 * LoginPage — Authority portal login page
 * Maps from: pageObjects/LandModule/LoginPage.java
 */
export class LandLoginPage extends BasePage {
  readonly usernameField : Locator;
  readonly passwordField : Locator;
  readonly captchaField  : Locator;
  readonly loginButton   : Locator;

  constructor(page: Page) {
    super(page);
    this.usernameField = page.locator("//input[@placeholder='Your Username']");
    this.passwordField = page.locator("//input[@placeholder='Enter Password']");
    this.captchaField  = page.locator("//input[@placeholder='Enter CAPTCHA']");
    this.loginButton   = page.locator("//button[normalize-space()='Login']");
  }

  async enterUsername(username: string) {
    await this.usernameField.clear();
    await this.usernameField.fill(username);
  }

  async enterPassword(password: string) {
    await this.passwordField.clear();
    await this.passwordField.fill(password);
  }

  async enterCaptcha(captcha: string) {
    await this.captchaField.clear();
    await this.captchaField.fill(captcha);
  }

  async clickLogin() {
    await this.loginButton.click();
  }

  async isLoginPageDisplayed(): Promise<boolean> {
    try {
      return await this.usernameField.isVisible({ timeout: 3000 });
    } catch {
      return false;
    }
  }
}
