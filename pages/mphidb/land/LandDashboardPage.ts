import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';

/**
 * DashboardPage — Authority portal post-login dashboard
 * Maps from: pageObjects/LandModule/Dashboard.java
 */
export class LandDashboardPage extends BasePage {
  readonly welcomeMsg        : Locator;
  readonly landManagementLink: Locator;

  constructor(page: Page) {
    super(page);
    this.welcomeMsg         = page.locator("//h4[normalize-space()='Welcome to Mp Housing Board.']");
    this.landManagementLink = page.locator("//span[normalize-space()='Land Management']").first();
  }

  async getWelcomeMessage(): Promise<string> {
    try {
      return (await this.welcomeMsg.innerText()).trim();
    } catch {
      return '';
    }
  }

  async clickLandManagement() {
    await this.landManagementLink.click();
  }
}
