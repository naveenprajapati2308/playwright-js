import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';

/**
 * ChangePasswordPage — Forced password change on first login
 * Maps from: pageObjects/ArchitectEmpanelment/ChangePasswordPage.java
 */
export class ChangePasswordPage extends BasePage {
  readonly oldPasswordField    : Locator;
  readonly newPasswordField    : Locator;
  readonly confirmPasswordField: Locator;
  readonly changePasswordBtn   : Locator;

  constructor(page: Page) {
    super(page);
    this.oldPasswordField     = page.locator("input[name='old_password'], input[placeholder*='Old Password' i], input[placeholder*='Current Password' i]");
    this.newPasswordField     = page.locator("input[name='new_password'], input[placeholder*='New Password' i]").first();
    this.confirmPasswordField = page.locator("input[name='confirm_password'], input[placeholder*='Confirm' i]");
    this.changePasswordBtn    = page.locator("//button[contains(.,'Change') or contains(.,'Update') or contains(.,'Submit')]").last();
  }

  async changePassword(oldPass: string, newPass: string) {
    await this.oldPasswordField.first().fill(oldPass);
    await this.newPasswordField.fill(newPass);
    await this.confirmPasswordField.first().fill(newPass);
    await this.changePasswordBtn.click();
  }
}
