import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';
import { acceptModalOk } from '../../../tests/utils/alert-utils';

/**
 * SurveyDetailsPage — Other Details → Survey tab
 * Maps from: pageObjects/LandModule/Survey_details.java
 */
export class SurveyDetailsPage extends BasePage {
  readonly showOptionalBtn: Locator;

  // DTS Survey (required)
  readonly surveyPdf1     : Locator;
  readonly surveyCad1     : Locator;
  readonly surveyDetails1 : Locator;
  readonly discrepancy1   : Locator;

  // Location Survey (optional)
  readonly surveyPdf2     : Locator;
  readonly surveyCad2     : Locator;
  readonly surveyDetails2 : Locator;
  readonly discrepancy2   : Locator;

  // Field Survey (optional)
  readonly surveyPdf3     : Locator;
  readonly surveyCad3     : Locator;
  readonly surveyDetails3 : Locator;
  readonly discrepancy3   : Locator;

  // Agency details
  readonly agencyNameField: Locator;
  readonly surveyedByField: Locator;
  readonly contactNoField : Locator;
  readonly addressField   : Locator;

  readonly saveNextBtn    : Locator;

  constructor(page: Page) {
    super(page);
    this.showOptionalBtn = page.locator("//button[contains(.,'Show Optional')]");
    this.surveyPdf1      = page.locator("input#survey_pdf_1");
    this.surveyCad1      = page.locator("input#survey_cad_1");
    this.surveyDetails1  = page.locator("textarea[name='survey_details_1']");
    this.discrepancy1    = page.locator("textarea[name='survey_discrepancy_1']");
    this.surveyPdf2      = page.locator("input#survey_pdf_2");
    this.surveyCad2      = page.locator("input#survey_cad_2");
    this.surveyDetails2  = page.locator("textarea[name='survey_details_2']");
    this.discrepancy2    = page.locator("textarea[name='survey_discrepancy_2']");
    this.surveyPdf3      = page.locator("input#survey_pdf_3");
    this.surveyCad3      = page.locator("input#survey_cad_3");
    this.surveyDetails3  = page.locator("textarea[name='survey_details_3']");
    this.discrepancy3    = page.locator("textarea[name='survey_discrepancy_3']");
    this.agencyNameField = page.locator("input#agency_name");
    this.surveyedByField = page.locator("input#surveyed_by");
    this.contactNoField  = page.locator("input#contact_no");
    this.addressField    = page.locator("textarea[name='address']");
    this.saveNextBtn     = page.locator("//button[normalize-space()='Save & Next']");
  }

  async clickShowOptional() {
    await this.showOptionalBtn.click();
    await this.page.waitForTimeout(500);
  }

  async uploadSurveyPdf1(filePath: string)  { await this.surveyPdf1.setInputFiles(filePath); }
  async uploadSurveyCad1(filePath: string)  { await this.surveyCad1.setInputFiles(filePath); }
  async fillSurveyDetails1(text: string)    { await this.surveyDetails1.fill(text); }
  async fillDiscrepancy1(text: string)      { await this.discrepancy1.fill(text); }

  async uploadSurveyPdf2(filePath: string)  { await this.surveyPdf2.setInputFiles(filePath); }
  async uploadSurveyCad2(filePath: string)  { await this.surveyCad2.setInputFiles(filePath); }
  async fillSurveyDetails2(text: string)    { await this.surveyDetails2.fill(text); }
  async fillDiscrepancy2(text: string)      { await this.discrepancy2.fill(text); }

  async uploadSurveyPdf3(filePath: string)  { await this.surveyPdf3.setInputFiles(filePath); }
  async uploadSurveyCad3(filePath: string)  { await this.surveyCad3.setInputFiles(filePath); }
  async fillSurveyDetails3(text: string)    { await this.surveyDetails3.fill(text); }
  async fillDiscrepancy3(text: string)      { await this.discrepancy3.fill(text); }

  async enterAgencyName(name: string)   { await this.agencyNameField.fill(name); }
  async enterSurveyedBy(name: string)   { await this.surveyedByField.fill(name); }
  async enterContactNo(no: string)      { await this.contactNoField.fill(no); }
  async enterAddress(addr: string)      { await this.addressField.fill(addr); }

  async clickSaveNext() {
    await this.saveNextBtn.click();
    // Handle optional confirmation modal
    await acceptModalOk(this.page, 5000);
  }
}
