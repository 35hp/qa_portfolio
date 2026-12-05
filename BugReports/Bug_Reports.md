# SauceDemo Bug Reports

Defects found while running the [test cases](../TestCases/SauceDemo_Test_Cases_Final.xlsx) and the [Cypress UI tests](../UI/Cypress/cypress/e2e) as `standard_user`.

**Environment:** https://www.saucedemo.com/, Chrome 158, Edge 158 and Firefox 161 (Cypress 16.5.0), desktop 1280x800, Linux. Found on 2026-12-05; reproduced in all three browsers on 2026-12-06.

| ID | Title | Severity | Priority | Test Case |
|---|---|---|---|---|
| [BUG-001](#bug-001) | Reset App State does not reset product buttons | Medium | P2 | SD-MNU-004, SD-E2E-002 |
| [BUG-002](#bug-002) | An order can be placed with an empty cart | Medium | P2 | SD-CRT-006 |

---

## BUG-001
**Reset App State does not reset product buttons**

| Field | Value |
|---|---|
| Severity | Medium: the page shows the wrong cart state until it is opened again |
| Priority | P2 |
| Test Case | SD-MNU-004 (also step 8 of SD-E2E-002) |
| Users | All users that can log in |

**Preconditions:** Browser with no SauceDemo session (cart is empty).

**Steps to reproduce**
1. Open https://www.saucedemo.com/ and log in as `standard_user` / `secret_sauce`.
2. Click 'Add to cart' on 'Sauce Labs Backpack'.
3. Open the burger menu (top left) and click 'Reset App State'.

**Expected result:** The 'Sauce Labs Backpack' button shows 'Add to cart'.

**Actual result:** The cart badge is gone, but the 'Sauce Labs Backpack' button still shows 'Remove'.

---

## BUG-002
**An order can be placed with an empty cart**

| Field | Value |
|---|---|
| Severity | Medium: creates orders with no items |
| Priority | P2 |
| Test Case | SD-CRT-006 |
| Users | All users that can log in |

**Preconditions:** Browser with no SauceDemo session (cart is empty).

**Steps to reproduce**
1. Open https://www.saucedemo.com/ and log in as `standard_user` / `secret_sauce`.
2. Click the cart icon (top right), then click 'Checkout'.
3. Enter First Name `John`, Last Name `Doe`, Zip/Postal Code `12345` and click 'Continue'.
4. Click 'Finish'.

**Expected result:** In step 2 the 'Checkout' button is disabled or shows a warning, and the user cannot leave the cart page with an empty cart.

**Actual result:** Checkout opens with an empty cart, and step 4 completes an order with no items ('Total: $0.00', 'Thank you for your order!').

**Notes:** No requirement for an empty cart is documented. The expected result is an assumed business rule (see SD-CRT-006), so it should be confirmed with the product owner.
