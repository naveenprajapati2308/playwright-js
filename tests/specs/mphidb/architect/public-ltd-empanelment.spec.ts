/**
 * Architect Empanelment — PublicLtd Flow (Testrix per-type module)
 *
 * Owns its own literal test() titles (rather than delegating entirely to
 * empanelment-flow-helpers.ts) so Testrix's runner can discover this
 * type's @smoke/@regression tags directly from THIS file when a module is
 * scoped to just this one spec (see framework-runner's handleTags(), which
 * regex-scans the exact file a module points at).
 */
import { test } from '@playwright/test';
import { runSmokeFlow, runRegressionFlow, EmpanelmentFlowConfig } from './empanelment-flow-helpers';

const cfg: EmpanelmentFlowConfig = {
  orgType        : 'Firm',
  typeName       : 'PublicLtd',
  hasShareholders: true,
  selectFirmType : async (app) => { await app.selectFirmType4(); },
};

test.describe.configure({ mode: 'serial' });

test.describe('Architect Empanelment — PublicLtd Flow', () => {

  test('PublicLtd Empanelment - Smoke @smoke @architect @mphidb', async ({ page }) => {
    test.setTimeout(300000);
    await runSmokeFlow(page, cfg);
  });

  test('PublicLtd Empanelment - Regression @regression @architect @mphidb', async ({ page, browser }) => {
    test.setTimeout(600000); // includes a full second registration for the duplicate-firm check
    await runRegressionFlow(page, browser, cfg);
  });

});
