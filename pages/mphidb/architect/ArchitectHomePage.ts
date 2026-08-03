import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';

export class ArchitectHomePage extends BasePage {
  readonly welcomeMsg     : Locator;
  readonly loginButton    : Locator;
  readonly registerButton : Locator;
  readonly gotItPopup     : Locator;

  constructor(page: Page) {
    super(page);
    this.welcomeMsg     = page.locator("//span[contains(text(),'Welcome to MPHIDB')]");
    this.loginButton    = page.locator("//span[@title='Log In']");
    this.registerButton = page.locator("//span[@title='Register']");
    this.gotItPopup     = page.locator("//button[@id='close-btn' and normalize-space()='Got It']");
  }

  async getWelcomeMessage(): Promise<string> {
    try { return (await this.welcomeMsg.innerText()).trim(); } catch { return ''; }
  }

  // The "Important Update" modal (see gotItPopup) can render several seconds after the rest
  // of the page, so an earlier closePopupIfVisible() call right after goto() can time out and
  // give up before the modal even appears — then its overlay backdrop intercepts this click
  // once it does show up. Re-checking immediately before the click catches that race.
  async clickLogin()    { await this.closePopupIfVisible(); await this.loginButton.click(); }
  async clickRegister() { await this.closePopupIfVisible(); await this.registerButton.click(); }

  async closePopupIfVisible() {
    try {
      await this.gotItPopup.waitFor({ state: 'visible', timeout: 15000 });
      await this.gotItPopup.click();
    } catch { /* no popup */ }
  }
}
