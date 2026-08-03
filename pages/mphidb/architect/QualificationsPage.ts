import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';

/**
 * QualificationsPage — Empanelment form: Qualification tab
 * Maps from: pageObjects/ArchitectEmpanelment/Qualifications.java
 */
export class QualificationsPage extends BasePage {
  readonly graduationStreamField  : Locator;
  readonly graduationYearField    : Locator;
  readonly graduationPercentField : Locator;
  readonly graduationDegreeFile   : Locator;
  readonly saveBtn                : Locator;

  constructor(page: Page) {
    super(page);
    this.graduationStreamField  = page.locator("input[name='graduation.stream']");
    this.graduationYearField    = page.locator("input[name='graduation.passing_year_to']");
    this.graduationPercentField = page.locator("input[name='graduation.grade_percentage']");
    this.graduationDegreeFile   = page.locator("input#degree-upload-graduation");
    this.saveBtn                = page.locator("button[title='Save new record']").first();
  }

  async enterGraduationStream(stream: string)    { await this.graduationStreamField.fill(stream); }
  async enterGraduationPassingYear(year: string) { await this.graduationYearField.fill(year); }
  async enterGraduationPercentage(pct: string)   { await this.graduationPercentField.fill(pct); }
  async uploadGraduationDegree(file: string)     { await this.graduationDegreeFile.setInputFiles(file); }

  async clickSave() {
    await this.saveBtn.click();
  }
}
