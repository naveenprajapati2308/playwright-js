import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';

/**
 * StakeholderPage — Empanelment form: Stakeholders/Other Details tab
 * Maps from: pageObjects/ArchitectEmpanelment/Stakeholder_otherDetails.java
 */
export class StakeholderPage extends BasePage {
  // Partner/shareholder section
  readonly addPartnerBtn       : Locator;
  readonly partnerNameField    : Locator;
  readonly partnerMobileField  : Locator;
  readonly partnerEmailField   : Locator;
  readonly partnerDesignField  : Locator;
  readonly partnerShareField   : Locator;
  readonly partnerSaveBtn      : Locator;

  // Other details section
  readonly townPlannersField   : Locator;
  readonly indianArchField     : Locator;
  readonly empanelmentField    : Locator;
  readonly otherDetailsSaveBtn : Locator;

  constructor(page: Page) {
    super(page);
    this.addPartnerBtn        = page.locator("//button[normalize-space()='+ Add Partner']");
    this.partnerNameField     = page.locator("input[name='modal.name']");
    this.partnerMobileField   = page.locator("input[name='modal.mobile_no']");
    this.partnerEmailField    = page.locator("input[name='modal.email']");
    this.partnerDesignField   = page.locator("input[name='modal.designation']");
    this.partnerShareField    = page.locator("input[name='modal.shareholding_percent']");
    this.partnerSaveBtn       = page.locator("//button[@type='button'][normalize-space()='Save']");

    this.townPlannersField    = page.locator("textarea[name='member_of_town_planners']");
    this.indianArchField      = page.locator("textarea[name='member_of_indian_architecture']");
    this.empanelmentField     = page.locator("textarea[name='empanelment_in_mp']");
    this.otherDetailsSaveBtn  = page.locator("//div[@id='partner']//button[@type='submit']").first();
  }

  async isAddPartnerPresent(): Promise<boolean> {
    return this.addPartnerBtn.first().isVisible({ timeout: 3000 }).catch(() => false);
  }

  async isOtherDetailsSectionPresent(): Promise<boolean> {
    return this.townPlannersField.isVisible({ timeout: 3000 }).catch(() => false);
  }

  async clickAddPartner()             { await this.addPartnerBtn.first().click(); }
  async enterPartnerName(name: string){ await this.partnerNameField.fill(name); }
  async enterPartnerMobile(m: string) { await this.partnerMobileField.fill(m); }
  async enterPartnerEmail(e: string)  { await this.partnerEmailField.fill(e); }
  async enterPartnerDesignation(d: string){ await this.partnerDesignField.fill(d); }
  async enterPartnerShareholding(s: string){ await this.partnerShareField.fill(s); }
  async clickPartnerSave()            { await this.partnerSaveBtn.click(); }

  async enterTownPlanners(val: string){ await this.townPlannersField.fill(val); }
  async enterIndianArchitecture(val: string){ await this.indianArchField.fill(val); }
  async enterEmpanelment(val: string) { await this.empanelmentField.fill(val); }
  async clickOtherDetailsSave()       { await this.otherDetailsSaveBtn.click(); }
}
