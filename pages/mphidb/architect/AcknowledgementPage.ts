import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';

/**
 * AcknowledgementPage — Empanelment form: Acknowledgement tab (final submit)
 * Maps from: pageObjects/ArchitectEmpanelment/Acknowledgement.java
 */
export class AcknowledgementPage extends BasePage {
  readonly remarkField    : Locator;
  readonly consentCheckbox: Locator;
  readonly termsCheckbox  : Locator;
  readonly finalSubmitBtn : Locator;

  constructor(page: Page) {
    super(page);
    this.remarkField     = page.locator("textarea[placeholder='Remark...']");
    this.consentCheckbox = page.locator("//input[@name='ack_consent'] | (//div[contains(@class,'tabpanel')]//input[@type='checkbox'])[1]").first();
    this.termsCheckbox   = page.locator("//input[@name='ack_terms'] | (//div[contains(@class,'tabpanel')]//input[@type='checkbox'])[2]").first();
    this.finalSubmitBtn  = page.locator("//div[contains(@class,'text-end')]//button[normalize-space()='Submit']");
  }

  async enterRemark(remark: string)  { await this.remarkField.fill(remark); }
  async acceptConsent()              { await this.consentCheckbox.check({ force: true }).catch(() => this.consentCheckbox.click({ force: true })); }
  async acceptTerms()                { await this.termsCheckbox.check({ force: true }).catch(() => this.termsCheckbox.click({ force: true })); }

  async isFinalSubmitEnabled(): Promise<boolean> {
    return this.finalSubmitBtn.isEnabled({ timeout: 3000 }).catch(() => false);
  }

  async clickFinalSubmit()           { await this.finalSubmitBtn.click(); }
}
