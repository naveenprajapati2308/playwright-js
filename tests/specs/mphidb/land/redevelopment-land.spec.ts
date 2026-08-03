/**
 * Land Module — Redevelopment Land Creation
 * Maps from: testCases/LandModule/RedevelopmentLandCreation.java
 *
 * Depends on a source land being forwarded first (e.g. GovernmentLand).
 * @tags @mphidb @land @regression
 */
import { test, expect } from '@playwright/test';
import { landName } from '../../../utils/config';
import { doLogin, openEditPage, doc } from './land-flow-helpers';
import { RedevelopmentPage } from '../../../../pages/mphidb/land/RedevelopmentPage';
import { LandManagementPage } from '../../../../pages/mphidb/land/LandManagementPage';
import { LandDashboardPage } from '../../../../pages/mphidb/land/LandDashboardPage';

test.describe.configure({ mode: 'serial' });

const SOURCE_LAND_NAME = landName('GovernmentLand');
const CREATED_NAME     = landName('Redevelopment');

test.describe('Redevelopment Land Creation @mphidb @land @regression', () => {

  test('TC_RD_002 — Select Redevelopment land type and select source land', async ({ page }) => {
    const dashboard = await doLogin(page);
    await dashboard.clickLandManagement();

    const land = new LandManagementPage(page);
    await land.clickCreateLandId();

    const rd = new RedevelopmentPage(page);
    await rd.selectAcquiredLandType('Redevelopment');
    // Select the Government Land we created and forwarded earlier
    await rd.selectLandSource(SOURCE_LAND_NAME);
    await rd.enterLandName(CREATED_NAME);
  });

  test('TC_RD_003 — Select khasra and create Redevelopment record', async ({ page }) => {
    const dashboard = await doLogin(page);
    await dashboard.clickLandManagement();

    const land = new LandManagementPage(page);
    await land.clickCreateLandId();

    const rd = new RedevelopmentPage(page);
    await rd.selectAcquiredLandType('Redevelopment');
    await rd.selectLandSource(SOURCE_LAND_NAME);
    await rd.enterLandName(CREATED_NAME);

    // Select khasra checkbox and enter area to extract
    await rd.selectKhasraForRedevelopment('1', '100');
    await rd.clickCreateButton();
  });

  test('TC_RD_004 — Verify Redevelopment Land is created successfully', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();

    const land = new LandManagementPage(page);
    await land.searchLand(CREATED_NAME);
    await land.clickSearchBtn();

    const status = await land.getStatusText(CREATED_NAME);
    const landId = await land.getLandId(CREATED_NAME);

    expect(status).toBe('Land Id Created');
    expect(landId).not.toBe('Draft');
  });
});
