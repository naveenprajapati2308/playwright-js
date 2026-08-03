@echo off
REM ============================================================
REM  Playwright JS Test Automation Framework — Windows Runner
REM ============================================================

echo.
echo  Select what to run:
echo  1.  Install dependencies (first time)
echo  2.  Install Playwright browsers (first time)
echo  3.  Run ALL Playwright specs
echo  4.  Run SMOKE specs only
echo  5.  Run REGRESSION specs only
echo  6.  Run land login spec in Chrome
echo  7.  Run ALL Playwright specs in Chrome
echo  8.  Open Playwright UI mode
echo  9.  Open Playwright HTML report
echo  10. Generate + Open Allure report
echo.
set /p choice="Enter choice (1-10): "

IF "%choice%"=="1"  ( npm install )
IF "%choice%"=="2"  ( npx playwright install --with-deps )
IF "%choice%"=="3"  ( npx playwright test )
IF "%choice%"=="4"  ( npx playwright test --grep "@smoke" )
IF "%choice%"=="5"  ( npx playwright test --grep "@regression" )
IF "%choice%"=="6"  ( npx playwright test tests/specs/mphidb/land/land-login.spec.ts --project=chrome )
IF "%choice%"=="7"  ( npx playwright test --project=chrome )
IF "%choice%"=="8"  ( npx playwright test --ui )
IF "%choice%"=="9"  ( npx playwright show-report reports/playwright-html )
IF "%choice%"=="10" (
    allure generate reports/allure-results --clean -o reports/allure-report
    allure open reports/allure-report
)

echo.
echo ============================================================
echo  Report Locations:
echo  Playwright HTML  : reports/playwright-html/index.html
echo  JUnit XML        : reports/junit/junit-report.xml
echo  JSON             : reports/json/test-results.json
echo  Allure Results   : reports/allure-results/
echo  Allure HTML      : reports/allure-report/index.html
echo  Cucumber JSON    : reports/cucumber/cucumber-report.json
echo  Cucumber HTML    : reports/cucumber/cucumber-report.html
echo  Screenshots      : test-results/ (on failure)
echo  Videos           : test-results/ (on failure)
echo  Traces           : test-results/ (on failure)
echo ============================================================
pause
