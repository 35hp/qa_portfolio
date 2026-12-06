import LoginPage from '../pages/LoginPage'
import Header from '../pages/Header'
import InventoryPage from '../pages/InventoryPage'
import ProductPage from '../pages/ProductPage'
import CartPage from '../pages/CartPage'
import CheckoutInfoPage from '../pages/CheckoutInfoPage'
import CheckoutOverviewPage from '../pages/CheckoutOverviewPage'
import CheckoutCompletePage from '../pages/CheckoutCompletePage'
import users from '../fixtures/users.json'
import products from '../fixtures/products.json'
import baseline from '../fixtures/visual-baseline.json'
import { tags } from '../support/tags'
import { PAGE_LOAD_TIMEOUT, PAGE_LOAD_BUDGET_MS } from '../support/timing'
import { user } from '../support/user'

/*
 * Checks written for one special user, run for every user type: standard_user passes them
 * and each special user fails only on its own defect (problem_user: SD-USR-001,
 * performance_glitch_user: SD-USR-005 and SD-USR-006, visual_user: SD-USR-010).
 * The other TS08 cases (sorting, add/remove, checkout for problem_user and error_user)
 * are covered by running TS01-TS10 as that user.
 * Failures for special users are expected and should be logged as defects.
 */

// Assumed threshold from the test case: 2 seconds (standard_user is usually under 1 second)
const MAX_LOGIN_MS = 2000

const TOLERANCE_PX = 5
const rect = (el) => Cypress._.pick(el.getBoundingClientRect(), ['x', 'y', 'width', 'height'])

const expectSamePosition = (actual, expected, label) => {
  Object.keys(expected).forEach((key) => {
    expect(actual[key], `${label} ${key}`).to.be.closeTo(expected[key], TOLERANCE_PX)
  })
}

describe(`TS08 Special Users [${user}]`, () => {
  it('SD-USR-001 Every product shows its own image', tags('P2'), () => {
    cy.login(user)
    InventoryPage.images.then(($imgs) => {
      const sources = Cypress._.map($imgs, 'src')
      expect(new Set(sources).size, 'distinct product images').to.eq(6)
    })

    InventoryPage.openProduct('Sauce Labs Backpack')
    ProductPage.image.should('have.attr', 'src').and('include', 'backpack')
  })

  it('SD-USR-005 Login completes in an acceptable time', tags('P2'), () => {
    LoginPage.visit()
    LoginPage.shouldBeDisplayed()
    LoginPage.fill(user, users.password)

    let start
    cy.then(() => { start = performance.now() })
    LoginPage.loginButton.click()
    InventoryPage.items.should('have.length', 6, { timeout: PAGE_LOAD_TIMEOUT }).then(() => {
      const elapsed = Math.round(performance.now() - start)
      cy.log(`Login took ${elapsed} ms`)
      expect(elapsed, 'login time (ms)').to.be.lessThan(MAX_LOGIN_MS)
    })
  })

  it('SD-USR-006 Every page loads within 4 seconds', tags('P2'), () => {
    // Pages are opened directly instead of through a purchase, so only load time can fail
    // this test (checkout defects of other users are caught by TS05, TS06 and TS10).
    // Soft check: every load is timed and recorded first; one assertion at the end lists all slow pages.
    const loads = []
    const timeLoad = (page, open, shouldBeDisplayed) => {
      let start
      cy.then(() => { start = performance.now() })
      open()
      shouldBeDisplayed()
      cy.then(() => { loads.push({ page, ms: Math.round(performance.now() - start) }) })
    }

    timeLoad('Login', () => LoginPage.visit(), () => LoginPage.shouldBeDisplayed())
    LoginPage.fill(user, users.password)
    timeLoad('Inventory', () => LoginPage.loginButton.click(), () => InventoryPage.shouldBeDisplayed())

    const pages = [
      ['Product details', '/inventory-item.html?id=4', ProductPage],
      ['Cart', '/cart.html', CartPage],
      ['Checkout: Your Information', '/checkout-step-one.html', CheckoutInfoPage],
      ['Checkout: Overview', '/checkout-step-two.html', CheckoutOverviewPage],
      ['Checkout: Complete', '/checkout-complete.html', CheckoutCompletePage],
    ]
    pages.forEach(([page, path, pageObject]) => {
      timeLoad(page, () => cy.visit(path, { failOnStatusCode: false }), () => pageObject.shouldBeDisplayed())
    })

    cy.then(() => {
      loads.forEach(({ page, ms }) => cy.log(`${page}: ${ms} ms`))
      const slow = loads.filter(({ ms }) => ms > PAGE_LOAD_BUDGET_MS).map(({ page, ms }) => `${page} (${ms} ms)`)
      expect(slow, `pages slower than ${PAGE_LOAD_BUDGET_MS} ms`).to.be.empty
    })
  })

  // Images are checked by SD-USR-001; this test compares names, prices and layout.
  it('SD-USR-010 Inventory page looks the same as for standard_user', tags('P2'), () => {
    cy.login(user)
    InventoryPage.shouldBeDisplayed()

    InventoryPage.names().should('deep.equal', products.map((p) => p.name))
    InventoryPage.prices().should('deep.equal', products.map((p) => p.price))

    // Chrome and Edge share the 'chromium' layout; Firefox has its own
    const layout = baseline.layouts[Cypress.browser.family]
    Header.cartLink.then(($el) => expectSamePosition(rect($el[0]), layout.cartIcon, 'cart icon'))
    InventoryPage.sortSelect.then(($el) => expectSamePosition(rect($el[0]), layout.sortDropdown, 'sort dropdown'))
    InventoryPage.items.find('button').each(($btn, i) => {
      expectSamePosition(rect($btn[0]), layout.addButtons[i], `button ${i + 1}`)
    })

    InventoryPage.addToCart('Sauce Labs Backpack')
    InventoryPage.shouldShowButton('Sauce Labs Backpack', 'Remove')
    Header.cartBadge.then(($badge) => {
      const badge = $badge[0].getBoundingClientRect()
      Header.cartLink.then(($cart) => {
        const cart = $cart[0].getBoundingClientRect()
        const overlaps = badge.left < cart.right && badge.right > cart.left
          && badge.top < cart.bottom && badge.bottom > cart.top
        expect(overlaps, 'badge is placed on the cart icon').to.be.true
      })
    })
  })
})
