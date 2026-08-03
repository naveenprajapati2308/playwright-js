import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';

/**
 * ApplicationDetailsPage — Empanelment form: Application Details tab
 * Maps from: pageObjects/ArchitectEmpanelment/Application_Details.java
 */
export class ApplicationDetailsPage extends BasePage {
  // Firm type radio buttons (id 1-5 = Proprietorship, Partnership, PvtLtd, PublicLtd, LLP)
  readonly firmType1: Locator;
  readonly firmType2: Locator;
  readonly firmType3: Locator;
  readonly firmType4: Locator;
  readonly firmType5: Locator;

  // Firm fields
  readonly firmNameField        : Locator;
  readonly firmRegNoField       : Locator;
  readonly firmGstNoField       : Locator;
  readonly firmOwnerNameField   : Locator;
  readonly firmGstCopyFile      : Locator;
  readonly firmRegCopyFile      : Locator;

  // Address fields
  readonly pincodeField         : Locator;
  readonly addressField         : Locator;

  // Architect individual fields
  readonly architectNameField   : Locator;
  readonly genderSelect         : Locator;
  readonly dobField             : Locator;
  readonly photoFile            : Locator;
  readonly mobileNoField        : Locator;
  readonly primaryEmailField    : Locator;
  readonly panField             : Locator;
  readonly primaryAddressField  : Locator;

  // Experience & turnover
  readonly experienceYearsSelect : Locator;
  readonly experienceMonthsSelect: Locator;
  readonly turnoverField         : Locator;
  readonly incomeTaxField        : Locator;

  // Save button on this tab
  readonly saveBtn               : Locator;

  constructor(page: Page) {
    super(page);
    this.firmType1          = page.locator("input[id='1']");
    this.firmType2          = page.locator("input[id='2']");
    this.firmType3          = page.locator("input[id='3']");
    this.firmType4          = page.locator("input[id='4']");
    this.firmType5          = page.locator("input[id='5']");
    this.firmNameField      = page.locator("#home1 input[name='firm_name']");
    this.firmRegNoField     = page.locator("#home1 input[name='firm_registration_no']");
    this.firmGstNoField     = page.locator("#home1 input[name='firm_gst_no']");
    this.firmOwnerNameField = page.locator("#home1 input[name='firm_owner']");
    this.firmGstCopyFile    = page.locator("#home1 input[name='firm_gst_copy']");
    this.firmRegCopyFile    = page.locator("#home1 input[name='firm_registered_copy']");
    this.pincodeField       = page.locator("#home1 input[name='pincode']");
    this.addressField       = page.locator("#home1 textarea[name='address']");
    this.architectNameField = page.locator("#home1 input[name='architect_name']");
    this.genderSelect       = page.locator("#home1 select[name='gender']");
    this.dobField           = page.locator("#home1 input[name='dob']");
    this.photoFile          = page.locator("#home1 input[name='photo_file']");
    this.mobileNoField      = page.locator("#home1 input[name='mobile_no']");
    this.primaryEmailField  = page.locator("(//div[@id='home1']//input[@name='email'])[1]");
    this.panField           = page.locator("#home1 input[name='pan_no']");
    this.primaryAddressField= page.locator("#home1 textarea[name='primary_address'], #home1 input[name='address']").first();
    this.experienceYearsSelect  = page.locator("#home1 select[name='experience_years']");
    this.experienceMonthsSelect = page.locator("#home1 select[name='experience_months']");
    this.turnoverField      = page.locator("#home1 input[name='turnover_lacs']");
    this.incomeTaxField     = page.locator("#home1 input[name='income_tax_paid']");
    this.saveBtn            = page.locator("//div[@id='home1']//button[@type='submit']").first();
  }

  async getArchitectNameValue(): Promise<string> {
    return (await this.architectNameField.inputValue()) || '';
  }

  async selectFirmType1() { await this.firmType1.click(); }
  async selectFirmType2() { await this.firmType2.click(); }
  async selectFirmType3() { await this.firmType3.click(); }
  async selectFirmType4() { await this.firmType4.click(); }
  async selectFirmType5() { await this.firmType5.click(); }

  async selectRegisteredState(state: string) {
    const container = this.page.locator('div').filter({ hasText: /^Registered State \*/ }).first();
    await container.locator('[role="combobox"]').first().click();
    await this.page.locator(`//div[contains(@class,'option') and contains(text(),'${state}')]`).first().click();
  }

  async selectFirmAddressState(state: string) {
    const container = this.page.locator('div').filter({ hasText: /^State \*/ }).first();
    await container.locator('[role="combobox"]').first().click();
    await this.page.locator(`//div[contains(@class,'option') and contains(text(),'${state}')]`).first().click();
  }

  async selectFirmAddressDistrict(district: string) {
    const container = this.page.locator('div').filter({ hasText: /^District \*/ }).first();
    await container.locator('[role="combobox"]').first().click();
    await this.page.locator(`//div[contains(@class,'option') and contains(text(),'${district}')]`).first().click();
  }

  async selectRegisteredAuthorityByIndex(index: number) {
    const sel = this.page.locator("select").filter({ hasText: 'Select Registration' }).first();
    await sel.selectOption({ index: index });
  }

  async enterFirmRegisteredDate(date: string) {
    const input = this.page.locator("input[name*='date' i]").filter({ has: this.page.locator('xpath=ancestor::div[contains(., "Firm Registered Dated")]') }).first();
    if (await input.isVisible().catch(()=>false)) {
       await input.fill(date).catch(() => {});
    } else {
       // fallback locator
       await this.page.locator("input[type='date']").first().fill(date).catch(() => {});
    }
  }

  async enterFirmName(name: string)       { await this.firmNameField.fill(name); }
  async enterFirmRegNo(no: string)        { await this.firmRegNoField.fill(no); }
  async enterFirmGstNo(gst: string)       { await this.firmGstNoField.fill(gst); }
  async enterFirmOwnerName(name: string)  { await this.firmOwnerNameField.fill(name); }
  async uploadFirmGstCopy(file: string)   { await this.firmGstCopyFile.setInputFiles(file); }
  async uploadFirmRegCopy(file: string)   { await this.firmRegCopyFile.setInputFiles(file); }

  async enterPincode(pin: string)         { await this.pincodeField.fill(pin); }
  async enterAddress(addr: string)        { await this.addressField.fill(addr); }

  async fillAllEmailFields(email: string) {
    const emailInputs = this.page.locator("input[name='email'], input[type='email']");
    const count = await emailInputs.count();
    for (let i = 0; i < count; i++) {
      await emailInputs.nth(i).fill(email).catch(() => {});
    }
  }

  async enterArchitectName(name: string)  { await this.architectNameField.fill(name); }
  async selectGender(gender: string)      { await this.genderSelect.selectOption({ label: gender }); }
  async enterDob(date: string)            { await this.fillReactInput(this.dobField, date); }
  async uploadPhoto(file: string)         { await this.photoFile.setInputFiles(file); }
  async enterMobileNo(mobile: string)     { await this.mobileNoField.fill(mobile); }
  async enterPrimaryEmail(email: string)  { await this.primaryEmailField.fill(email); }
  async enterPanNo(pan: string)           { await this.panField.fill(pan); }
  async enterPrimaryAddress(addr: string) { await this.primaryAddressField.fill(addr); }
  async selectExperienceYears(y: string)  { await this.experienceYearsSelect.selectOption({ label: y }); }
  async selectExperienceMonths(m: string) { await this.experienceMonthsSelect.selectOption({ label: m }); }
  async enterTurnover(amount: string)     { await this.turnoverField.fill(amount); }
  async enterIncomeTax(amount: string)    { await this.incomeTaxField.fill(amount); }

  async clickSave() {
    await this.saveBtn.click();
  }
}
