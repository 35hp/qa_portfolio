# SauceDemo UI Tests (Cypress)

Automated UI tests for [SauceDemo](https://www.saucedemo.com/), a demo online shop.
They are written in JavaScript with [Cypress](https://www.cypress.io/) and follow the manual
[test cases](../TestCases/SauceDemo_Test_Cases_Final.xlsx): one spec file per test suite,
each test named by its Test Case ID (for example `SD-LOG-001`).

---

## Contents

1. [Quick start](#quick-start)
2. [Requirements](#requirements)
3. [Running the tests](#running-the-tests)
4. [Project structure](#project-structure)
5. [How the project works](#how-the-project-works)
6. [Troubleshooting](#troubleshooting)

---

## Quick start

```bash
cd UI/Cypress
npm install
npm test
```

This runs every suite once, as `standard_user`, in headless Chrome.

---

## Requirements

| Tool | Notes |
|---|---|
| [Node.js](https://nodejs.org/) | A current LTS version, includes `npm` |
| A browser | Google Chrome (default), Mozilla Firefox or Microsoft Edge |
| Internet access | Tests run against the live site https://www.saucedemo.com |

> **Electron is not used.** Tests run only in real browsers: Chrome, Firefox and Edge.
> Asking for any other browser stops the run with an error.

All commands below are run from the `UI/Cypress` folder.

---

## Running the tests

### Most used commands

| Command | What it does |
|---|---|
| `npm test` | All suites as `standard_user`, in Chrome |
| `npm run test:smoke` | Only tests tagged `@smoke` |
| `npm run test:regression` | Only tests tagged `@regression` (P0 and P1) |
| `npm run test:all-users` | All suites once per user type, then a summary |
| `npm run cy:open` | Opens the Cypress app to pick and watch tests interactively |

### Choose a user type

SauceDemo has several user types, each with its own built-in defects.
Every run uses **one** user type for all suites.

| Command | User type | What to expect |
|---|---|---|
| `npm run test:standard` | `standard_user` | Normal behaviour |
| `npm run test:problem` | `problem_user` | Wrong images, broken buttons and forms |
| `npm run test:performance` | `performance_glitch_user` | Slow responses (timeouts are raised to 10 s) |
| `npm run test:error` | `error_user` | Errors on some actions |
| `npm run test:visual` | `visual_user` | Layout and visual differences |

Failures for users other than `standard_user` are **expected**: they show that user's defects.

`npm run test:all-users` runs everything five times (once per user) and ends with a summary like:

```
=== Summary by user type ===
PASS  standard_user            0 failed test(s)
FAIL  problem_user             <n> failed test(s)
...
```

### Choose a browser

| Command | Browser |
|---|---|
| `npm run test:chrome` | Chrome (same as `npm test`) |
| `npm run test:firefox` | Firefox |
| `npm run test:edge` | Edge |

### Combine options

Use the environment variables `SD_USER` and `SD_BROWSER` with any command:

```bash
# problem_user in Firefox
SD_USER=problem_user SD_BROWSER=firefox npm test

# Smoke tests for every user type in Edge
SD_BROWSER=edge npm run test:all-users -- --expose grepTags=@smoke
```

On Windows (cmd or PowerShell), use the `cross-env` package that is already installed:

```bash
npx cross-env SD_USER=problem_user SD_BROWSER=firefox npm test
```

### Run one spec or one test

Anything after `--` is passed straight to `cypress run`:

```bash
# One spec file
npm test -- --spec cypress/e2e/TS01_login.cy.js

# One test, by its Test Case ID
npm test -- --expose grep=SD-LOG-001

# Tests of one priority
npm test -- --expose grepTags=@P0
```

### Options at a glance

| Setting | Values | Default |
|---|---|---|
| `SD_USER` | `standard_user`, `problem_user`, `performance_glitch_user`, `error_user`, `visual_user` | `standard_user` |
| `SD_BROWSER` | `chrome`, `firefox`, `edge` | `chrome` |
| `--expose grepTags=...` | `@smoke`, `@regression`, `@P0`, `@P1`, `@P2`, `@P3` | all tests |
| `--expose grep=...` | Part of a test title, e.g. `SD-CRT` | all tests |

### Results

- Results are printed in the terminal.
- Screenshots of failed tests are saved in `cypress/screenshots/` (not committed to git).
- Video recording is turned off.

---

## Project structure

```
UI/
└── Cypress/
    ├── cypress.config.js      Cypress settings: site URL, screen size, browsers, user type
    ├── package.json           Dependencies and npm scripts (the commands above)
    ├── scripts/
    │   ├── cypress-run.js     Starts Cypress in the chosen browser (SD_BROWSER)
    │   └── run-all-users.js   Runs all suites once per user type and prints a summary
    └── cypress/
        ├── e2e/               Test specs, one per suite (TS01 … TS10)
        ├── pages/             Page Objects: selectors and actions for each page
        ├── fixtures/          Test data: users, products, customers, messages, visual baseline
        └── support/           Shared code: custom commands, tags, user type selection
```

### Test suites (`cypress/e2e/`)

| Spec | Suite | Test ID prefix |
|---|---|---|
| `TS01_login.cy.js` | Login | `SD-LOG` |
| `TS02_menu_logout.cy.js` | Menu & Logout | `SD-MNU` |
| `TS03_product_catalog.cy.js` | Product Catalog | `SD-INV` |
| `TS04_shopping_cart.cy.js` | Shopping Cart | `SD-CRT` |
| `TS05_checkout_information.cy.js` | Checkout: Information | `SD-CHK` |
| `TS06_checkout_order.cy.js` | Checkout: Order | `SD-ORD` |
| `TS07_access_control.cy.js` | Access Control | `SD-ACC` |
| `TS08_special_users.cy.js` | Special Users | `SD-USR` |
| `TS09_ui_usability.cy.js` | UI & Usability | `SD-UI` |
| `TS10_end_to_end.cy.js` | End-to-End | `SD-E2E` |

### Page Objects (`cypress/pages/`)

Each page of the site has one class holding its selectors and actions,
so tests read like steps and selectors live in one place.

| File | Page |
|---|---|
| `LoginPage.js` | Login form |
| `Header.js` | Top bar: logo, menu, cart link (shared by all pages) |
| `InventoryPage.js` | Product list |
| `ProductPage.js` | Single product details |
| `CartPage.js` | Shopping cart |
| `CheckoutInfoPage.js` | Checkout step one: customer information |
| `CheckoutOverviewPage.js` | Checkout step two: order overview |
| `CheckoutCompletePage.js` | Order confirmation |

Selectors use the site's `data-test` attributes, for example `[data-test="login-button"]`.

### Test data (`cypress/fixtures/`)

| File | Contains |
|---|---|
| `users.json` | Usernames of every user type and the shared password |
| `products.json` | Expected product names and prices |
| `customers.json` | Names and postal codes for checkout forms |
| `messages.json` | Expected error and info messages |
| `visual-baseline.json` | Reference layout of the Inventory page, used by the `visual_user` test |

### Shared code (`cypress/support/`)

| File | Purpose |
|---|---|
| `e2e.js` | Loaded before every spec: registers tag filtering and commands, raises timeouts for `performance_glitch_user` |
| `commands.js` | Custom commands: `cy.login()` and `cy.pressEnter()` |
| `user.js` | Reads the user type of the run and provides `onlyFor()` |
| `tags.js` | Builds tags for a test from its priority |

---

## How the project works

### One user type per run

The user type is read once at the start of a run, from `SD_USER` (or `--expose user=<name>`).
Every spec logs in as that user, and suite titles show it, e.g. `TS01 Login [problem_user]`.
An unknown user type stops the run with a clear error.

A few tests only make sense for one user type, for example
"`problem_user`: every product shows its own image". They are wrapped in `onlyFor(...)`
in `TS08_special_users.cy.js` and are skipped in runs of other users.

### Tags

Each test gets tags from its priority in the test case workbook:

| Tag | Given to |
|---|---|
| `@P0` … `@P3` | Every test, by priority (P0 = Critical, P3 = Low) |
| `@regression` | P0 and P1 tests |
| `@smoke` | Tests that are part of the Smoke Test checklist |

Example from a spec:

```js
it('SD-LOG-001 Login with valid credentials', tags('P0', { smoke: true }), () => { ... })
```

Filtering by tags is done by the [@cypress/grep](https://github.com/cypress-io/cypress/tree/develop/npm/grep) plugin.

### Faster logins

Tests whose precondition is "logged in" call `cy.login()`.
It logs in through the UI once per user and reuses the saved session,
so the login form is not filled again in every test.

### Browser handling

- `scripts/cypress-run.js` checks `SD_BROWSER` and starts `cypress run --browser <name>`.
- `cypress.config.js` hides every browser except Chrome, Firefox and Edge, and refuses to launch any other.
- `cy.pressEnter()` sends a real Enter key press. Chrome and Edge need a low-level key event for this;
  Firefox uses Cypress's built-in `cy.press`.
- The visual baseline keeps a separate layout per browser family, because Firefox scrollbars take no page width.

### Main settings (`cypress.config.js`)

| Setting | Value |
|---|---|
| Site URL | `https://www.saucedemo.com` |
| Screen size | 1280 × 800 |
| Video | Off |
| Default user | `standard_user` |

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `SD_BROWSER="..." is not supported` | Use `chrome`, `firefox` or `edge` |
| `Unknown user type "..."` | Use one of the five user types listed above |
| Browser not found | Install that browser, or run with a different `SD_BROWSER` |
| `cypress: command not found` | Run `npm install` in `UI/Cypress` first |
| Many failures for a non-standard user | Expected: those users have built-in defects |
| Timeouts | Check your internet connection; the site is live, not local |

Defects found by these tests are written up in [Bug Reports](../BugReports/Bug_Reports.md).
