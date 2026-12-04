import LoginPage from '../pages/LoginPage'
import Header from '../pages/Header'
import InventoryPage from '../pages/InventoryPage'
import CartPage from '../pages/CartPage'
import users from '../fixtures/users.json'
import { tags } from '../support/tags'
import { user } from '../support/user'

describe(`TS07 Access Control [${user}]`, () => {
  it('SD-ACC-001 Protected pages cannot be opened without logging in', tags('P0', { smoke: true }), () => {
    ;['inventory.html', 'cart.html', 'checkout-step-one.html'].forEach((page) => {
      cy.visit(`/${page}`, { failOnStatusCode: false })
      LoginPage.shouldShowError(LoginPage.accessError(page))
    })

    LoginPage.visit()
    LoginPage.login(user, users.password)
    InventoryPage.shouldBeDisplayed()
    InventoryPage.visit()
    InventoryPage.shouldBeDisplayed()
  })

  it('SD-ACC-002 Session survives a page refresh', tags('P2', { smoke: true }), () => {
    cy.login(user)

    cy.reload()
    InventoryPage.shouldBeDisplayed()

    Header.openCart()
    cy.reload()
    CartPage.shouldBeDisplayed()

    // A new tab shares the session cookie: opening the URL directly simulates it
    InventoryPage.visit()
    InventoryPage.shouldBeDisplayed()
  })
})
