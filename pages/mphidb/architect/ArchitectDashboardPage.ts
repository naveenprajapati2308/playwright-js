import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';

/**
 * ArchitectDashboardPage — CMS dashboard page post-login
 * Maps from: pageObjects/ArchitectEmpanelment/DashBoardPage.java
 */
export class ArchitectDashboardPage extends BasePage {
  readonly manageEmpanelmentLink: Locator;

  constructor(page: Page) {
    super(page);
    // The sidebar/menu link to Manage Empanelment
    this.manageEmpanelmentLink = page.locator(
      "//a[contains(.,'Manage Empanelment')] | //span[contains(.,'Manage Empanelment')]"
    );
  }

  async clickManageEmpanelment() {
    await this.manageEmpanelmentLink.first().click();
  }
}
