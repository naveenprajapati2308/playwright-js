/**
 * Land Module — Housing Redensification Land Creation
 * Maps from: testCases/LandModule/HousingRedensificationLandCreation.java
 * @tags @mphidb @land @regression
 */
import { test } from '@playwright/test';
import { landName } from '../../../utils/config';
import {
  doLogin, openEditPage, openCreateLandForm,
  fillCommonLandFields, fillLandUseAndCreate,
  addStandardKhasra, fillAndSaveSurvey, forwardAndAssert,
  LandFlowConfig,
} from './land-flow-helpers';
import { LandDashboardPage } from '../../../../pages/mphidb/land/LandDashboardPage';

test.describe.configure({ mode: 'serial' });

const CREATED_NAME = landName('HousingRedensification');
const CFG: LandFlowConfig = {
  landType   : 'Housing Redensification',
  createdName: CREATED_NAME,
  district   : 'Narsinghpur',
  circle     : 'JABALPUR',
  division   : 'JABALPUR-2',
  subdivision: 'MANDLA',
  townType   : 'Tehsil',
  town       : 'Gadarwara',
  location   : 'Rajmarg',
  landUse    : 'Residential',
};

test.describe('Housing Redensification Land Creation @mphidb @land @regression', () => {

  test('TC_HR_002 — Select land type and fill location', async ({ page }) => {
    const dashboard  = await doLogin(page);
    const createLand = await openCreateLandForm(page, dashboard);
    await fillCommonLandFields(createLand, CFG);
  });

  test('TC_HR_003 — Fill land use', async ({ page }) => {
    const dashboard  = await doLogin(page);
    const createLand = await openCreateLandForm(page, dashboard);
    await fillCommonLandFields(createLand, CFG);
    await createLand.selectLandUse(CFG.landUse);
  });

  test('TC_HR_004 — Create land and verify redirect', async ({ page }) => {
    const dashboard  = await doLogin(page);
    const createLand = await openCreateLandForm(page, dashboard);
    await fillCommonLandFields(createLand, CFG);
    await fillLandUseAndCreate(createLand, CFG);
  });

  test('TC_HR_005 — Search and open edit page', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await openEditPage(page, CREATED_NAME);
  });

  test('TC_HR_006 — Add khasra', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await openEditPage(page, CREATED_NAME);
    await addStandardKhasra(page, CFG);
  });

  test('TC_HR_008-009 — Fill and save survey details', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await openEditPage(page, CREATED_NAME);
    await fillAndSaveSurvey(page);
  });

  test('TC_HR_010 — Forward and verify status', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await forwardAndAssert(page, CREATED_NAME);
  });
});
