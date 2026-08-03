/**
 * AlertUtils — TypeScript port of AlertUtils.java
 *
 * Handles SweetAlert2 and Bootstrap modal popups on the MPHIDB portal:
 *  - capture text then click OK
 *  - extract username from the registration success popup
 *  - extract application number from the final-submit popup
 */

import { Page } from '@playwright/test';

// SweetAlert2 selectors used by the portal
const SWAL_POPUP     = ".swal2-popup.swal2-show";
// SweetAlert2 drops .swal2-show and adds .swal2-hide the instant its close animation
// *starts*, not when it finishes — waiting for SWAL_POPUP to become hidden therefore
// resolves immediately (0 elements match), while the actual popup/backdrop is still
// fading out and still intercepting clicks. .swal2-container only leaves the DOM once
// the animation is fully done, so that's the right thing to wait on for "truly gone".
const SWAL_CONTAINER = ".swal2-container";
const SWAL_TITLE     = "#swal2-title";
const SWAL_CONTENT   = "#swal2-html-container";
const SWAL_CONFIRM   = "button.swal2-confirm";
const MODAL_OK     = "//div[contains(@class,'modal-footer')]//button[normalize-space()='OK']";

/**
 * Waits for a SweetAlert2 popup, captures its text (title + body), clicks the confirm button,
 * waits for the popup to disappear, and returns the captured text.
 * Returns null if no popup appears within the timeout.
 */
export async function captureSweetAlertTextAndOk(
  page: Page,
  timeoutMs = 8000,
): Promise<string | null> {
  try {
    // Wait for the swal popup to become visible
    await page.locator(SWAL_POPUP).waitFor({ state: 'visible', timeout: timeoutMs });

    // Capture title
    let title = '';
    try {
      title = (await page.locator(SWAL_TITLE).innerText()).trim();
    } catch { /* no title */ }

    // Capture body
    let body = '';
    try {
      body = (await page.locator(SWAL_CONTENT).innerText()).trim();
    } catch { /* no body */ }

    const text = [title, body].filter(Boolean).join(' ').trim();

    // Click the confirm/OK button using JavaScript (same as Selenium's JS click)
    try {
      const btn = page.locator(SWAL_CONFIRM).first();
      if (await btn.isVisible({ timeout: 2000 })) {
        await btn.click({ force: true });
      }
    } catch { /* ignore */ }

    // Wait for popup to disappear
    try {
      await page.locator(SWAL_CONTAINER).waitFor({ state: 'hidden', timeout: 5000 });
    } catch { /* ignore */ }

    return text || null;
  } catch {
    return null;
  }
}

/**
 * Registration success popup shows the username in a <b> tag inside #swal2-html-container.
 * Mirrors Selenium: //div[@id='swal2-html-container']/b[last()] → getText() → replaceAll("\\D", "")
 * Returns numeric portion of the username, then clicks OK.
 */
export async function captureUsernameAndClickOk(
  page: Page,
  timeoutMs = 20000,
): Promise<string | null> {
  try {
    // Wait for the swal popup to appear
    await page.locator(SWAL_POPUP).waitFor({ state: 'visible', timeout: timeoutMs });

    // Selenium uses: //div[@id='swal2-html-container']/b[last()]
    // CSS equivalent: #swal2-html-container b
    let username = '';
    try {
      const bElements = page.locator(`${SWAL_CONTENT} b`);
      const count = await bElements.count();
      if (count > 0) {
        // get last <b> element (like Selenium's b[last()])
        const lastB = bElements.nth(count - 1);
        const rawText = (await lastB.innerText()).trim();
        // strip non-digits to match Selenium's replaceAll("\\D", "")
        const digitsOnly = rawText.replace(/\D/g, '');
        if (digitsOnly.length > 0) {
          username = digitsOnly;
        } else {
          // username might contain letters too (like ARCH2026XXXXX) — return as-is
          username = rawText;
        }
      }
    } catch { /* ignore */ }

    // If no <b> tag found, try to get any text from the container
    if (!username) {
      try {
        const bodyText = (await page.locator(SWAL_CONTENT).innerText()).trim();
        // Try pattern: ARCH + year + digits (alphanumeric username)
        const alphaMatch = bodyText.match(/\b([A-Z]{2,6}\d{6,12})\b/);
        if (alphaMatch) {
          username = alphaMatch[1];
        } else {
          // Fallback: any word after "username" keyword
          const kwMatch = bodyText.match(/username[:\s]+(\S+)/i);
          if (kwMatch) username = kwMatch[1].replace(/[.,!]$/, '');
        }
      } catch { /* ignore */ }
    }

    // Click OK confirm button
    try {
      const btn = page.locator(SWAL_CONFIRM).first();
      if (await btn.isVisible({ timeout: 2000 })) {
        await btn.click({ force: true });
      }
    } catch { /* ignore */ }

    // Wait for popup to disappear
    try {
      await page.locator(SWAL_CONTAINER).waitFor({ state: 'hidden', timeout: 5000 });
    } catch { /* ignore */ }

    return username || null;
  } catch {
    return null;
  }
}

/**
 * Final-submit popup shows application number. Mirrors Selenium:
 * //div[@id='swal2-html-container']//p[contains(.,'Application No')]
 * Extracts the numeric part and clicks OK.
 */
export async function captureApplicationNoAndClickOk(
  page: Page,
  timeoutMs = 20000,
): Promise<string | null> {
  try {
    await page.locator(SWAL_POPUP).waitFor({ state: 'visible', timeout: timeoutMs });

    let appNo = '';

    // Get all text from the popup
    let fullText = '';
    try {
      const title = (await page.locator(SWAL_TITLE).innerText()).trim();
      const body  = (await page.locator(SWAL_CONTENT).innerText()).trim();
      fullText = [title, body].join(' ');
    } catch { /* ignore */ }

    // Pattern 1: Selenium style — p tag with 'Application No'
    try {
      const pEl = page.locator(`${SWAL_CONTENT} p`).filter({ hasText: /Application No/i });
      if (await pEl.count() > 0) {
        const rawText = (await pEl.first().innerText()).trim();
        // Match alphanumeric like ARCH/2026/12345 or just digits
        const match = rawText.match(/([A-Z0-9]{2,}\/[A-Z0-9]{2,}\/[A-Z0-9]{2,}|\b\d{4,}\b)/);
        if (match) appNo = match[1];
      }
    } catch { /* ignore */ }

    // Pattern 2: Scan full popup text for application number formats
    if (!appNo && fullText) {
      // Match: ARCH/2026/12345 or similar slash-separated
      const slashMatch = fullText.match(/([A-Z]{2,6}\/\d{4}\/[\dA-Z]+)/);
      if (slashMatch) appNo = slashMatch[1];
    }

    // Pattern 3: Fallback — any 4+ digit number in full text
    if (!appNo && fullText) {
      const numMatch = fullText.match(/\b(\d{4,})\b/);
      if (numMatch) appNo = numMatch[1];
    }

    // Pattern 4: Scan whole swal content innerHTML for anything that looks like an app no
    if (!appNo) {
      try {
        const bodyText = (await page.locator(SWAL_CONTENT).innerText()).trim();
        // try alphanumeric code (e.g. ARCH2026001234 or EMP/IND/2026/001)
        const codeMatch = bodyText.match(/\b([A-Z]{2,}[/\d][A-Z0-9/]{4,})\b/);
        if (codeMatch) appNo = codeMatch[1];
        else {
          const numMatch = bodyText.match(/\b(\d{4,})\b/);
          if (numMatch) appNo = numMatch[1];
        }
      } catch { /* ignore */ }
    }

    // Click OK
    try {
      const btn = page.locator(SWAL_CONFIRM).first();
      if (await btn.isVisible({ timeout: 2000 })) {
        await btn.click({ force: true });
      }
    } catch { /* ignore */ }

    // Wait for popup to disappear
    try {
      await page.locator(SWAL_CONTAINER).waitFor({ state: 'hidden', timeout: 5000 });
    } catch { /* ignore */ }

    return appNo || null;
  } catch {
    return null;
  }
}

/**
 * Accepts a Bootstrap modal confirmation (the "Submit ... Details?" pattern
 * used throughout the portal). Clicks the OK button inside the modal footer.
 */
export async function acceptModalOk(page: Page, timeoutMs = 8000): Promise<void> {
  try {
    const btn = page.locator(MODAL_OK).first();
    await btn.waitFor({ state: 'visible', timeout: timeoutMs });
    await btn.click();
  } catch {
    // Also try SweetAlert confirm as fallback
    try {
      const swalBtn = page.locator(SWAL_CONFIRM).first();
      if (await swalBtn.isVisible({ timeout: 2000 })) await swalBtn.click();
    } catch { /* no confirmation modal — that's fine */ }
  }
}
