/**
 * Shared land creation flow helper — used by all 7 land type specs
 * (DepositWork, HousingRedensification, LandAcquisitionAct, LandPulling,
 *  Private, RedensificationGovt, and Redevelopment).
 *
 * Each land type spec calls runLandCreationFlow() with its own config,
 * and overrides the khasra step when the land type needs extra fields.
 */
import { Page, expect } from '@playwright/test';
import * as path from 'path';
import { LandLoginPage }      from '../../../../pages/mphidb/land/LandLoginPage';
import { LandDashboardPage }  from '../../../../pages/mphidb/land/LandDashboardPage';
import { LandManagementPage } from '../../../../pages/mphidb/land/LandManagementPage';
import { CreateLandPage }     from '../../../../pages/mphidb/land/CreateLandPage';
import { AddKhasraPage }      from '../../../../pages/mphidb/land/AddKhasraPage';
import { SurveyDetailsPage }  from '../../../../pages/mphidb/land/SurveyDetailsPage';
import {
  AUTHORITY_URL, AUTHORITY_PASSWORD, AUTHORITY_CAPTCHA, EXECUTIVE_ENGINEER,
} from '../../../utils/config';

export const DOCS = path.resolve(__dirname, '../../../../data/documents');
export const doc  = (name: string) => path.join(DOCS, name);

export interface LandFlowConfig {
  landType        : string;   // Dropdown label, e.g. "Deposit Work"
  createdName     : string;   // Unique land name for this run
  district        : string;
  circle          : string;
  division        : string;
  subdivision     : string;
  townType        : string;
  town            : string;
  location        : string;
  landUse         : string;
  /** Optional khasra extra step — called after base khasra fields are filled */
  fillExtraKhasraFields?: (page: Page) => Promise<void>;
}

/** Logs in to the authority portal — reused by every step. */
export async function doLogin(page: Page) {
  await page.goto(AUTHORITY_URL);
  const login = new LandLoginPage(page);
  await login.enterUsername(EXECUTIVE_ENGINEER);
  await login.enterPassword(AUTHORITY_PASSWORD);
  await login.enterCaptcha(AUTHORITY_CAPTCHA);
  await login.clickLogin();
  const dashboard = new LandDashboardPage(page);
  await dashboard.landManagementLink.waitFor({ state: 'visible', timeout: 20000 });
  return dashboard;
}

/** Navigates to the Create Land ID form. */
export async function openCreateLandForm(page: Page, dashboard: LandDashboardPage) {
  await dashboard.clickLandManagement();
  const land = new LandManagementPage(page);
  await land.clickCreateLandId();
  return new CreateLandPage(page);
}

/** Fills the common location + land name fields. */
export async function fillCommonLandFields(createLand: CreateLandPage, cfg: LandFlowConfig) {
  await createLand.selectAcquiredLandType(cfg.landType);
  await createLand.selectDistrict(cfg.district);
  await createLand.selectCircle(cfg.circle);
  await createLand.selectDivision(cfg.division);
  await createLand.selectSubdivision(cfg.subdivision);
  await createLand.selectTownType(cfg.townType);
  await createLand.selectTown(cfg.town);
  await createLand.enterLocation(cfg.location);
  await createLand.enterLandName(cfg.createdName);
}

/** Fills land use and clicks Create. */
export async function fillLandUseAndCreate(createLand: CreateLandPage, cfg: LandFlowConfig) {
  await createLand.selectLandUse(cfg.landUse);
  try { await createLand.uploadAllotmentLetter(doc('uploadAllotmentLetter.pdf')); } catch { /**/ }
  try { await createLand.uploadPaymentReceipt(doc('uploadPaymentReceipt.pdf'));   } catch { /**/ }
  await createLand.clickCreateButton();
  await expect(createLand['page']).toHaveURL(/land\/index/, { timeout: 15000 });
}

/** Opens the edit page for a previously created land. */
export async function openEditPage(page: Page, createdName: string) {
  const land = new LandManagementPage(page);
  await land.searchLand(createdName);
  await land.clickSearchBtn();
  await land.clickEditButton(createdName);
  await expect(page).toHaveURL(/land\/update/, { timeout: 10000 });
}

/** Adds a khasra with standard fields. */
export async function addStandardKhasra(page: Page, cfg: LandFlowConfig) {
  const khasra = new AddKhasraPage(page);
  await khasra.clickAddKhasra();
  await khasra.selectKhasraType('New');
  await khasra.selectAreaType('Rural');

  const selected = await khasra.selectAvailableKhasraAcrossTehsilsAndVillages(
    'Kareli', 'Gadarwara', 'Gotegaon', 'Narsinghpur', 'Tendukheda'
  );
  expect(selected, 'No available khasra number found').not.toBeNull();

  await khasra.enterAreaInHectare('1000');
  await khasra.enterLatitude('28');
  await khasra.enterLongitude('30');

  // Extra fields specific to the land type (e.g. collector order date for DepositWork)
  if (cfg.fillExtraKhasraFields) {
    await cfg.fillExtraKhasraFields(page);
  }

  await khasra.clickSubmitBtn();
  await khasra.clickOkBtn();
  await khasra.clickUpdateBtn();
}

/** Fills and saves survey details. */
export async function fillAndSaveSurvey(page: Page) {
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
  await survey.fillSurveyDetails2('Location Survey Details 2');
  await survey.fillDiscrepancy2('No Discrepancy');

  try { await survey.uploadSurveyPdf3(doc('Survey.pdf'));       } catch { /**/ }
  try { await survey.uploadSurveyCad3(doc('SurveyAutoCAD.pdf'));} catch { /**/ }
  await survey.fillSurveyDetails3('Field Survey Details 3');
  await survey.fillDiscrepancy3('No Discrepancy');

  await survey.enterAgencyName('ABC Survey Agency');
  await survey.enterSurveyedBy('Naveen Prajapati');
  await survey.enterContactNo('9876543210');
  await survey.enterAddress('Bhopal Madhya Pradesh');
  await survey.clickSaveNext();
}

/** Forwards land to Chief Architect and asserts status + land ID. */
export async function forwardAndAssert(page: Page, createdName: string) {
  const land = new LandManagementPage(page);
  await land.searchLand(createdName);
  await land.clickSearchBtn();
  await land.clickForwardButton(createdName);

  await land.searchLand(createdName);
  await land.clickSearchBtn();

  const status = await land.getStatusText(createdName);
  const landId = await land.getLandId(createdName);

  expect(status).toBe('Land Id Created');
  expect(landId).not.toBe('Draft');

  console.log(`[${createdName}] Land Id assigned: ${landId}`);
}
