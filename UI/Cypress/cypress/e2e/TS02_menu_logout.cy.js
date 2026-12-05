import LoginPage from '../pages/LoginPage'
import Header from '../pages/Header'
import InventoryPage from '../pages/InventoryPage'
import CartPage from '../pages/CartPage'
import users from '../fixtures/users.json'
import { tags } from '../support/tags'
import { user } from '../support/user'

describe(`TS02 Menu & Logout [${user}]`, () => {
  beforeEach(() => {
    cy.login(user)
    InventoryPage.shouldBeDisplayed()
  })

  it('SD-MNU-001 Burger menu shows all options and can be closed', tags('P2'), () => {
    Header.openMenu()
    Header.allItemsLink.should('be.visible').and('have.text', 'All Items')
    Header.aboutLink.should('be.visible').and('have.text', 'About')
    Header.logoutLink.should('be.visible').and('have.text', 'Logout')
    Header.resetLink.should('be.visible').and('have.text', 'Reset App State')

    Header.closeMenu()
    InventoryPage.shouldBeDisplayed()

    Header.openCart()
    CartPage.shouldBeDisplayed()

    Header.openMenu()
    Header.allItemsLink.click()
    InventoryPage.shouldBeDisplayed()
  })

  it('SD-MNU-002 Logout ends the session', tags('P0', { smoke: true }), () => {
    Header.logout()
    LoginPage.shouldBeDisplayed()
    LoginPage.shouldHaveEmptyFields()

    cy.go('back')
    cy.reload()
    LoginPage.shouldShowError(LoginPage.accessError('inventory.html'))
    cy.get('[data-test="inventory-list"]').should('not.exist')

    LoginPage.login(user, users.password)
    InventoryPage.shouldBeDisplayed()
  })

  // External site is not loaded: the link target is checked instead.
  it('SD-MNU-003 About link opens the Sauce Labs website', tags('P3'), () => {
    Header.openMenu()
    Header.aboutLink.should('have.attr', 'href', 'https://saucelabs.com/')
    InventoryPage.shouldBeDisplayed()
  })

  // Known defect BUG-001 (BugReports/Bug_Reports.md): buttons keep showing 'Remove' after the reset.
  it('SD-MNU-004 Reset App State empties the cart [BUG-001]', tags('P2'), () => {
    const products = ['Sauce Labs Backpack', 'Sauce Labs Bike Light', 'Sauce Labs Onesie']

    InventoryPage.addToCart(...products)
    Header.shouldHaveBadge(3)
    products.forEach((name) => InventoryPage.shouldShowButton(name, 'Remove'))

    Header.resetAppState()
    Header.shouldHaveNoBadge()
    products.forEach((name) => InventoryPage.shouldShowButton(name, 'Add to cart'))

    Header.openCart()
    CartPage.shouldBeEmpty()
  })
})
