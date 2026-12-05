import LoginPage from '../pages/LoginPage'
import Header from '../pages/Header'
import InventoryPage from '../pages/InventoryPage'
import ProductPage from '../pages/ProductPage'
import users from '../fixtures/users.json'
import products from '../fixtures/products.json'
import baseline from '../fixtures/visual-baseline.json'
import { tags } from '../support/tags'
import { user, onlyFor } from '../support/user'

/*
 * Checks that only make sense for one user type; each is registered only in that user's run.
 * The other TS08 cases (sorting, add/remove, checkout for problem_user, error_user and
 * performance_glitch_user) are covered by running TS01-TS10 as that user.
 * These accounts have intentional defects: failures here are expected and should be logged as defects.
 */

const TOLERANCE_PX = 5
const rect = (el) => Cypress._.pick(el.getBoundingClientRect(), ['x', 'y', 'width', 'height'])
/** "…/assets/sauce-backpack-1200x1500-CjRW-Djj.jpg" -> "sauce-backpack-1200x1500" */
const imageName = (src) => src.split('/').pop().replace(/(-1200x1500).*$/, '$1')

const expectSamePosition = (actual, expected, label) => {
  Object.keys(expected).forEach((key) => {
    expect(actual[key], `${label} ${key}`).to.be.closeTo(expected[key], TOLERANCE_PX)
  })
}

describe(`TS08 Special Users [${user}]`, () => {
  onlyFor(users.problem, () => {
    it('SD-USR-001 problem_user: every product shows its own image', tags('P2'), () => {
      cy.login(user)
      InventoryPage.images.then(($imgs) => {
        const sources = Cypress._.map($imgs, 'src')
        expect(new Set(sources).size, 'distinct product images').to.eq(6)
      })

      InventoryPage.openProduct('Sauce Labs Backpack')
      ProductPage.image.should('have.attr', 'src').and('include', 'backpack')
    })
  })

  onlyFor(users.performanceGlitch, () => {
    // Assumed threshold from the test case: 2 seconds (standard_user is usually under 1 second)
    const MAX_LOGIN_MS = 2000

    it('SD-USR-005 performance_glitch_user: login completes in an acceptable time', tags('P2'), () => {
      LoginPage.visit()
      LoginPage.shouldBeDisplayed()
      LoginPage.fill(user, users.password)

      let start
      cy.then(() => { start = performance.now() })
      LoginPage.loginButton.click()
      InventoryPage.items.should('have.length', 6).then(() => {
        const elapsed = Math.round(performance.now() - start)
        cy.log(`Login took ${elapsed} ms`)
        expect(elapsed, 'login time (ms)').to.be.lessThan(MAX_LOGIN_MS)
      })
    })
  })

  onlyFor(users.visual, () => {
    // The standard_user reference is stored in fixtures/visual-baseline.json, so this test uses one user type.
    it('SD-USR-010 visual_user: pages look the same as for standard_user', tags('P2'), () => {
      cy.login(user)
      InventoryPage.shouldBeDisplayed()

      InventoryPage.images.then(($imgs) => {
        expect(Cypress._.map($imgs, (img) => imageName(img.src)), 'product images').to.deep.equal(baseline.images)
      })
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
})
