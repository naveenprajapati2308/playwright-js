import { Page, Locator } from '@playwright/test';
import { BasePage } from '../../../pages/BasePage';
import { acceptModalOk } from '../../../tests/utils/alert-utils';

/**
 * CreateLandPage — Create Land ID form (shared across all 8 land types)
 * Maps from: pageObjects/LandModule/Create_land.java
 */
export class CreateLandPage extends BasePage {
  // Land acquired type
  readonly acquiredLandType     : Locator;

  // Location section
  readonly districtDropdown     : Locator;
  readonly circleDropdown       : Locator;
  readonly divisionDropdown     : Locator;
  readonly subdivisionDropdown  : Locator;
  readonly townTypeDropdown     : Locator;
  readonly townDropdown         : Locator;
  readonly locationField        : Locator;
  readonly landNameField        : Locator;

  // Land details
  readonly purposeOfLandDropdown: Locator;
  readonly landUseDropdown      : Locator;
  readonly paymentTypeDropdown  : Locator;
  readonly premiumAmountField   : Locator;
  readonly leaseAmountField     : Locator;
  readonly numberOfLeaseDropdown: Locator;

  // Upload
  readonly allotmentLetterInput : Locator;
  readonly paymentReceiptInput  : Locator;

  // Buttons
  readonly resetButton          : Locator;
  readonly createButton         : Locator;

  constructor(page: Page) {
    super(page);
    this.acquiredLandType      = page.locator("select[name='aqcuired_id']");
    this.districtDropdown      = page.locator("select[name='district_id']");
    this.circleDropdown        = page.locator("select[name='circle_id']");
    this.divisionDropdown      = page.locator("select[name='division_id']");
    this.subdivisionDropdown   = page.locator("select[name='subdivision_id']");
    this.townTypeDropdown      = page.locator("select[name='town_id']");
    this.townDropdown          = page.locator("select[name='town']");
    this.locationField         = page.locator("input#location");
    this.landNameField         = page.locator("input#land_name");
    this.purposeOfLandDropdown = page.locator("select[name='purpose_of_land_id']");
    this.landUseDropdown       = page.locator("select[name='land_use_id']");
    this.paymentTypeDropdown   = page.locator("select[name='payment_type']");
    this.premiumAmountField    = page.locator("input#premium_amount");
    this.leaseAmountField      = page.locator("input#lease_amount");
    this.numberOfLeaseDropdown = page.locator("select[name='no_of_lease']");
    this.allotmentLetterInput  = page.locator("input#file_allotment_letter");
    this.paymentReceiptInput   = page.locator("input#file_payment_receipt");
    this.resetButton           = page.locator("//button[normalize-space()='Reset']");
    this.createButton          = page.locator("//button[normalize-space()='Create']");
  }

  async selectAcquiredLandType(landType: string) {
    await this.acquiredLandType.selectOption({ label: landType });
  }

  async selectDistrict(district: string) {
    await this.districtDropdown.selectOption({ label: district });
    // Wait for circle options to load
    await this.page.waitForTimeout(1000);
  }

  async selectCircle(circle: string) {
    await this.circleDropdown.selectOption({ label: circle });
    await this.page.waitForTimeout(1000);
  }

  async selectDivision(division: string) {
    await this.divisionDropdown.selectOption({ label: division });
    await this.page.waitForTimeout(1000);
  }

  async selectSubdivision(subdivision: string) {
    await this.subdivisionDropdown.selectOption({ label: subdivision });
    await this.page.waitForTimeout(1000);
  }

  async selectTownType(townType: string) {
    await this.townTypeDropdown.selectOption({ label: townType });
    await this.page.waitForTimeout(1000);
  }

  async selectTown(town: string) {
    await this.townDropdown.selectOption({ label: town });
  }

  async enterLocation(location: string) {
    await this.locationField.fill(location);
  }

  async enterLandName(name: string) {
    await this.landNameField.fill(name);
    await this.page.waitForTimeout(500);
  }

  async selectPurposeOfLand(purpose: string) {
    await this.purposeOfLandDropdown.selectOption({ label: purpose });
  }

  async selectLandUse(landUse: string) {
    await this.landUseDropdown.selectOption({ label: landUse });
  }

  async selectPaymentType(paymentType: string) {
    await this.paymentTypeDropdown.selectOption({ label: paymentType });
    await this.page.waitForTimeout(500);
  }

  async enterPremiumAmount(amount: string) {
    await this.premiumAmountField.fill(amount);
  }

  async enterLeaseAmount(amount: string) {
    await this.leaseAmountField.fill(amount);
  }

  async selectNumberOfLease(num: string) {
    await this.numberOfLeaseDropdown.selectOption({ label: num });
  }

  async uploadAllotmentLetter(filePath: string) {
    await this.allotmentLetterInput.setInputFiles(filePath);
  }

  async uploadPaymentReceipt(filePath: string) {
    await this.paymentReceiptInput.setInputFiles(filePath);
  }

  async clickCreateButton() {
    await this.createButton.click();
    // Confirm the "Submit Land Details?" modal
    await acceptModalOk(this.page, 10000);
  }
}
