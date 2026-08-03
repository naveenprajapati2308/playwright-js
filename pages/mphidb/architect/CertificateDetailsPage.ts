import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';
import { captureSweetAlertTextAndOk } from '../../../tests/utils/alert-utils';

/**
 * CertificateDetailsPage — Empanelment form: Certificate Details tab
 * Maps from: pageObjects/ArchitectEmpanelment/Certificate_Details.java
 */
export class CertificateDetailsPage extends BasePage {
  // COA / Certificate section
  readonly coaNoField        : Locator;
  readonly certificateFile   : Locator;
  readonly certSaveBtn       : Locator;

  // Document upload section
  readonly addDocumentBtn    : Locator;
  readonly docNameField      : Locator;
  readonly docFile           : Locator;
  readonly saveDocumentBtn   : Locator;

  // Project section
  readonly addProjectBtn     : Locator;
  readonly projectNameField  : Locator;
  readonly projectPlaceField : Locator;
  readonly projectCostField  : Locator;
  readonly projectYearSelect : Locator;
  readonly projectStatusSelect: Locator;
  readonly saveProjectBtn    : Locator;

  constructor(page: Page) {
    super(page);
    this.coaNoField       = page.locator("input[name='council_of_architecture']");
    this.certificateFile  = page.locator("(//div[@id='certificate']//input[@type='file' and @accept='.pdf' and not(@name)])[1]");
    this.certSaveBtn      = page.locator("//div[@id='certificate']//button[@type='submit'][normalize-space()='Save']").first();

    // Scoped by section heading so "+ Add New" / "Save" don't collide with the
    // Project Details section or the Certificate form's own Save button.
    this.addDocumentBtn   = page.locator("//h4[normalize-space()='Documents']/parent::*//button[contains(normalize-space(.),'Add New')]");
    this.docNameField     = page.locator("input[name='modal.document_name'], input[placeholder='Enter document name']").first();
    this.docFile          = page.locator("input[name='modal.newDocFile'], input[name='newDocFile']").first();
    this.saveDocumentBtn  = page.locator("//button[normalize-space()='Save Document']");

    this.addProjectBtn    = page.locator("//h4[normalize-space()='Project Details']/parent::*//button[contains(normalize-space(.),'Add New')]");
    this.projectNameField = page.locator("textarea[name='modal.project_name']");
    this.projectPlaceField= page.locator("input[name='modal.project_place']");
    this.projectCostField = page.locator("input[name='modal.project_cost']");
    this.projectYearSelect= page.locator("select[name='modal.project_year']");
    this.projectStatusSelect = page.locator("select[name='modal.project_status']");
    // Scope to the currently-open dialog (Bootstrap modals carry role="dialog")
    // so this only ever matches the Project modal's Save, not any other tab's.
    this.saveProjectBtn   = page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true });
  }

  async enterCoaNo(no: string)          { await this.coaNoField.fill(no); }
  async uploadCertificate(file: string) { await this.certificateFile.setInputFiles(file); }
  async clickCertSave()                 { await this.certSaveBtn.click(); }

  /** Select the "Life" radio / checkbox for COA type */
  async selectLifeNo() {
    const lifeOption = this.page.locator(
      "//input[@value='Life' or @id='life'] | //label[contains(.,'Life')]"
    ).first();
    await lifeOption.click().catch(() => {});
  }

  async clickAddDocument()            { await this.addDocumentBtn.first().click(); }
  async enterDocumentName(name: string){ await this.docNameField.fill(name); }
  async uploadDocument(file: string)  { await this.docFile.setInputFiles(file); }
  async clickSaveDocument()           { await this.saveDocumentBtn.click(); }

  async clickAddProject()             { await this.addProjectBtn.first().click(); }
  async enterProjectName(name: string){ await this.projectNameField.fill(name); }
  async enterProjectPlace(place: string){ await this.projectPlaceField.fill(place); }
  async enterProjectCost(cost: string){ await this.projectCostField.fill(cost); }
  async enterProjectYear(year: string){ await this.projectYearSelect.selectOption({ label: year }); }
  async selectProjectStatus(status: string) { await this.projectStatusSelect.selectOption({ label: status }); }
  async clickSaveProject()            { await this.saveProjectBtn.click(); }

  /** Returns all year values offered in the project year dropdown. */
  async getProjectYearOptions(): Promise<string[]> {
    const options = await this.projectYearSelect.locator('option').allTextContents();
    return options.filter(o => o.trim() && !isNaN(Number(o.trim())));
  }
}
