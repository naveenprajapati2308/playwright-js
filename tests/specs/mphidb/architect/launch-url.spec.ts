/**
 * Architect Empanelment — Launch URL
 * Maps from: testCases/ArchitectEmpanelment/TC_001_LaunchUrl.java
 * @tags @mphidb @architect @smoke
 */
import { test, expect } from '@playwright/test';
import { ArchitectHomePage } from '../../../../pages/mphidb/architect/ArchitectHomePage';
import { CMS_URL } from '../../../utils/config';

test.describe('Architect Empanelment — Launch URL @mphidb @architect @smoke', () => {

  test('TC_001_LaunchUrl — Verify homepage elements and navigation', async ({ page }) => {
    await page.goto(CMS_URL);

    const home = new ArchitectHomePage(page);
    await home.closePopupIfVisible();

    const welcomeMsg = await home.getWelcomeMessage();
    expect(welcomeMsg.toLowerCase()).toContain('welcome to mphidb');

    // Confirm login and registration buttons are visible
    await expect(home.loginButton).toBeVisible();
    await expect(home.registerButton).toBeVisible();
  });
});
