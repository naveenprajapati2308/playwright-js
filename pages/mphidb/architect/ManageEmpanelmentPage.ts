import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';

/**
 * ManageEmpanelmentPage — Empanelment form tab navigation
 * Maps from: pageObjects/ArchitectEmpanelment/Manage_Empanelment.java
 */
export class ManageEmpanelmentPage extends BasePage {
  readonly appDetailsTab    : Locator;
  readonly qualificationTab : Locator;
  readonly certificateTab   : Locator;
  readonly stakeholdersTab  : Locator;
  readonly acknowledgementTab: Locator;
  readonly addNewBtn        : Locator;

  constructor(page: Page) {
    super(page);
    this.appDetailsTab     = page.locator("//*[normalize-space()='Application Details' and (contains(@class, 'nav-link') or @role='tab')] | //a[normalize-space()='Application Details']").first();
    this.qualificationTab  = page.locator("//*[normalize-space()='Qualification' and (contains(@class, 'nav-link') or @role='tab')] | //a[normalize-space()='Qualification']").first();
    this.certificateTab    = page.locator("//*[normalize-space()='Certificate Details' and (contains(@class, 'nav-link') or @role='tab')] | //a[normalize-space()='Certificate Details']").first();
    this.stakeholdersTab   = page.locator(
      "//*[(normalize-space()='Stakeholders/Other Details' or normalize-space()='Other Details') and (contains(@class, 'nav-link') or @role='tab')] | //a[normalize-space()='Stakeholders/Other Details' or normalize-space()='Other Details']"
    ).first();
    this.acknowledgementTab = page.locator("//*[normalize-space()='Acknowledgement' and (contains(@class, 'nav-link') or @role='tab')] | //a[normalize-space()='Acknowledgement']").first();
    this.addNewBtn         = page.locator(
      "//button[contains(normalize-space(),'Add New')] | //a[contains(normalize-space(),'Add New')]"
    );
  }

  /** Click "Add New" only if visible — for fresh users the form is already open. */
  async clickAddNewIfPresent() {
    try {
      if (await this.addNewBtn.first().isVisible({ timeout: 3000 })) {
        await this.addNewBtn.first().click();
      }
    } catch { /* Fresh user: form already open */ }
  }

  async isApplicationDetailsTabVisible(): Promise<boolean> {
    return this.appDetailsTab.isVisible({ timeout: 3000 }).catch(() => false);
  }

  async isQualificationTabVisible(): Promise<boolean> {
    return this.qualificationTab.isVisible({ timeout: 3000 }).catch(() => false);
  }

  async isCertificateTabVisible(): Promise<boolean> {
    return this.certificateTab.isVisible({ timeout: 3000 }).catch(() => false);
  }

  async isStakeholdersTabVisible(): Promise<boolean> {
    return this.stakeholdersTab.first().isVisible({ timeout: 3000 }).catch(() => false);
  }

  async isAcknowledgementTabVisible(): Promise<boolean> {
    return this.acknowledgementTab.isVisible({ timeout: 3000 }).catch(() => false);
  }

  async clickApplicationDetails() { await this.appDetailsTab.click(); }
  async clickQualification()      { await this.qualificationTab.click(); }
  async clickCertificateDetails() { await this.certificateTab.click(); }
  async clickStakeholdersDetails(){ await this.stakeholdersTab.first().click(); }
  async clickAcknowledgement()    { await this.acknowledgementTab.click(); }
}
