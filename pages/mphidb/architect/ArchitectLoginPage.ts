import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';

/**
 * ArchitectLoginPage — CMS Architect/Admin login page
 * Maps from: pageObjects/ArchitectEmpanelment/LoginPage.java
 */
export class ArchitectLoginPage extends BasePage {
  readonly userTypeDropdown: Locator;
  readonly usernameField: Locator;
  readonly passwordField: Locator;
  readonly captchaField: Locator;
  readonly loginBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.userTypeDropdown = page.locator("select[name='user_type'], select[name='userType']");
    this.usernameField = page.locator("//input[@placeholder='Enter user name' or @name='username' or @id='username']");
    this.passwordField = page.locator("//input[@placeholder='Enter password' or @type='password']");
    this.captchaField = page.locator("//input[@placeholder='Enter CAPTCHA' or @name='captcha']");
    this.loginBtn = page.locator("//button[contains(.,'Login')]");
  }

  async selectUserType(type: string) {
    await this.userTypeDropdown.first().selectOption({ label: type });
  }

  async enterUsername(username: string) {
    await this.usernameField.first().fill(username);
  }

  async enterPassword(password: string) {
    await this.passwordField.first().fill(password);
  }

  async enterCaptcha(captcha: string) {
    await this.captchaField.first().fill(captcha);
  }

  async clickLogin() {
    await this.loginBtn.first().click();
  }
}
