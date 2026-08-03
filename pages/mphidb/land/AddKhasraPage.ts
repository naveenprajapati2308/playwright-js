import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';
import { acceptModalOk } from '../../../tests/utils/alert-utils';

/**
 * AddKhasraPage — Khasra sub-form modal within the Update Land page
 * Maps from: pageObjects/LandModule/Add_khasra.java
 */
export class AddKhasraPage extends BasePage {
  readonly addKhasraBtn    : Locator;
  readonly khasraTypeSelect: Locator;
  readonly khasraDistrict  : Locator;
  readonly khasraTehsil    : Locator;
  readonly areaTypeSelect  : Locator;
  readonly villageWardSelect: Locator;
  readonly khasraNoSelect  : Locator;
  readonly areaInHectare   : Locator;
  readonly latitudeField   : Locator;
  readonly longitudeField  : Locator;
  readonly purchaseDateField: Locator;

  // Document uploads
  readonly demarcationFile : Locator;
  readonly possessionFile  : Locator;
  readonly fieldBookFile   : Locator;
  readonly mapLayoutFile   : Locator;
  readonly khasraCopyFile  : Locator;

  // Buttons
  readonly submitBtn       : Locator;
  readonly updateBtn       : Locator;
  readonly otherDetailsBtn : Locator;

  constructor(page: Page) {
    super(page);
    this.addKhasraBtn      = page.locator("//button[normalize-space()='+ Add Khasra']");
    this.khasraTypeSelect  = page.locator("select[name='is_old_new']");
    // Second district dropdown — scoped to the khasra sub-form (first is the land form)
    this.khasraDistrict    = page.locator("(//select[@name='district_id'])[2]");
    this.khasraTehsil      = page.locator("select[name='tehsil_id']");
    this.areaTypeSelect    = page.locator("select[name='area_id']");
    this.villageWardSelect = page.locator("select[name='village_ward_id']");
    this.khasraNoSelect    = page.locator("select[name='khasra_no']");
    this.areaInHectare     = page.locator("input[name='area_hectare'], input[name='area']");
    this.latitudeField     = page.locator("input[name='latitude']");
    this.longitudeField    = page.locator("input[name='longitude']");
    this.purchaseDateField = page.locator("input[name='purchase_date']");
    this.demarcationFile   = page.locator("input[name='file_demarcation'], input[id='file_demarcation']");
    this.possessionFile    = page.locator("input[name='file_possession'], input[id='file_possession']");
    this.fieldBookFile     = page.locator("input[name='file_field_book'], input[id='file_field_book']");
    this.mapLayoutFile     = page.locator("input[name='file_map_layout'], input[id='file_map_layout']");
    this.khasraCopyFile    = page.locator("input[name='file_khasra_copy'], input[id='file_khasra_copy']");
    this.submitBtn         = page.locator("//button[normalize-space()='Submit']").last();
    this.updateBtn         = page.locator("//button[normalize-space()='Update']");
    this.otherDetailsBtn   = page.locator("//button[normalize-space()='Other Details'], //a[normalize-space()='Other Details']");
  }

  async clickAddKhasra() {
    await this.addKhasraBtn.click();
  }

  async selectKhasraType(type: string) {
    await this.khasraTypeSelect.selectOption({ label: type });
  }

  async selectAreaType(areaType: string) {
    await this.areaTypeSelect.selectOption({ label: areaType });
    await this.page.waitForTimeout(800);
  }

  async selectTehsil(tehsil: string) {
    await this.khasraTehsil.selectOption({ label: tehsil });
    await this.page.waitForTimeout(1000);
  }

  async selectVillage(village: string) {
    await this.villageWardSelect.selectOption({ label: village });
    await this.page.waitForTimeout(1000);
  }

  /**
   * Attempts to find an available (non-duplicate) khasra number across
   * multiple tehsil + village combinations. Returns a descriptive string
   * of the accepted combination, or null if all are exhausted.
   *
   * Mirrors the escalation logic in Add_khasra.java's
   * selectAvailableKhasraAcrossTehsilsAndVillages().
   */
  async selectAvailableKhasraAcrossTehsilsAndVillages(
    ...tehsilCandidates: string[]
  ): Promise<string | null> {
    for (const tehsil of tehsilCandidates) {
      await this.selectTehsil(tehsil);

      const villageOptions = await this.villageWardSelect.locator('option').allTextContents();
      for (const village of villageOptions.filter(v => v.trim() && !v.includes('Select'))) {
        await this.selectVillage(village.trim());

        const result = await this.trySelectAvailableKhasraNumber();
        if (result) {
          return `${tehsil} / ${village} / ${result}`;
        }
      }
    }
    return null;
  }

  /**
   * Iterates over khasra numbers for the currently selected village and
   * tries each until one is accepted (no duplicate popup). Returns the
   * accepted khasra number string, or null if all are duplicates.
   */
  private async trySelectAvailableKhasraNumber(): Promise<string | null> {
    const options = await this.khasraNoSelect.locator('option').allTextContents();
    for (const opt of options.filter(o => o.trim() && !o.includes('Select'))) {
      await this.khasraNoSelect.selectOption({ label: opt.trim() });
      await this.page.waitForTimeout(500);

      // Check for duplicate error popup
      const isDuplicate = await this.isDuplicateKhasraError();
      if (!isDuplicate) {
        return opt.trim();
      }
    }
    return null;
  }

  private async isDuplicateKhasraError(): Promise<boolean> {
    try {
      const popup = this.page.locator('.swal2-html-container, .swal2-content').first();
      const text  = await popup.innerText({ timeout: 2000 });
      if (text.toLowerCase().includes('duplicate') || text.toLowerCase().includes('already')) {
        // Dismiss the popup
        await this.page.locator('.swal2-confirm').click().catch(() => {});
        return true;
      }
    } catch { /* no popup */ }
    return false;
  }

  async enterAreaInHectare(area: string) {
    await this.areaInHectare.first().fill(area);
  }

  async enterLatitude(lat: string) {
    await this.latitudeField.fill(lat);
  }

  async enterLongitude(lng: string) {
    await this.longitudeField.fill(lng);
  }

  async enterPurchaseDate(date: string) {
    await this.purchaseDateField.fill(date);
  }

  async uploadDemarcation(filePath: string)   { await this.demarcationFile.first().setInputFiles(filePath); }
  async uploadPossession(filePath: string)    { await this.possessionFile.first().setInputFiles(filePath); }
  async uploadFieldBook(filePath: string)     { await this.fieldBookFile.first().setInputFiles(filePath); }
  async uploadMapLayout(filePath: string)     { await this.mapLayoutFile.first().setInputFiles(filePath); }
  async uploadKhasraCopy(filePath: string)    { await this.khasraCopyFile.first().setInputFiles(filePath); }

  async clickSubmitBtn() {
    await this.submitBtn.click();
  }

  async clickOkBtn() {
    await acceptModalOk(this.page, 8000);
  }

  async clickUpdateBtn() {
    await this.updateBtn.click();
    await acceptModalOk(this.page, 8000);
  }

  async clickOtherDetailsBtn() {
    await this.otherDetailsBtn.first().click();
  }
}
