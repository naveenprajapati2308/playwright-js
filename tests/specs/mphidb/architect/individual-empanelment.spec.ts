/**
 * Architect Empanelment — Individual Flow (Testrix per-type module)
 * Maps from: testCases/ArchitectEmpanelment/IndividualEmpanelmentFlow.java (TC_AR_010-021)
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
  orgType: 'Individual',
  typeName: 'Individual',
  hasShareholders: false,
};

test.describe.configure({ mode: 'serial' });

test.describe('Architect Empanelment — Individual Flow', () => {

  test('Individual Empanelment - Smoke @smoke @architect @mphidb', async ({ page }) => {
    test.setTimeout(300000);
    await runSmokeFlow(page, cfg);
  });

  test('Individual Empanelment - Regression @regression @architect @mphidb', async ({ page, browser }) => {
    test.setTimeout(600000); // includes a full second registration for the duplicate-firm check
    await runRegressionFlow(page, browser, cfg);
  });

});
