/**
 * Architect Empanelment — Signup and Login Negative Tests
 * Maps from: testCases/ArchitectEmpanelment/SignupNegativeTests.java (TC_AR_001–006)
 * @tags @mphidb @architect @regression
 */
import { test, expect } from '@playwright/test';
import { ArchitectHomePage }     from '../../../../pages/mphidb/architect/ArchitectHomePage';
import { ArchitectRegisterPage } from '../../../../pages/mphidb/architect/ArchitectRegisterPage';
import { ArchitectLoginPage }    from '../../../../pages/mphidb/architect/ArchitectLoginPage';
import { CMS_URL, CMS_PASSWORD, CMS_CAPTCHA, generateMobile, generateEmail } from '../../../utils/config';
import { fetchOtp } from '../../../utils/otp-utils';
import { captureSweetAlertTextAndOk, captureUsernameAndClickOk } from '../../../utils/alert-utils';

test.describe.configure({ mode: 'serial' });

test.describe('Architect Empanelment — Signup and Login Negative Tests @mphidb @architect @regression', () => {

  let negSuiteMobile: string;
  let negSuiteEmail: string;
  let negSuiteUsername: string;

  test.beforeEach(async ({ page }) => {
    await page.goto(CMS_URL);
    const home = new ArchitectHomePage(page);
    await home.closePopupIfVisible();
  });

  test('TC_SN01 — Create base user for duplicate checks', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    negSuiteMobile = generateMobile();
    await register.completeMobileOtpFlow(negSuiteMobile);

    negSuiteEmail = generateEmail();
    await register.completeEmailOtpFlow(negSuiteEmail);

    await register.checkDeclaration();
    expect(await register.isRegisterButtonEnabled()).toBe(true);

    await register.clickRegister();
    negSuiteUsername = await captureUsernameAndClickOk(page, 15000) || '';
    expect(negSuiteUsername).not.toBe('');

    console.log(`Base user created: ${negSuiteUsername}, mobile: ${negSuiteMobile}, email: ${negSuiteEmail}`);
  });

  test('TC_SN02 — Invalid Mobile Format keeps Register disabled', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    await register.enterMobileNumber('123');
    await register.clickSendMobileOtp();

    await register.checkDeclaration();
    expect(await register.isRegisterButtonEnabled()).toBe(false);
  });

  test('TC_SN03 — Blank Mobile Number keeps Register disabled', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    await register.checkDeclaration();
    expect(await register.isRegisterButtonEnabled()).toBe(false);
  });

  test('TC_SN04 — Invalid Email Format keeps Register disabled', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    const mobile = generateMobile();
    await register.completeMobileOtpFlow(mobile);

    await register.enterEmail('testmail');
    await register.clickSendEmailOtp();

    await register.checkDeclaration();
    expect(await register.isRegisterButtonEnabled()).toBe(false);
  });

  test('TC_SN05 — Blank Email Field keeps Register disabled', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    const mobile = generateMobile();
    await register.completeMobileOtpFlow(mobile);

    await register.checkDeclaration();
    expect(await register.isRegisterButtonEnabled()).toBe(false);
  });

  test('TC_SN06 — Declaration Unchecked keeps Register disabled', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    const mobile = generateMobile();
    await register.completeMobileOtpFlow(mobile);

    const email = generateEmail();
    await register.completeEmailOtpFlow(email);

    expect(await register.isRegisterButtonEnabled()).toBe(false);
  });

  test('TC_SN07 — Duplicate Mobile Registration is rejected', async ({ page }) => {
    test.skip(!negSuiteMobile, 'Skipped because base user was not created');

    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    await register.enterMobileNumber(negSuiteMobile);
    await register.clickSendMobileOtp();

    // Check if early message is shown on alert/DOM
    const errorText = await captureSweetAlertTextAndOk(page, 5000);
    if (errorText) {
      expect(errorText.toLowerCase()).toMatch(/already|exist|registered|try again/);
      return;
    }

    const otp = await fetchOtp(page).catch(() => '111111');
    await register.enterMobileOtp(otp);
    await register.clickVerifyMobileOtp();

    const email = generateEmail();
    await register.completeEmailOtpFlow(email);

    await register.checkDeclaration();
    if (await register.isRegisterButtonEnabled()) {
      await register.clickRegister();
      const finalError = await captureSweetAlertTextAndOk(page, 5000);
      expect(finalError).not.toBeNull();
      expect(finalError!.toLowerCase()).toMatch(/already|try again/);
    }
  });

  test('TC_SN08 — Duplicate Email Registration is rejected', async ({ page }) => {
    test.skip(!negSuiteEmail, 'Skipped because base user was not created');

    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    const mobile = generateMobile();
    await register.completeMobileOtpFlow(mobile);

    await register.enterEmail(negSuiteEmail);
    await register.clickSendEmailOtp();

    const errorText = await captureSweetAlertTextAndOk(page, 5000);
    if (errorText) {
      expect(errorText.toLowerCase()).toMatch(/already|exist|registered|try again/);
      return;
    }

    const otp = await fetchOtp(page).catch(() => '111111');
    await register.enterEmailOtp(otp);
    await register.clickVerifyEmailOtp();

    await register.checkDeclaration();
    if (await register.isRegisterButtonEnabled()) {
      await register.clickRegister();
      const finalError = await captureSweetAlertTextAndOk(page, 5000);
      expect(finalError).not.toBeNull();
      expect(finalError!.toLowerCase()).toMatch(/already|try again/);
    }
  });

  test('TC_SN09 — Wrong Password Login is rejected', async ({ page }) => {
    test.skip(!negSuiteUsername, 'Skipped because base user was not created');

    const home = new ArchitectHomePage(page);
    await home.clickLogin();

    const login = new ArchitectLoginPage(page);
    await login.selectUserType('Architect');
    await login.enterUsername(negSuiteUsername);
    await login.enterPassword('WrongPass@123');
    await login.enterCaptcha(CMS_CAPTCHA);
    await login.clickLogin();

    await page.waitForTimeout(3000);
    expect(page.url()).not.toContain('dashboard');
  });

  test('TC_SN10 — Alphabetic Mobile keeps Register disabled', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    await register.enterMobileNumber('abcdefghij');
    await register.clickSendMobileOtp();

    await register.checkDeclaration();
    expect(await register.isRegisterButtonEnabled()).toBe(false);
  });

  test('TC_SN11 — 9-Digit Mobile keeps Register disabled', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    await register.enterMobileNumber('987654321');
    await register.clickSendMobileOtp();

    await register.checkDeclaration();
    expect(await register.isRegisterButtonEnabled()).toBe(false);
  });

  test('TC_SN12 — Email Without Domain keeps Register disabled', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    const mobile = generateMobile();
    await register.completeMobileOtpFlow(mobile);

    await register.enterEmail('test@');
    await register.clickSendEmailOtp();

    await register.checkDeclaration();
    expect(await register.isRegisterButtonEnabled()).toBe(false);
  });

  test('TC_SN13 — Email Containing Space keeps Register disabled', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    const mobile = generateMobile();
    await register.completeMobileOtpFlow(mobile);

    await register.enterEmail('te st@mail.com');
    await register.clickSendEmailOtp();

    await register.checkDeclaration();
    expect(await register.isRegisterButtonEnabled()).toBe(false);
  });

  test('TC_SN14 — Wrong Mobile OTP is rejected', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    await register.enterMobileNumber(generateMobile());
    await register.clickSendMobileOtp();

    await register.enterMobileOtp('000000');
    await register.clickVerifyMobileOtp();

    await register.checkDeclaration();
    expect(await register.isRegisterButtonEnabled()).toBe(false);
  });

  test('TC_SN15 — Wrong Email OTP is rejected', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();

    const register = new ArchitectRegisterPage(page);
    await register.selectUserType('Architect');
    await register.selectOrganizationType('Firm');

    const mobile = generateMobile();
    await register.completeMobileOtpFlow(mobile);

    await register.enterEmail(generateEmail());
    await register.clickSendEmailOtp();

    await register.enterEmailOtp('000000');
    await register.clickVerifyEmailOtp();

    await register.checkDeclaration();
    expect(await register.isRegisterButtonEnabled()).toBe(false);
  });

  test('TC_SN16 — Empty Username Login is rejected', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickLogin();

    const login = new ArchitectLoginPage(page);
    await login.selectUserType('Architect');
    await login.enterPassword(CMS_PASSWORD);
    await login.enterCaptcha(CMS_CAPTCHA);
    await login.clickLogin();

    await page.waitForTimeout(3000);
    expect(page.url()).not.toContain('dashboard');
  });

  test('TC_SN17 — Empty Password Login is rejected', async ({ page }) => {
    test.skip(!negSuiteUsername, 'Skipped because base user was not created');

    const home = new ArchitectHomePage(page);
    await home.clickLogin();

    const login = new ArchitectLoginPage(page);
    await login.selectUserType('Architect');
    await login.enterUsername(negSuiteUsername);
    await login.enterCaptcha(CMS_CAPTCHA);
    await login.clickLogin();

    await page.waitForTimeout(3000);
    expect(page.url()).not.toContain('dashboard');
  });

  test('TC_SN18 — Wrong Captcha Login is rejected', async ({ page }) => {
    test.skip(!negSuiteUsername, 'Skipped because base user was not created');

    const home = new ArchitectHomePage(page);
    await home.clickLogin();

    const login = new ArchitectLoginPage(page);
    await login.selectUserType('Architect');
    await login.enterUsername(negSuiteUsername);
    await login.enterPassword(CMS_PASSWORD);
    await login.enterCaptcha('0000');
    await login.clickLogin();

    await page.waitForTimeout(3000);
    expect(page.url()).not.toContain('dashboard');
  });

  test('TC_SN19 — Unregistered Username Login is rejected', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickLogin();

    const login = new ArchitectLoginPage(page);
    await login.selectUserType('Architect');
    await login.enterUsername(`nouser${Date.now()}`);
    await login.enterPassword('Whatever@123');
    await login.enterCaptcha(CMS_CAPTCHA);
    await login.clickLogin();

    await page.waitForTimeout(3000);
    expect(page.url()).not.toContain('dashboard');
  });

  test('TC_SN20 — Login Page UI is accessible', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickLogin();
    const login = new ArchitectLoginPage(page);
    await expect(login.loginBtn).toBeVisible();
  });

  test('TC_SN21 — Register Page UI is accessible', async ({ page }) => {
    const home = new ArchitectHomePage(page);
    await home.clickRegister();
    const register = new ArchitectRegisterPage(page);
    await expect(register.registerBtn).toBeVisible();
  });

  test('TC_SN22 — Correct credentials redirects correctly', async ({ page }) => {
    test.skip(!negSuiteUsername, 'Skipped because base user was not created');

    const home = new ArchitectHomePage(page);
    await home.clickLogin();

    const login = new ArchitectLoginPage(page);
    await login.selectUserType('Architect');
    await login.enterUsername(negSuiteUsername);
    await login.enterPassword(CMS_PASSWORD);
    await login.enterCaptcha(CMS_CAPTCHA);
    await login.clickLogin();

    await page.waitForURL(/change-password|dashboard/, { timeout: 20000 });
    expect(page.url()).toMatch(/change-password|dashboard/);
  });
});
