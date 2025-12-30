# Testing Guide

This project includes comprehensive testing with unit tests, E2E tests, and build validation.

## Test Structure

### Unit Tests (Vitest)
- **Location**: `tests/**/*.test.ts`
- **Framework**: Vitest with jsdom environment
- **Coverage**: 135 tests covering services, components, and utilities

**Run unit tests:**
```bash
npm test
```

### E2E Tests (Playwright)
- **Location**: `e2e/**/*.spec.ts`
- **Framework**: Playwright
- **Browser**: Chrome with extension loaded

#### Build Validation Tests (`e2e/build-validation.spec.ts`)
- Validates manifest.json structure and chrome.i18n configuration
- Checks for required build files (popup.html, background.js, content.js, etc.)
- Verifies i18n translations (_locales/en and _locales/fr)
- Validates extension icons
- Tests bundle sizes and security (no hardcoded secrets)

#### Functional Tests (`e2e/functional.spec.ts`)
- **Popup UI Tests**: Tab navigation, display validation
- **Storage Tests**: API key input and persistence
- **Visual Tests**: Layout verification with screenshots
- **Performance Tests**: Popup load time (<3 seconds)
- **Configuration Tests**: API and profile configuration

**Run E2E tests:**
```bash
# Run all E2E tests (headless)
npm run test:e2e

# Run with browser visible
npm run test:e2e:headed

# Run only functional tests with browser visible
npm run test:e2e:functional

# Run only build validation tests
npm run test:e2e:validation

# Debug mode
npm run test:e2e:debug

# View HTML report
npm run test:e2e:report
```

## Run All Tests

To run the complete test suite (lint + unit + build + E2E):

```bash
npm run test:all
```

This command will:
1. Run ESLint
2. Run unit tests (Vitest)
3. Build the extension
4. Run E2E tests (Playwright)

## Test Configuration

### Playwright Configuration
- **Test directory**: `./e2e`
- **Workers**: 1 (sequential execution for visibility)
- **Timeout**: 60 seconds for functional tests
- **Screenshots**: Enabled
- **Videos**: Enabled
- **Traces**: On first retry

### Vitest Configuration
- **Environment**: jsdom
- **Setup file**: `tests/setup.ts`
- **Coverage provider**: v8
- **Coverage formats**: text, json, html, lcov

## API Testing

The project includes a test API key for Mistral AI stored in `.env.test`. The functional tests validate:
- API configuration UI
- Profile customization
- Model selection

**Note**: Real API calls are not performed in E2E tests to avoid rate limiting and ensure consistent test execution.

## Debugging Failed Tests

When a Playwright test fails:
1. Check the `test-results/` directory for screenshots and videos
2. Use `npm run test:e2e:debug` to run tests in debug mode
3. View the HTML report with `npm run test:e2e:report`

## CI/CD

The test suite is designed to run in CI environments:
- Headless mode by default
- Retries enabled in CI (2 retries)
- `forbidOnly` prevents committed `.only()` tests

## Test Results

Current test coverage:
- **Unit tests**: 135 tests across 10 files
- **E2E tests**: 23 tests (14 validation + 9 functional)
- **Total**: 158 tests

All tests passing ✅
