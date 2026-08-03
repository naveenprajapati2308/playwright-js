/**
 * Land Module — Land Acquisition Act Land Creation
 * Maps from: testCases/LandModule/LandAcquisitionActLandCreation.java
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

const CREATED_NAME = landName('LandAcquisitionAct');
const CFG: LandFlowConfig = {
  landType   : 'Land Acquisition Act',
  createdName: CREATED_NAME,
  district   : 'Narsinghpur',
  circle     : 'JABALPUR',
  division   : 'JABALPUR-2',
  subdivision: 'MANDLA',
  townType   : 'Tehsil',
  town       : 'Gadarwara',
  location   : 'Rajmarg',
  landUse    : 'Industrial',
};

test.describe('Land Acquisition Act Land Creation @mphidb @land @regression', () => {

  test('TC_LA_002 — Select land type and fill location', async ({ page }) => {
    const dashboard  = await doLogin(page);
    const createLand = await openCreateLandForm(page, dashboard);
    await fillCommonLandFields(createLand, CFG);
  });

  test('TC_LA_003 — Fill land use', async ({ page }) => {
    const dashboard  = await doLogin(page);
    const createLand = await openCreateLandForm(page, dashboard);
    await fillCommonLandFields(createLand, CFG);
    await createLand.selectLandUse(CFG.landUse);
  });

  test('TC_LA_004 — Create land and verify redirect', async ({ page }) => {
    const dashboard  = await doLogin(page);
    const createLand = await openCreateLandForm(page, dashboard);
    await fillCommonLandFields(createLand, CFG);
    await fillLandUseAndCreate(createLand, CFG);
  });

  test('TC_LA_005 — Search and open edit page', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await openEditPage(page, CREATED_NAME);
  });

  test('TC_LA_006 — Add khasra', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await openEditPage(page, CREATED_NAME);
    await addStandardKhasra(page, CFG);
  });

  test('TC_LA_008-009 — Fill and save survey', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await openEditPage(page, CREATED_NAME);
    await fillAndSaveSurvey(page);
  });

  test('TC_LA_010 — Forward and verify status', async ({ page }) => {
    const dashboard = await doLogin(page);
    const d = new LandDashboardPage(page);
    await d.clickLandManagement();
    await forwardAndAssert(page, CREATED_NAME);
  });
});
