import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';
import { acceptModalOk } from '../../../tests/utils/alert-utils';

/**
 * RedevelopmentPage — Redevelopment land type creation form
 * Maps from: pageObjects/LandModule/Redevelopment.java
 */
export class RedevelopmentPage extends BasePage {
  readonly acquiredLandTypeSelect: Locator;
  readonly landSourceSelect      : Locator;
  readonly landNameField          : Locator;
  readonly createButton           : Locator;

  constructor(page: Page) {
    super(page);
    this.acquiredLandTypeSelect = page.locator("select[name='aqcuired_id']");
    this.landSourceSelect       = page.locator("//label[contains(.,'Land Source') or contains(.,'Select Land')]/following::select[1]");
    this.landNameField          = page.locator("//input[@id='land_name']");
    this.createButton           = page.locator("//button[normalize-space()='Create']");
  }

  async selectAcquiredLandType(landType: string) {
    await this.acquiredLandTypeSelect.selectOption({ label: landType });
  }

  async selectLandSource(existingLandName: string) {
    await this.landSourceSelect.selectOption({ label: existingLandName });
    await this.page.waitForLoadState('load');
  }

  async enterLandName(name: string) {
    await this.landNameField.fill(name);
  }

  async selectKhasraForRedevelopment(khasraNumberText: string, areaToExtract: string) {
    const rowCheckbox = this.page.locator(`//tr[td[contains(text(),'${khasraNumberText}')]]//input[@type='checkbox']`);
    await rowCheckbox.click();

    const areaInput = this.page.locator(`//tr[td[contains(text(),'${khasraNumberText}')]]//input[contains(@id,'area') or contains(@name,'area')]`);
    await areaInput.fill(areaToExtract);
  }

  async clickCreateButton() {
    await this.createButton.click();
    await acceptModalOk(this.page, 8000);
  }
}
