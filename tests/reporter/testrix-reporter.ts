/**
 * TestrixReporter — Playwright custom reporter
 *
 * Fires the same event stream that the Selenium/MPHIDB PortalApiClient.java
 * uses, so the Playwright run appears live in the Testrix Automation Portal.
 *
 * Required env vars (all optional — reporter silently no-ops when absent):
 *   PORTAL_URL       e.g. http://localhost:18080
 *   EXECUTION_ID     e.g. exec-001  (set by the Testrix execution-manager)
 *   PORTAL_API_KEY   e.g. shared-secret
 *
 * Optional env vars:
 *   TESTER_NAME      default "Automation User"
 *   ENVIRONMENT      default "QA"
 *   FRAMEWORK_VERSION default "v1.0.0"
 */

import type {
  Reporter,
  FullConfig,
  Suite,
  TestCase,
  TestResult,
  FullResult,
  TestStep,
} from '@playwright/test/reporter';
import * as https from 'https';
import * as http from 'http';
import * as os from 'os';
import * as path from 'path';

const FRAMEWORK_NAME = 'playwright-js';

// ── helpers ──────────────────────────────────────────────────────────────────

// Playwright error messages/stack traces routinely contain ANSI color codes (raw ESC,
// decimal 27) for terminal-colored diffs. The JSON spec requires every control character
// below decimal 32 to be escaped, not just newline/CR/tab — an unescaped ESC byte produces
// invalid JSON that the backend's parser rejects outright (HTTP 400), silently dropping the
// whole event (e.g. TEST_FAILED), which then lets a real failure show up as PASSED. Builds
// the escaped string char-by-char (rather than a regex character-class range) so there's no
// escape-sequence source text that could be misread as a literal control byte.
function escapeJson(s: string | null | undefined): string {
  if (!s) return '';
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s.charAt(i);
    const code = s.charCodeAt(i);
    if (ch === '\\') out += '\\\\';
    else if (ch === '"') out += '\\"';
    else if (ch === '\n') out += '\\n';
    else if (ch === '\r') out += '\\r';
    else if (ch === '\t') out += '\\t';
    else if (ch === '\b') out += '\\b';
    else if (ch === '\f') out += '\\f';
    else if (code < 32) out += '\\u' + code.toString(16).padStart(4, '0');
    else out += ch;
  }
  return out;
}

function now(): string {
  return new Date().toISOString();
}

function moduleFor(test: TestCase): string {
  // Use the spec file's base name (without extension) as the "module" name,
  // mirroring how the Selenium listener uses the TestNG @Test context name.
  return path.basename(test.location.file, path.extname(test.location.file));
}

interface RecordedStep {
  name: string;
  status: 'PASS' | 'FAIL';
  durationMs: number;
  errorMessage?: string;
}

// Serializes the recorded test.step() list as a JSON array, matching
// ExecutionEventService.saveStepsIfPresent()'s expected {name, status,
// durationMs, errorMessage} shape — this is what feeds Testrix's existing
// Test Steps panel (the same one Maven/TestNG test cases already populate
// from testng-results.xml's reporter-output), so a Playwright test case
// shows its logical steps (register, login, fill form, submit, ...)
// instead of always looking like one flat, opaque test case.
function stepsJson(steps: RecordedStep[]): string {
  const parts = steps.map(s => {
    let obj = `{"name":"${escapeJson(s.name)}","status":"${s.status}","durationMs":${s.durationMs}`;
    if (s.errorMessage) obj += `,"errorMessage":"${escapeJson(s.errorMessage)}"`;
    return obj + '}';
  });
  return `[${parts.join(',')}]`;
}

// ── reporter ─────────────────────────────────────────────────────────────────

class TestrixReporter implements Reporter {
  private portalUrl: string | null = null;
  private executionId: string | null = null;
  private apiKey: string = '';

  private suiteStartMs: number = 0;
  private passed: number = 0;
  private failed: number = 0;
  private skipped: number = 0;

  // Track modules (spec files) we have already sent MODULE_STARTED for.
  private startedModules: Set<string> = new Set();
  // Accumulate per-module stats for MODULE_COMPLETED.
  private moduleStats: Map<string, { passed: number; failed: number; skipped: number; startMs: number }> = new Map();
  // Recorded test.step() calls for the currently-running test, keyed by TestCase.id — cleared
  // after each test ends so it never leaks into the next test's payload.
  private stepsByTest: Map<string, RecordedStep[]> = new Map();

  // ── steps ────────────────────────────────────────────────────────────────────

  onStepEnd(test: TestCase, result: TestResult, step: TestStep): void {
    // Playwright fires this for every internal action too (page.click, expect, fixtures,
    // hooks, …), not just explicit test.step() calls — category 'test.step' is exactly the
    // ones this project's tests name deliberately (e.g. test.step('Register new architect', …)),
    // so only those become reportable steps; everything else would just be noise.
    if (step.category !== 'test.step') return;

    const list = this.stepsByTest.get(test.id) || [];
    list.push({
      name: step.title,
      status: step.error ? 'FAIL' : 'PASS',
      durationMs: Math.round(step.duration),
      errorMessage: step.error?.message,
    });
    this.stepsByTest.set(test.id, list);
  }

  // ── lifecycle ──────────────────────────────────────────────────────────────

  onBegin(config: FullConfig, suite: Suite): void {
    this.portalUrl = process.env.PORTAL_URL?.trim() || null;
    this.executionId = process.env.EXECUTION_ID?.trim() || null;
    this.apiKey = process.env.PORTAL_API_KEY?.trim() || 'shared-secret';

    if (!this.portalUrl || !this.executionId) {
      // Standalone run — no portal wired up.
      return;
    }

    this.suiteStartMs = Date.now();

    const tester = process.env.TESTER_NAME || 'Automation User';
    const env = process.env.ENVIRONMENT || 'QA';
    const version = process.env.FRAMEWORK_VERSION || 'v1.0.0';
    const baseUrl = process.env.BASE_URL || process.env.AUTHORITY_URL || '';
    const totalTests = suite.allTests().length;
    // FullConfig.projects always lists every *configured* project, not just the one actually
    // invoked via `--project=<x>` — there's no reliable public API to introspect that from
    // onBegin, so the runner tells us directly instead of us guessing from config.projects[0].
    const browser = process.env.PORTAL_REQUESTED_BROWSER || config.projects[0]?.name || 'chrome';

    const data = `{`
      + `"suiteName":"${escapeJson(FRAMEWORK_NAME)}",`
      + `"suiteXml":"playwright",`
      + `"browser":"${escapeJson(browser)}",`
      + `"browserVersion":"Unknown",`
      + `"os":"${escapeJson(os.type())}",`
      + `"osVersion":"${escapeJson(os.release())}",`
      + `"nodeVersion":"${escapeJson(process.version)}",`
      + `"hostname":"${escapeJson(os.hostname())}",`
      + `"tester":"${escapeJson(tester)}",`
      + `"environment":"${escapeJson(env)}",`
      + `"frameworkVersion":"${escapeJson(version)}",`
      + `"baseUrl":"${escapeJson(baseUrl)}",`
      + `"totalExpectedTests":${totalTests}`
      + `}`;

    this.pushEvent('SUITE_STARTED', data);
  }

  onTestBegin(test: TestCase): void {
    if (!this.portalUrl || !this.executionId) return;

    const mod = moduleFor(test);

    // Fire MODULE_STARTED once per unique spec file.
    if (!this.startedModules.has(mod)) {
      this.startedModules.add(mod);
      this.moduleStats.set(mod, { passed: 0, failed: 0, skipped: 0, startMs: Date.now() });

      const mData = `{"moduleName":"${escapeJson(mod)}","suiteXml":"playwright"}`;
      this.pushEvent('MODULE_STARTED', mData);
    }

    const data = `{`
      + `"testName":"${escapeJson(test.title)}",`
      + `"displayName":"${escapeJson(test.title)}",`
      + `"moduleName":"${escapeJson(mod)}",`
      + `"className":"${escapeJson(test.location.file)}",`
      + `"methodName":"${escapeJson(test.title)}"`
      + `}`;

    this.pushEvent('TEST_STARTED', data);
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    if (!this.portalUrl || !this.executionId) return;

    const mod = moduleFor(test);
    const duration = result.duration;
    const stats = this.moduleStats.get(mod)!;
    const steps = this.stepsByTest.get(test.id) || [];

    if (result.status === 'passed') {
      this.passed++;
      stats.passed++;

      const data = `{`
        + `"testName":"${escapeJson(test.title)}",`
        + `"displayName":"${escapeJson(test.title)}",`
        + `"moduleName":"${escapeJson(mod)}",`
        + `"className":"${escapeJson(test.location.file)}",`
        + `"methodName":"${escapeJson(test.title)}",`
        + `"durationMs":${duration},`
        + `"retryCount":${result.retry},`
        + `"steps":${stepsJson(steps)}`
        + `}`;
      this.pushEvent('TEST_PASSED', data);

    } else if (result.status === 'failed' || result.status === 'timedOut') {
      this.failed++;
      stats.failed++;

      const err = result.error;
      const exType = 'PlaywrightError';
      const exMsg = escapeJson(err?.message || 'Test failed');
      const stackTrace = escapeJson(err?.stack || '');


      const screenshotAttachment = result.attachments.find(
        a => a.name === 'screenshot' && a.contentType === 'image/png'
      );
      const videoAttachment = result.attachments.find(
        a => a.name === 'video' && a.contentType === 'video/webm'
      );

      const relativeArtifactPath = (attachmentPath: string, subDir: string): string => {
        const basename = attachmentPath.replace(/\\/g, '/').split('/').pop() || '';
        return `executions/${this.executionId}/${subDir}/${basename}`;
      };
      const screenshotPath = screenshotAttachment?.path
        ? escapeJson(relativeArtifactPath(screenshotAttachment.path, 'screenshots'))
        : '';
      const videoPath = videoAttachment?.path
        ? escapeJson(relativeArtifactPath(videoAttachment.path, 'videos'))
        : '';

      const data = `{`
        + `"testName":"${escapeJson(test.title)}",`
        + `"displayName":"${escapeJson(test.title)}",`
        + `"moduleName":"${escapeJson(mod)}",`
        + `"className":"${escapeJson(test.location.file)}",`
        + `"methodName":"${escapeJson(test.title)}",`
        + `"durationMs":${duration},`
        + `"retryCount":${result.retry},`
        + `"exceptionType":"${exType}",`
        + `"exceptionMessage":"${exMsg}",`
        + `"stackTrace":"${stackTrace}",`
        + `"screenshotPath":"${screenshotPath}",`
        + `"steps":${stepsJson(steps)}`
        + `}`;
      this.pushEvent('TEST_FAILED', data);

      if (screenshotAttachment) {
        const shotData = `{`
          + `"filePath":"${screenshotPath}",`
          + `"testName":"${escapeJson(test.title)}",`
          + `"className":"${escapeJson(test.location.file)}",`
          + `"methodName":"${escapeJson(test.title)}"`
          + `}`;
        this.pushEvent('SCREENSHOT_CAPTURED', shotData);
      }
      if (videoAttachment) {
        const videoData = `{`
          + `"filePath":"${videoPath}",`
          + `"testName":"${escapeJson(test.title)}",`
          + `"className":"${escapeJson(test.location.file)}",`
          + `"methodName":"${escapeJson(test.title)}"`
          + `}`;
        this.pushEvent('VIDEO_CAPTURED', videoData);
      }

    } else {
      // skipped / pending
      this.skipped++;
      stats.skipped++;

      const reason = escapeJson(result.error?.message || 'Test skipped');
      const data = `{`
        + `"testName":"${escapeJson(test.title)}",`
        + `"displayName":"${escapeJson(test.title)}",`
        + `"moduleName":"${escapeJson(mod)}",`
        + `"className":"${escapeJson(test.location.file)}",`
        + `"methodName":"${escapeJson(test.title)}",`
        + `"skipReason":"${reason}"`
        + `}`;
      this.pushEvent('TEST_SKIPPED', data);
    }

    this.stepsByTest.delete(test.id);

    // Check if all tests in this module are done by detecting a new module in the next call,
    // OR we flush modules in onEnd. We flush in onEnd to keep it simple.
  }

  onEnd(result: FullResult): void {
    if (!this.portalUrl || !this.executionId) return;

    const durationMs = Date.now() - this.suiteStartMs;
    const total = this.passed + this.failed + this.skipped;
    const passRate = total === 0 ? 0 : Math.round((this.passed / total) * 1000) / 10;
    const exitStatus = this.failed > 0 ? 'PARTIAL' : 'PASSED';

    // Flush MODULE_COMPLETED for every module we started.
    for (const [mod, stats] of this.moduleStats.entries()) {
      const modTotal = stats.passed + stats.failed + stats.skipped;
      const modPassRate = modTotal === 0 ? 0 : Math.round((stats.passed / modTotal) * 1000) / 10;
      const modDur = Date.now() - stats.startMs;

      const mData = `{`
        + `"moduleName":"${escapeJson(mod)}",`
        + `"totalTests":${modTotal},`
        + `"passed":${stats.passed},`
        + `"failed":${stats.failed},`
        + `"skipped":${stats.skipped},`
        + `"passRate":${modPassRate},`
        + `"durationMs":${modDur}`
        + `}`;
      this.pushEvent('MODULE_COMPLETED', mData);
    }

    const data = `{`
      + `"suiteName":"${escapeJson(FRAMEWORK_NAME)}",`
      + `"totalTests":${total},`
      + `"passed":${this.passed},`
      + `"failed":${this.failed},`
      + `"skipped":${this.skipped},`
      + `"passRate":${passRate},`
      + `"durationMs":${durationMs},`
      + `"durationSeconds":${Math.floor(durationMs / 1000)},`
      + `"exitStatus":"${exitStatus}",`
      + `"reportPath":"reports/playwright-html/index.html",`
      + `"xmlPath":"reports/junit/junit-report.xml"`
      + `}`;
    this.pushEvent('SUITE_COMPLETED', data);
  }

  // ── fire-and-forget POST ───────────────────────────────────────────────────

  private pushEvent(eventType: string, dataJson: string): void {
    if (!this.portalUrl || !this.executionId) return;

    const payload = `{`
      + `"executionId":"${escapeJson(this.executionId)}",`
      + `"eventType":"${eventType}",`
      + `"timestamp":"${now()}",`
      + `"data":${dataJson}`
      + `}`;

    const url = new URL(`${this.portalUrl}/api/events/execution`);
    const lib = url.protocol === 'https:' ? https : http;
    const opts = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
        'X-API-Key': this.apiKey,
      },
    };

    // Fire-and-forget: errors are logged but never rethrow.
    try {
      const req = (lib as typeof http).request(opts as http.RequestOptions, (res) => {
        if (res.statusCode && res.statusCode >= 400) {
          console.error(`[TestrixReporter] Event ${eventType} returned HTTP ${res.statusCode}`);
        }
        res.resume(); // drain body
      });
      req.on('error', (err) => {
        console.error(`[TestrixReporter] Failed to push ${eventType}:`, err.message);
      });
      req.write(payload);
      req.end();
    } catch (err: any) {
      console.error(`[TestrixReporter] Unexpected error pushing ${eventType}:`, err?.message);
    }
  }
}

export default TestrixReporter;
