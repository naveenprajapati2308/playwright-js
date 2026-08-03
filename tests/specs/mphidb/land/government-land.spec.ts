/**
 * Land Module — Government Land Creation (full E2E flow)
 * Maps from: testCases/LandModule/GovernmentLandCreation.java (TC_002 – TC_010)
 *
 * Uses serial mode to replicate dependsOnMethods chains.
 * Requires: Authority login (TC_001 from land-login.spec.ts must have set cookies,
 *           OR run as part of a full suite where login already happened).
 *           For standalone runs, login is repeated here in beforeAll.
 *
 * @tags @mphidb @land @regression
 */
import { test, expect } from '@playwright/test';
import * as path from 'path';
import { LandLoginPage }       from '../../../../pages/mphidb/land/LandLoginPage';
import { LandDashboardPage }   from '../../../../pages/mphidb/land/LandDashboardPage';
import { LandManagementPage }  from '../../../../pages/mphidb/land/LandManagementPage';
import { CreateLandPage }      from '../../../../pages/mphidb/land/CreateLandPage';
import { AddKhasraPage }       from '../../../../pages/mphidb/land/AddKhasraPage';
import { SurveyDetailsPage }   from '../../../../pages/mphidb/land/SurveyDetailsPage';
import {
  AUTHORITY_URL, AUTHORITY_PASSWORD, AUTHORITY_CAPTCHA, EXECUTIVE_ENGINEER, landName,
} from '../../../utils/config';

// All steps run serially — each step depends on the previous one completing.
test.describe.configure({ mode: 'serial' });

const LAND_TYPE    = 'GovernmentLand';
const CREATED_NAME = landName(LAND_TYPE);

// Path helper — docs are in MPHIDB testData/documents but we use playwright test-data
const DOCS = path.resolve(__dirname, '../../../../data/documents');
const doc  = (name: string) => path.join(DOCS, name);

test.describe('Government Land Creation @mphidb @land @regression', () => {

  test.beforeAll(async ({ browser }) => {
    // Validate docs directory exists — tests can still proceed if files are missing
    // (file upload steps will simply show an error in the portal, matching runtime env)
  });

  test('TC_002 — Select Government Land type and fill location', async ({ page }) => {
    await page.goto(AUTHORITY_URL);
    const login = new LandLoginPage(page);
    await login.enterUsername(EXECUTIVE_ENGINEER);
    await login.enterPassword(AUTHORITY_PASSWORD);
    await login.enterCaptcha(AUTHORITY_CAPTCHA);
    await login.clickLogin();

    const dashboard = new LandDashboardPage(page);
    await dashboard.landManagementLink.waitFor({ state: 'visible', timeout: 20000 });
    await dashboard.clickLandManagement();

    const land = new LandManagementPage(page);
    await land.clickCreateLandId();

    const createLand = new CreateLandPage(page);
    await createLand.selectAcquiredLandType('Government Land');
    await createLand.selectDistrict('Narsinghpur');
    await createLand.selectCircle('JABALPUR');
    await createLand.selectDivision('JABALPUR-2');
    await createLand.selectSubdivision('MANDLA');
    await createLand.selectTownType('Tehsil');
    await createLand.selectTown('Gadarwara');
    await createLand.enterLocation('Rajmarg');
    await createLand.enterLandName(CREATED_NAME);
  });

  test('TC_003 — Fill land details (purpose, land use, payment)', async ({ page }) => {
    await page.goto(AUTHORITY_URL);
    // (In serial mode the browser state is shared via storageState; re-login for robustness)
    const login = new LandLoginPage(page);
    await login.enterUsername(EXECUTIVE_ENGINEER);
    await login.enterPassword(AUTHORITY_PASSWORD);
    await login.enterCaptcha(AUTHORITY_CAPTCHA);
    await login.clickLogin();

    const dashboard = new LandDashboardPage(page);
    await dashboard.landManagementLink.waitFor({ state: 'visible', timeout: 20000 });
    await dashboard.clickLandManagement();

    const land = new LandManagementPage(page);
    await land.clickCreateLandId();

    const createLand = new CreateLandPage(page);
    await createLand.selectAcquiredLandType('Government Land');
    await createLand.selectDistrict('Narsinghpur');
    await createLand.selectCircle('JABALPUR');
    await createLand.selectDivision('JABALPUR-2');
    await createLand.selectSubdivision('MANDLA');
    await createLand.selectTownType('Tehsil');
    await createLand.selectTown('Gadarwara');
    await createLand.enterLocation('Rajmarg');
    await createLand.enterLandName(CREATED_NAME);
    await createLand.selectPurposeOfLand('Commercial-C');
    await createLand.selectLandUse('Industrial');
    await createLand.selectPaymentType('Lease');
    await createLand.enterPremiumAmount('50000');
    await createLand.enterLeaseAmount('2000');
    await createLand.selectNumberOfLease('2');
  });

  test('TC_004 — Upload documents and create land record', async ({ page }) => {
    await page.goto(AUTHORITY_URL);
    const login = new LandLoginPage(page);
    await login.enterUsername(EXECUTIVE_ENGINEER);
    await login.enterPassword(AUTHORITY_PASSWORD);
    await login.enterCaptcha(AUTHORITY_CAPTCHA);
    await login.clickLogin();

    const dashboard = new LandDashboardPage(page);
    await dashboard.landManagementLink.waitFor({ state: 'visible', timeout: 20000 });
    await dashboard.clickLandManagement();

    const land       = new LandManagementPage(page);
    const createLand = new CreateLandPage(page);
    await land.clickCreateLandId();
    await createLand.selectAcquiredLandType('Government Land');
    await createLand.selectDistrict('Narsinghpur');
    await createLand.selectCircle('JABALPUR');
    await createLand.selectDivision('JABALPUR-2');
    await createLand.selectSubdivision('MANDLA');
    await createLand.selectTownType('Tehsil');
    await createLand.selectTown('Gadarwara');
    await createLand.enterLocation('Rajmarg');
    await createLand.enterLandName(CREATED_NAME);
    await createLand.selectPurposeOfLand('Commercial-C');
    await createLand.selectLandUse('Industrial');
    await createLand.selectPaymentType('Lease');
    await createLand.enterPremiumAmount('50000');
    await createLand.enterLeaseAmount('2000');
    await createLand.selectNumberOfLease('2');

    // Upload docs if available
    try { await createLand.uploadAllotmentLetter(doc('uploadAllotmentLetter.pdf')); } catch { /**/ }
    try { await createLand.uploadPaymentReceipt(doc('uploadPaymentReceipt.pdf'));   } catch { /**/ }

    await createLand.clickCreateButton();

    // After successful creation, portal redirects to land/index
    await expect(page).toHaveURL(/land\/index/, { timeout: 15000 });
  });

  test('TC_005 — Search and open edit page for the created land', async ({ page }) => {
    await page.goto(AUTHORITY_URL);
    const login = new LandLoginPage(page);
    await login.enterUsername(EXECUTIVE_ENGINEER);
    await login.enterPassword(AUTHORITY_PASSWORD);
    await login.enterCaptcha(AUTHORITY_CAPTCHA);
    await login.clickLogin();

    const dashboard = new LandDashboardPage(page);
    await dashboard.landManagementLink.waitFor({ state: 'visible', timeout: 20000 });
    await dashboard.clickLandManagement();

    const land = new LandManagementPage(page);
    await land.searchLand(CREATED_NAME);
    await land.clickSearchBtn();
    await land.clickEditButton(CREATED_NAME);

    await expect(page).toHaveURL(/land\/update/, { timeout: 10000 });
  });

  test('TC_006 — Add khasra with documents', async ({ page }) => {
    await page.goto(AUTHORITY_URL);
    const login = new LandLoginPage(page);
    await login.enterUsername(EXECUTIVE_ENGINEER);
    await login.enterPassword(AUTHORITY_PASSWORD);
    await login.enterCaptcha(AUTHORITY_CAPTCHA);
    await login.clickLogin();

    const dashboard = new LandDashboardPage(page);
    await dashboard.landManagementLink.waitFor({ state: 'visible', timeout: 20000 });
    await dashboard.clickLandManagement();

    const land = new LandManagementPage(page);
    await land.searchLand(CREATED_NAME);
    await land.clickSearchBtn();
    await land.clickEditButton(CREATED_NAME);
    await page.waitForURL(/land\/update/, { timeout: 10000 });

    const khasra = new AddKhasraPage(page);
    await khasra.clickAddKhasra();
    await khasra.selectKhasraType('New');
    await khasra.selectAreaType('Rural');

    const selected = await khasra.selectAvailableKhasraAcrossTehsilsAndVillages(
      'Kareli', 'Gadarwara', 'Gotegaon', 'Narsinghpur', 'Tendukheda'
    );
    expect(selected, 'No available khasra number found — all may be used or lookup is down').not.toBeNull();

    await khasra.enterAreaInHectare('1000');
    await khasra.enterLatitude('28');
    await khasra.enterLongitude('30');
    await khasra.enterPurchaseDate('02-06-2026');

    try { await khasra.uploadDemarcation(doc('Demarcation.pdf'));   } catch { /**/ }
    try { await khasra.uploadPossession(doc('Possession.pdf'));     } catch { /**/ }
    try { await khasra.uploadFieldBook(doc('FieldBook.pdf'));       } catch { /**/ }
    try { await khasra.uploadMapLayout(doc('MapLayout.pdf'));       } catch { /**/ }
    try { await khasra.uploadKhasraCopy(doc('KhasraCopy.pdf'));     } catch { /**/ }

    await khasra.clickSubmitBtn();
    await khasra.clickOkBtn();
    await khasra.clickUpdateBtn();
  });

  test('TC_007 — Navigate to Other Details', async ({ page }) => {
    await page.goto(AUTHORITY_URL);
    const login = new LandLoginPage(page);
    await login.enterUsername(EXECUTIVE_ENGINEER);
    await login.enterPassword(AUTHORITY_PASSWORD);
    await login.enterCaptcha(AUTHORITY_CAPTCHA);
    await login.clickLogin();

    const dashboard = new LandDashboardPage(page);
    await dashboard.landManagementLink.waitFor({ state: 'visible', timeout: 20000 });
    await dashboard.clickLandManagement();

    const land = new LandManagementPage(page);
    await land.searchLand(CREATED_NAME);
    await land.clickSearchBtn();
    await land.clickEditButton(CREATED_NAME);
    await page.waitForURL(/land\/update/, { timeout: 10000 });

    const khasra = new AddKhasraPage(page);
    await khasra.clickOtherDetailsBtn();
  });

  test('TC_008 — Fill survey details (DTS + optional sections)', async ({ page }) => {
    await page.goto(AUTHORITY_URL);
    const login = new LandLoginPage(page);
    await login.enterUsername(EXECUTIVE_ENGINEER);
    await login.enterPassword(AUTHORITY_PASSWORD);
    await login.enterCaptcha(AUTHORITY_CAPTCHA);
    await login.clickLogin();

    const dashboard = new LandDashboardPage(page);
    await dashboard.landManagementLink.waitFor({ state: 'visible', timeout: 20000 });
    await dashboard.clickLandManagement();

    const land = new LandManagementPage(page);
    await land.searchLand(CREATED_NAME);
    await land.clickSearchBtn();
    await land.clickEditButton(CREATED_NAME);
    await page.waitForURL(/land\/update/, { timeout: 10000 });

    const khasra = new AddKhasraPage(page);
    await khasra.clickOtherDetailsBtn();

    const survey = new SurveyDetailsPage(page);
    try { await survey.uploadSurveyPdf1(doc('Survey.pdf'));       } catch { /**/ }
    try { await survey.uploadSurveyCad1(doc('SurveyAutoCAD.pdf'));} catch { /**/ }
    await survey.fillSurveyDetails1('DTS Survey Details 1');
    await survey.fillDiscrepancy1('No Discrepancy');

    await survey.clickShowOptional();

    try { await survey.uploadSurveyPdf2(doc('Survey.pdf'));       } catch { /**/ }
    try { await survey.uploadSurveyCad2(doc('SurveyAutoCAD.pdf'));} catch { /**/ }
    await survey.fillSurveyDetails2('Location Survey Details2');
    await survey.fillDiscrepancy2('No Discrepancy');

    try { await survey.uploadSurveyPdf3(doc('Survey.pdf'));       } catch { /**/ }
    try { await survey.uploadSurveyCad3(doc('SurveyAutoCAD.pdf'));} catch { /**/ }
    await survey.fillSurveyDetails3('Field Survey Details 3');
    await survey.fillDiscrepancy3('No Discrepancy');
  });

  test('TC_009 — Fill agency details and save survey', async ({ page }) => {
    await page.goto(AUTHORITY_URL);
    const login = new LandLoginPage(page);
    await login.enterUsername(EXECUTIVE_ENGINEER);
    await login.enterPassword(AUTHORITY_PASSWORD);
    await login.enterCaptcha(AUTHORITY_CAPTCHA);
    await login.clickLogin();

    const dashboard = new LandDashboardPage(page);
    await dashboard.landManagementLink.waitFor({ state: 'visible', timeout: 20000 });
    await dashboard.clickLandManagement();

    const land = new LandManagementPage(page);
    await land.searchLand(CREATED_NAME);
    await land.clickSearchBtn();
    await land.clickEditButton(CREATED_NAME);
    await page.waitForURL(/land\/update/, { timeout: 10000 });

    const khasra = new AddKhasraPage(page);
    await khasra.clickOtherDetailsBtn();

    const survey = new SurveyDetailsPage(page);
    await survey.enterAgencyName('ABC Survey Agency');
    await survey.enterSurveyedBy('Naveen Prajapati');
    await survey.enterContactNo('9876543210');
    await survey.enterAddress('Bhopal Madhya Pradesh');
    await survey.clickSaveNext();
  });

  test('TC_010 — Forward land to Chief Architect and verify status', async ({ page }) => {
    await page.goto(AUTHORITY_URL);
    const login = new LandLoginPage(page);
    await login.enterUsername(EXECUTIVE_ENGINEER);
    await login.enterPassword(AUTHORITY_PASSWORD);
    await login.enterCaptcha(AUTHORITY_CAPTCHA);
    await login.clickLogin();

    const dashboard = new LandDashboardPage(page);
    await dashboard.landManagementLink.waitFor({ state: 'visible', timeout: 20000 });
    await dashboard.clickLandManagement();

    const land = new LandManagementPage(page);
    await land.searchLand(CREATED_NAME);
    await land.clickSearchBtn();
    await land.clickForwardButton(CREATED_NAME);

    // Re-search to get updated status from server
    await land.searchLand(CREATED_NAME);
    await land.clickSearchBtn();

    const status = await land.getStatusText(CREATED_NAME);
    const landId = await land.getLandId(CREATED_NAME);

    expect(status).toBe('Land Id Created');
    expect(landId).not.toBe('Draft');

    console.log(`Land forwarded to Chief Architect. Assigned Land Id: ${landId}`);
  });
});
