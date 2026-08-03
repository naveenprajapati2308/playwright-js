/**
 * Land Module — Deposit Work Land Creation
 * Maps from: testCases/LandModule/DepositWorkLandCreation.java (TC_DW_002 – TC_DW_010)
 * @tags @mphidb @land @regression
 */
import { test } from '@playwright/test';
import { landName } from '../../../utils/config';
import {
  doLogin, openEditPage, openCreateLandForm,
  fillCommonLandFields, fillLandUseAndCreate,
  addStandardKhasra, fillAndSaveSurvey, forwardAndAssert,
  doc, LandFlowConfig,
} from './land-flow-helpers';
import { LandDashboardPage } from '../../../../pages/mphidb/land/LandDashboardPage';

test.describe.configure({ mode: 'serial' });

const CREATED_NAME = landName('DepositWork');
const CFG: LandFlowConfig = {
  landType  : 'Deposit Work',
  createdName: CREATED_NAME,
  district  : 'Narsinghpur',
  circle    : 'JABALPUR',
  division  : 'JABALPUR-2',
  subdivision: 'MANDLA',
  townType  : 'Tehsil',
  town      : 'Gadarwara',
  location  : 'Rajmarg',
  landUse   : 'Industrial',
  fillExtraKhasraFields: async (page) => {
    // Deposit Work specific fields
    try {
      await page.locator("input[name='collector_order_date']").fill('02-06-2026');
    } catch { /**/ }
    try {
      await page.locator("input[name='file_order_copy']").setInputFiles(doc('OrderCopy.pdf'));
    } catch { /**/ }
    try {
      await page.locator("input[name='possession_date']").fill('03-06-2026');
    } catch { /**/ }
    try {
      await page.locator("textarea[name='possession_details']").fill('Possession handed over as per collector order.');
    } catch { /**/ }
    try {
      await page.locator("input[name='file_allotment_letter']").last().setInputFiles(doc('uploadAllotmentLetter.pdf'));
    } catch { /**/ }
  },
};

test.describe('Deposit Work Land Creation @mphidb @land @regression', () => {

  test('TC_DW_002 — Select Deposit Work land type and fill location', async ({ page }) => {
    const dashboard  = await doLogin(page);
    const createLand = await openCreateLandForm(page, dashboard);
    await fillCommonLandFields(createLand, CFG);
  });

  test('TC_DW_003 — Fill land use', async ({ page }) => {
    const dashboard  = await doLogin(page);
    const createLand = await openCreateLandForm(page, dashboard);
    await fillCommonLandFields(createLand, CFG);
    await createLand.selectLandUse(CFG.landUse);
  });

  test('TC_DW_004 — Create land record and verify redirect', async ({ page }) => {
    const dashboard  = await doLogin(page);
    const createLand = await openCreateLandForm(page, dashboard);
    await fillCommonLandFields(createLand, CFG);
    await fillLandUseAndCreate(createLand, CFG);
  });

  test('TC_DW_005 — Search and open edit page', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await openEditPage(page, CREATED_NAME);
  });

  test('TC_DW_006 — Add khasra with Deposit Work extra fields', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await openEditPage(page, CREATED_NAME);
    await addStandardKhasra(page, CFG);
  });

  test('TC_DW_007 — Navigate to Other Details', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await openEditPage(page, CREATED_NAME);
    const { AddKhasraPage } = await import('../../../../pages/mphidb/land/AddKhasraPage');
    const khasra = new AddKhasraPage(page);
    await khasra.clickOtherDetailsBtn();
  });

  test('TC_DW_008-009 — Fill and save survey details', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await openEditPage(page, CREATED_NAME);
    await fillAndSaveSurvey(page);
  });

  test('TC_DW_010 — Forward to Chief Architect and verify status', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await forwardAndAssert(page, CREATED_NAME);
  });
});
