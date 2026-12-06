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
| `npm run test:parallel` | All suites for every user type in every browser, several at a time ([details](#run-everything-in-parallel)) |
| `npm run cy:open` | Opens the Cypress app to pick and watch tests interactively |

### Choose a user type

SauceDemo has several user types, each with its own built-in defects.
Every run uses **one** user type for all suites.

| Command | User type | What to expect |
|---|---|---|
| `npm run test:standard` | `standard_user` | Normal behaviour |
| `npm run test:problem` | `problem_user` | Wrong images, broken buttons and forms |
| `npm run test:performance` | `performance_glitch_user` | Slow page loads (fails the load-time checks) |
| `npm run test:error` | `error_user` | Errors on some actions |
| `npm run test:visual` | `visual_user` | Layout and visual differences |

`standard_user` is the reference: it fails only the two known site bugs, which affect every user
([BUG-001 and BUG-002](../BugReports/Bug_Reports.md), tests marked `[BUG-00x]` in their titles).
Any extra failure for another user type is **expected**: it shows that user's defects.

`npm run test:all-users` runs everything five times (once per user) and ends with a summary like:

```
=== Summary by user type ===
FAIL  standard_user            2 failed test(s)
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

### Run everything in parallel

`npm run test:parallel` runs the full suite for every user type in Chrome, Firefox and Edge
(15 runs), 3 at a time instead of one after another. On a 6-core machine this takes about
15 minutes instead of about 50:

```
START  chrome   performance_glitch_user
FAIL   chrome   standard_user            2 failed  87s  (4/15)
...
=== Summary by browser and user type (878s in total) ===
FAIL  chrome   standard_user            2 failed test(s)   cypress/logs/chrome-standard_user.log
      SD-CRT-006, SD-MNU-004
FAIL  chrome   problem_user             20 failed test(s)   cypress/logs/chrome-problem_user.log
      SD-CHK-002, SD-CHK-003, SD-CHK-004, SD-CHK-005, SD-CHK-006, SD-CRT-002, SD-CRT-004, SD-CRT-006
      ...
...
```

| Setting | Values | Default |
|---|---|---|
| `SD_BROWSERS` | Comma-separated browsers | `chrome,firefox,edge` |
| `SD_USERS` | Comma-separated user types | all five |
| `SD_PARALLEL` | How many runs at the same time | `3` |

```bash
# Chrome and Firefox only, 2 at a time
SD_BROWSERS=chrome,firefox SD_PARALLEL=2 npm run test:parallel

# Smoke tests everywhere
npm run test:parallel -- --expose grepTags=@smoke
```

- Each run's full output goes to `cypress/logs/<browser>-<user>.log`; the terminal only shows
  when runs start and finish, and the summary with the Test Case IDs of every failed test.
- After the summary comes a **results map**: one row per test, one column per user type and
  browser (`·` passed, `X` failed, `-` not run). It is also saved as `cypress/logs/results.md`
  (a Markdown table). Example:

  ```
  Test         Std C   Std F  Prob C  Prob F  Perf C  Perf F
  SD-MNU-003       ·       ·       X       X       ·       ·
  SD-MNU-004       X       X       X       X       X       X
  SD-USR-005       ·       ·       ·       ·       X       X
  Failed           2       2      20      20       4       4
  ```
- Screenshots go to `cypress/screenshots/<browser>/<user>/`, so runs do not overwrite each other.
- Each browser needs about 1 GB of memory. Raising `SD_PARALLEL` above the number of CPU cores
  slows every run down and can make the load-time tests (SD-USR-005, SD-USR-006) fail for
  `standard_user`. If that happens, lower `SD_PARALLEL` or use `npm run test:all-users`.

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
| `SD_BROWSERS`, `SD_USERS`, `SD_PARALLEL` | See [Run everything in parallel](#run-everything-in-parallel) | all browsers, all users, 3 |
| `--expose grepTags=...` | `@smoke`, `@regression`, `@P0`, `@P1`, `@P2`, `@P3` | all tests |
| `--expose grep=...` | Part of a test title, e.g. `SD-CRT` | all tests |

### Results

- Results are printed in the terminal (`test:parallel` also saves each run's output in `cypress/logs/`).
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
    │   ├── run-all-users.js   Runs all suites once per user type and prints a summary
    │   └── run-parallel.js    Runs every user type in every browser, several at a time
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
| `visual-baseline.json` | Reference layout of the Inventory page (as `standard_user`), used by SD-USR-010 |

### Shared code (`cypress/support/`)

| File | Purpose |
|---|---|
| `e2e.js` | Loaded before every spec: registers tag filtering and custom commands |
| `commands.js` | Custom commands: `cy.login()` and `cy.pressEnter()` |
| `user.js` | Reads and checks the user type of the run |
| `tags.js` | Builds tags for a test from its priority |
| `timing.js` | Page load timeout (15 s) and page load budget (4 s) |

---

## How the project works

### One user type per run

The user type is read once at the start of a run, from `SD_USER` (or `--expose user=<name>`).
Every test logs in as that user (tests of blocked logins also try `locked_out_user`),
and suite titles show it, e.g. `TS01 Login [problem_user]`.
An unknown user type stops the run with a clear error.

Every test runs for every user type. Tests written with one special user in mind
(TS08 Special Users) check behaviour any user should have, so `standard_user` passes them
and each special user fails only on its own defect, for example `problem_user` on
"SD-USR-001 Every product shows its own image".

Six manual cases have no test of their own, because they repeat other suites for one user:
SD-USR-002, 003, 004 (`problem_user`: sorting, add/remove, checkout form) and SD-USR-007, 008, 009
(`error_user`: add/remove, sorting, checkout). They are covered by running TS03–TS06 as that user.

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

### Slow pages and load times

Waiting for a page and judging its speed are kept apart, and both work the same for every user type:

- **Waiting:** each page object's `shouldBeDisplayed()` waits up to 15 s (`PAGE_LOAD_TIMEOUT`)
  for its page to load. Other commands keep Cypress's default 4 s. A slow page therefore does
  not stop a test or skip the rest of a suite.
- **Judging speed:** two performance tests in TS08 measure load times:

| Test | Checks | Fails for |
|---|---|---|
| SD-USR-005 | Login reaches the product list within 2 s | `performance_glitch_user` |
| SD-USR-006 | Every page loads within 4 s (`PAGE_LOAD_BUDGET_MS`) | `performance_glitch_user` |

SD-USR-006 opens each page directly by URL (login, inventory, product, cart and the three
checkout pages), so other users' checkout defects cannot fail it. It is a soft check:
it times every page without stopping, then fails once at the end with a list of all slow pages, for example:

```
pages slower than 4000 ms: expected [ 'Inventory (5083 ms)' ] to be empty
```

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
| `standard_user` fails SD-MNU-004 and SD-CRT-006 | Expected: known site bugs BUG-001 and BUG-002 |
| Timeouts | Check your internet connection; the site is live, not local |

Defects found by these tests are written up in [Bug Reports](../BugReports/Bug_Reports.md).
