<<<<<<< HEAD
# Playwright JS Test Automation Framework

A complete E2E test automation framework using **Playwright 1.41 + TypeScript** with full reporting support, including both regular Playwright specs and Cucumber BDD.

---

## Prerequisites

| Tool | Version | Download |
|---|---|---|
| Node.js | 18+ | https://nodejs.org |
| npm | 9+ | Bundled with Node.js |
| Allure CLI (optional) | Latest | https://allurereport.org/docs/install |

> Playwright installs its own browsers — no separate Chrome install needed.

---

## Project Structure

```
playwright-js/
├── package.json
├── playwright.config.ts          # All 4 reporters wired in one config
├── cucumber/
│   ├── cucumber.config.ts        # Cucumber reporter config
│   ├── features/                 # Gherkin BDD feature files
│   │   ├── login.feature
│   │   ├── navigation.feature
│   │   └── form.feature
│   ├── step_definitions/         # Step implementations
│   │   ├── world.ts              # Custom World (holds browser/page)
│   │   ├── loginSteps.ts
│   │   ├── navigationSteps.ts
│   │   └── formSteps.ts
│   └── hooks/
│       └── hooks.ts              # Before/After (browser setup + screenshot on fail)
├── pages/                        # Page Object Model
│   ├── BasePage.ts
│   ├── LoginPage.ts
│   ├── HomePage.ts
│   └── FormPage.ts
├── tests/
│   ├── specs/                    # Regular Playwright tests
│   │   ├── login.spec.ts         # 9 tests incl. data-driven loop
│   │   ├── navigation.spec.ts    # 8 tests
│   │   └── form.spec.ts          # Nested describes for checkbox/dropdown
│   └── fixtures/
│       └── login-data.json
└── reports/
    ├── playwright-html/          # Built-in Playwright HTML
    ├── junit/                    # JUnit XML
    ├── json/                     # JSON results
    ├── allure-results/           # Raw Allure data
    ├── allure-report/            # Generated Allure HTML
    └── cucumber/                 # Cucumber JSON + HTML
```

---

## Setup

```bash
npm install
npx playwright install chromium chrome ffmpeg
```

> The verified local setup for visible Chrome execution is `chromium + chrome + ffmpeg`. The `ffmpeg` install is required for video artifacts during test runs.

---

## Run Tests

### Windows
```bash
run.bat
```

### Mac / Linux
```bash
chmod +x run.sh && ./run.sh
```

### npm / npx Commands

| Command | Description |
|---|---|
| `npx playwright test tests/specs/login.spec.ts --project=chrome` | Run the login suite in visible Chrome |
| `npx playwright test --project=chrome` | Run all Playwright specs in visible Chrome |
| `npx playwright test` | Run all specs with the default config |
| `npx playwright test --grep @smoke` | Smoke tests only |
| `npx playwright test --grep @regression` | Regression tests only |
| `npx playwright test --debug` | Debug mode (step through) |
| `npx playwright test --ui` | Interactive UI mode |
| `npx playwright show-report reports/playwright-html` | Open HTML report |
| `npx cucumber-js --config cucumber/cucumber.config.ts` | Run Cucumber features |
| `npx cucumber-js --config cucumber/cucumber.config.ts --tags @smoke` | Cucumber smoke only |
| `allure generate reports/allure-results --clean -o reports/allure-report` | Generate Allure |
| `allure open reports/allure-report` | Open Allure HTML |

---

## Report Locations

| Report | Location | When Generated |
|---|---|---|
| **Playwright HTML** | `reports/playwright-html/index.html` | Auto on every `playwright test` run |
| **JUnit XML** | `reports/junit/junit-report.xml` | Auto on every `playwright test` run |
| **JSON** | `reports/json/test-results.json` | Auto on every `playwright test` run |
| **Allure Results** | `reports/allure-results/` | Auto on every `playwright test` run |
| **Allure HTML** | `reports/allure-report/index.html` | After `allure generate` |
| **Cucumber JSON** | `reports/cucumber/cucumber-report.json` | When running Cucumber |
| **Cucumber HTML** | `reports/cucumber/cucumber-report.html` | When running Cucumber |
| **Screenshots/Videos** | `test-results/` | On test failure (auto) |
| **Traces** | `test-results/` | On test failure (viewable in `playwright show-trace`) |

---

## Importance of Each Report

| Report | Why it is useful |
|---|---|
| **Playwright HTML** | Best for quick visual review of test results, passed/failed status, and browser traces. |
| **JUnit XML** | Useful for CI pipelines, Jenkins, and other test management tools. |
| **JSON** | Good for custom integrations, dashboards, and downstream automation. |
| **Allure Results** | Stores structured test metadata for richer reporting and trend analysis. |
| **Allure HTML** | Provides a polished, interactive report with history, categories, and execution details. |
| **Cucumber JSON/HTML** | Useful when running BDD features to review scenario outcomes clearly. |
| **Screenshots / Videos / Traces** | Help diagnose UI failures by showing what happened at the moment of failure. |

---

## Key Differences from Cypress

| Feature | Cypress | Playwright |
|---|---|---|
| Multi-browser | Limited (Chrome, Firefox, Edge) | All major browsers + mobile |
| Multi-tab | ❌ | ✅ |
| API testing | ❌ | ✅ (`request` fixture) |
| Mobile emulation | ❌ | ✅ |
| Trace viewer | ❌ | ✅ (`playwright show-trace`) |
| Built-in reporters | Mochawesome, JUnit | HTML, JUnit, JSON, Line, Dot |
| Allure | Plugin | `allure-playwright` |
| Headless by default | No | Yes |
| Video on failure | No | Yes (`retain-on-failure`) |
=======
# playwright-js
this is the standerd framwork for the autpmation scripting and validating the testcases with advance feature screenshot,video and reports 
>>>>>>> dcd6800f7cd0fd168ebdd2a5cc0539863ee32d02
