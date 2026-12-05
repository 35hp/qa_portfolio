import LoginPage from '../pages/LoginPage'
import Header from '../pages/Header'
import InventoryPage from '../pages/InventoryPage'
import users from '../fixtures/users.json'
import { tags } from '../support/tags'
import { user } from '../support/user'

const { TAB } = Cypress.Keyboard.Keys

const shouldNotScrollHorizontally = () => {
  cy.document().then((doc) => {
    expect(doc.documentElement.scrollWidth, 'page width').to.be.at.most(doc.documentElement.clientWidth)
  })
}

describe(`TS09 UI & Usability [${user}]`, () => {
  it('SD-UI-001 Login can be completed with the keyboard only', tags('P3'), () => {
    LoginPage.visit()
    LoginPage.shouldBeDisplayed()

    LoginPage.username.click().type(user)
    cy.press(TAB)
    cy.focused().should('have.attr', 'data-test', 'password')

    cy.focused().type(users.password)
    cy.press(TAB)
    cy.focused().should('have.attr', 'data-test', 'login-button')

    cy.pressEnter()
    InventoryPage.shouldBeDisplayed()
  })

  it('SD-UI-002 Layout works at mobile width', tags('P3'), () => {
    cy.viewport(375, 667)
    LoginPage.visit()
    LoginPage.shouldBeDisplayed()
    shouldNotScrollHorizontally()

    LoginPage.login(user, users.password)
    InventoryPage.shouldBeDisplayed()
    shouldNotScrollHorizontally()

    Header.openMenu()
    Header.closeMenu()
    InventoryPage.addToCart('Sauce Labs Backpack')
    Header.shouldHaveBadge(1)
  })
})
