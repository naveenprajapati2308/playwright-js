/**
 * Land Module — Login
 * Maps from: testCases/LandModule/login.java (TC_001)
 * @tags @mphidb @land @smoke
 */
import { test, expect } from '@playwright/test';
import { LandLoginPage }    from '../../../../pages/mphidb/land/LandLoginPage';
import { LandDashboardPage } from '../../../../pages/mphidb/land/LandDashboardPage';
import { AUTHORITY_URL, AUTHORITY_PASSWORD, AUTHORITY_CAPTCHA, EXECUTIVE_ENGINEER } from '../../../utils/config';

test.describe('Land Module — Authority Login @mphidb @land @smoke', () => {

  test('TC_001 — Authority login and navigate to Land Management', async ({ page }) => {
    await page.goto(AUTHORITY_URL);

    const login     = new LandLoginPage(page);
    const dashboard = new LandDashboardPage(page);

    await login.enterUsername(EXECUTIVE_ENGINEER);
    await login.enterPassword(AUTHORITY_PASSWORD);
    await login.enterCaptcha(AUTHORITY_CAPTCHA);
    await login.clickLogin();

    // Wait for dashboard to load
    await dashboard.landManagementLink.waitFor({ state: 'visible', timeout: 20000 });

    const welcomeText = await dashboard.getWelcomeMessage();
    expect(welcomeText).toMatch(/Welcome/i);

    await dashboard.clickLandManagement();
  });
});
