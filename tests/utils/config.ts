/**
 * Centralised config & data utilities — TypeScript equivalent of the
 * MPHIDB framework's ConfigUtils.java + testData.java + RandomUtils.java
 */

import * as dotenv from 'dotenv';
dotenv.config();

// ── Application URLs ──────────────────────────────────────────────────────────

/** CMS / Architect Empanelment portal (public website) */
export const CMS_URL =
  process.env.CMS_URL ||
  'https://godavari.mp.gov.in/mphb_qa/frontend/website/';

/** Authority portal (EE, Chief Architect, etc.) */
export const AUTHORITY_URL =
  process.env.AUTHORITY_URL ||
  'https://godavari.mp.gov.in/mphb_qa/frontend/manage/login';

// ── Authority credentials ─────────────────────────────────────────────────────

export const AUTHORITY_PASSWORD    = process.env.AUTHORITY_PASSWORD  || 'password';
export const AUTHORITY_CAPTCHA     = process.env.AUTHORITY_CAPTCHA   || '9895';
export const EXECUTIVE_ENGINEER    = process.env.EXECUTIVE_ENGINEER  || 'eegirish@gmail.com';

// ── CMS credentials ───────────────────────────────────────────────────────────

export const CMS_PASSWORD  = process.env.CMS_PASSWORD  || '12345678';
export const CMS_CAPTCHA   = process.env.CMS_CAPTCHA   || '9895';

// ── Testrix portal integration ────────────────────────────────────────────────

export const PORTAL_URL      = process.env.PORTAL_URL      || '';
export const EXECUTION_ID    = process.env.EXECUTION_ID    || '';
export const PORTAL_API_KEY  = process.env.PORTAL_API_KEY  || 'shared-secret';
export const TESTER_NAME     = process.env.TESTER_NAME     || 'Naveen prajapati';
export const ENVIRONMENT     = process.env.ENVIRONMENT     || 'QA';

// ── Test data helpers ─────────────────────────────────────────────────────────

const LAND_NAME_BASE = `Land_${Date.now()}`;

/**
 * Returns a unique land name for this test run.
 * Pass a typeSuffix (e.g. "DepositWork") when running multiple land types
 * in the same session to avoid "Land name already taken" conflicts.
 */
export function landName(typeSuffix?: string): string {
  return typeSuffix ? `${LAND_NAME_BASE}_${typeSuffix}` : LAND_NAME_BASE;
}

// ── Random data generators (port of RandomUtils.java) ────────────────────────

/** 10-digit mobile starting with 7-9 */
export function generateMobile(): string {
  const start = Math.floor(Math.random() * 3) + 7; // 7, 8, or 9
  const rest  = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
  return `${start}${rest}`;
}

/** Random email using a timestamp suffix */
export function generateEmail(): string {
  return `autotest_${Date.now()}_${Math.floor(Math.random() * 1000)}@testmail.dev`;
}

/** Firm registration number format: FIRM/YYYY/XXXXXX */
export function generateFirmRegNo(): string {
  const year   = new Date().getFullYear();
  const serial = Math.floor(100000 + Math.random() * 900000);
  return `FIRM/${year}/${serial}`;
}

/** 15-character GST number */
export function generateGst(): string {
  const state  = String(Math.floor(10 + Math.random() * 35)).padStart(2, '0');
  const chars  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const pan    = Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * 26)]).join('');
  const entity = String(Math.floor(1000 + Math.random() * 9000));
  const check  = chars[Math.floor(Math.random() * 26)];
  const suffix = `1Z${chars[Math.floor(Math.random() * 26)]}`;
  return `${state}${pan}${entity}${check}${suffix}`;
}

/** PAN format: 5 uppercase letters + 4 digits + 1 uppercase letter */
export function generatePan(): string {
  const chars  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const letters5 = Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * 26)]).join('');
  const digits4  = String(Math.floor(1000 + Math.random() * 9000));
  const last     = chars[Math.floor(Math.random() * 26)];
  return `${letters5}${digits4}${last}`;
}

/** COA registration number */
export function generateCoaNo(): string {
  return `COA/${new Date().getFullYear()}/${Math.floor(10000 + Math.random() * 90000)}`;
}

/** Firm name with type suffix for uniqueness */
export function generateFirmName(typeName: string): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let rand = '';
  for (let i=0; i<6; i++) rand += chars.charAt(Math.floor(Math.random() * chars.length));
  return `AutoFirm ${typeName} ${rand}`;
}
