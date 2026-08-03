import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';
import { acceptModalOk } from '../../../tests/utils/alert-utils';

/**
 * LandManagementPage — Land list, search, and action buttons
 * Maps from: pageObjects/LandModule/LandManagement.java
 */
export class LandManagementPage extends BasePage {
  readonly createLandIdLink: Locator;
  readonly searchButton    : Locator;
  readonly landNameInput   : Locator;

  constructor(page: Page) {
    super(page);
    this.createLandIdLink = page.locator("//a[normalize-space()='Create Land ID']");
    this.searchButton     = page.locator("//button[normalize-space()='Search']");
    this.landNameInput    = page.locator("//input[@name='land_name']");
  }

  async clickCreateLandId() {
    await this.createLandIdLink.click();
  }

  /**
   * Opens the Advanced Search panel (first click) and types the land name.
   */
  async searchLand(landName: string) {
    await this.searchButton.click();
    await this.landNameInput.waitFor({ state: 'visible' });
    await this.landNameInput.clear();
    await this.landNameInput.fill(landName);
  }

  async clickSearchBtn() {
    await this.searchButton.click();
  }

  /** Dynamic edit button for a specific land name row */
  async clickEditButton(landName: string) {
    const editBtn = this.page.locator(
      `//tr[td[contains(text(),'${landName}')]]//a[.//i[@data-tooltip-content='Update Land Details']]`
    );
    await editBtn.waitFor({ state: 'visible' });
    await editBtn.click();
  }

  /** Forward button — also handles the confirmation modal */
  async clickForwardButton(landName: string) {
    const fwdBtn = this.page.locator(
      `//tr[td[contains(text(),'${landName}')]]//button[.//i[contains(@data-tooltip-content,'Forward to Chief Architect')]]`
    );
    await fwdBtn.waitFor({ state: 'visible' });
    await fwdBtn.click();
    await acceptModalOk(this.page, 5000);
  }

  /** Returns the status badge text for a land row (e.g. "Draft", "Land Id Created") */
  async getStatusText(landName: string): Promise<string> {
    const badge = this.page.locator(
      `//tr[td[contains(text(),'${landName}')]]//span[contains(@class,'badge')]`
    );
    return (await badge.innerText()).trim();
  }

  /** Returns the Land Id column text (shows "Draft" until forwarded) */
  async getLandId(landName: string): Promise<string> {
    const cell = this.page.locator(
      `//tr[td[contains(text(),'${landName}')]]/td[3]`
    );
    return (await cell.innerText()).trim();
  }
}
