import { Page } from '@playwright/test';

/**
 * Fetches the OTP displayed on the page after "Send OTP" is clicked.
 * Returns the 6-digit OTP string.
 */
export async function fetchOtp(page: Page, timeoutMs = 8000): Promise<string> {
  // 1. Check if we captured a native alert OTP via a dialog listener
  const lastDialogText = (page as any)._lastDialogText;
  if (lastDialogText) {
    const match = lastDialogText.match(/\b(\d{6})\b/);
    if (match) {
      // Reset after consuming
      (page as any)._lastDialogText = '';
      return match[1];
    }
  }

  // 2. Selectors to wait for
  const candidates = [
    '.swal2-html-container',
    '.swal2-content',
    '#otp-display',
    '[data-otp]',
    '.fw-bold',
    'span.fw-bold',
    '[class*="otp"]',
    '.toast',
    '.alert-success',
    '.alert'
  ];

  const combinedSelector = candidates.join(', ');

  try {
    // Wait for ANY of the candidates to become visible on the page (faster than sequential waits)
    await page.locator(combinedSelector).first().waitFor({ state: 'visible', timeout: timeoutMs });
  } catch {
    // If none are visible, we'll fall back to searching the body text directly
  }

  // Check all elements matching our combined selectors for a 6-digit number
  const locator = page.locator(combinedSelector);
  const count = await locator.count();
  for (let i = 0; i < count; i++) {
    try {
      const text = await locator.nth(i).innerText();
      const match = text.match(/\b(\d{6})\b/);
      if (match) {
        return match[1];
      }
    } catch {
      // Ignore errors for individual elements (e.g. if detached)
    }
  }

  // 3. Fallback: scan the entire page body for a 6-digit sequence
  const bodyText = await page.locator('body').innerText();
  const bodyMatch = bodyText.match(/\b(\d{6})\b/);
  if (bodyMatch) {
    return bodyMatch[1];
  }

  throw new Error('OTP not found on page within timeout');
}

/**
 * Dismisses the OTP popup/modal after reading the OTP (clicks the OK/Close button).
 */
export async function dismissOtpPopup(page: Page): Promise<void> {
  const okSelectors = [
    '.swal2-confirm',
    'button:has-text("OK")',
    'button:has-text("Close")',
    '.modal-footer button',
  ];
  for (const sel of okSelectors) {
    try {
      const btn = page.locator(sel).first();
      if (await btn.isVisible({ timeout: 2000 })) {
        await btn.click();
        return;
      }
    } catch { /* ignore */ }
  }
}
