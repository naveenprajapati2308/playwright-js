import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';
import { captureSweetAlertTextAndOk } from '../../../tests/utils/alert-utils';
import { fetchOtp } from '../../../tests/utils/otp-utils';

/**
 * ArchitectRegisterPage — CMS Architect registration page
 * Maps from: pageObjects/ArchitectEmpanelment/RegisterPage.java
 */
export class ArchitectRegisterPage extends BasePage {
  readonly userTypeDropdown      : Locator;
  readonly orgTypeDropdown       : Locator;
  readonly mobileField           : Locator;
  readonly sendMobileOtpBtn      : Locator;
  readonly mobileOtpField        : Locator;
  readonly verifyMobileOtpBtn    : Locator;
  readonly emailField            : Locator;
  readonly sendEmailOtpBtn       : Locator;
  readonly emailOtpField         : Locator;
  readonly verifyEmailOtpBtn     : Locator;
  readonly declarationCheckbox   : Locator;
  readonly registerBtn           : Locator;

  constructor(page: Page) {
    super(page);
    this.userTypeDropdown    = page.locator("select[name='userType']");
    this.orgTypeDropdown     = page.locator("select[name='organizationType']");
    this.mobileField         = page.locator("//input[@placeholder='Enter Mobile No.']");
    this.sendMobileOtpBtn    = page.locator("//button[normalize-space()='Send Mobile OTP']");
    this.mobileOtpField      = page.locator("//input[@placeholder='Enter Mobile OTP']");
    this.verifyMobileOtpBtn  = page.locator("//button[normalize-space()='Verify Mobile OTP']");
    this.emailField          = page.locator("input[name='email']");
    this.sendEmailOtpBtn     = page.locator("//button[normalize-space()='Send Email OTP']");
    this.emailOtpField       = page.locator("//input[@placeholder='Enter Email OTP']");
    this.verifyEmailOtpBtn   = page.locator("//button[contains(.,'Verify Email OTP')]");
    this.declarationCheckbox = page.locator("//span[@class='checkbox-icon']");
    this.registerBtn         = page.locator("//button[contains(.,'Register')]");
  }

  async selectUserType(type: string) {
    await this.userTypeDropdown.selectOption({ label: type });
  }

  async selectOrganizationType(orgType: string) {
    await this.orgTypeDropdown.selectOption({ label: orgType });
  }

  async enterMobileNumber(mobile: string) {
    await this.mobileField.clear();
    await this.mobileField.fill(mobile);
  }

  async clickSendMobileOtp() {
    await this.sendMobileOtpBtn.click();
  }

  async enterMobileOtp(otp: string) {
    await this.mobileOtpField.waitFor({ state: 'visible' });
    if (await this.mobileOtpField.isEnabled()) {
      await this.mobileOtpField.clear();
      await this.mobileOtpField.fill(otp);
    }
  }

  async clickVerifyMobileOtp() {
    await this.verifyMobileOtpBtn.click();
    await captureSweetAlertTextAndOk(this.page, 5000);
  }

  async enterEmail(email: string) {
    await this.emailField.waitFor({ state: 'visible' });
    if (await this.emailField.isEnabled()) {
      await this.emailField.clear();
      await this.emailField.fill(email);
    }
  }

  async clickSendEmailOtp() {
    await this.sendEmailOtpBtn.click();
  }

  async enterEmailOtp(otp: string) {
    await this.emailOtpField.waitFor({ state: 'visible' });
    if (await this.emailOtpField.isEnabled()) {
      await this.emailOtpField.clear();
      await this.emailOtpField.fill(otp);
    }
  }

  async clickVerifyEmailOtp() {
    await this.verifyEmailOtpBtn.click();
    await captureSweetAlertTextAndOk(this.page, 5000);
  }

  async checkDeclaration() {
    await this.declarationCheckbox.click();
  }

  async clickRegister() {
    await this.registerBtn.click();
  }

  async isRegisterButtonEnabled(): Promise<boolean> {
    return this.registerBtn.isEnabled();
  }

  /** Convenience: full OTP flow for mobile */
  async completeMobileOtpFlow(mobile: string) {
    await this.enterMobileNumber(mobile);
    await this.clickSendMobileOtp();
    const otp = await fetchOtp(this.page);
    await this.enterMobileOtp(otp);
    await this.clickVerifyMobileOtp();
  }

  /** Convenience: full OTP flow for email */
  async completeEmailOtpFlow(email: string) {
    await this.enterEmail(email);
    await this.clickSendEmailOtp();
    // OTP may appear in a SweetAlert popup on UAT — check popup first
    const { captureSweetAlertTextAndOk } = await import('../../../tests/utils/alert-utils');
    const { fetchOtp } = await import('../../../tests/utils/otp-utils');
    let otp = '';
    const otpPopup = await captureSweetAlertTextAndOk(this.page, 20000);
    if (otpPopup) {
      const m = otpPopup.match(/\b(\d{6})\b/);
      if (m) otp = m[1];
    }
    if (!otp) otp = await fetchOtp(this.page, 20000);
    await this.enterEmailOtp(otp);
    await this.clickVerifyEmailOtp();
  }
}
