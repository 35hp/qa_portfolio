import LoginPage from '../pages/LoginPage'
import Header from '../pages/Header'
import InventoryPage from '../pages/InventoryPage'
import users from '../fixtures/users.json'
import { tags } from '../support/tags'
import { user } from '../support/user'

const { TAB, ENTER } = Cypress.Keyboard.Keys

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

    // A focus indicator is any visible style change between the unfocused and focused button
    const look = (el) => {
      const s = getComputedStyle(el)
      return [s.outlineStyle, s.outlineColor, s.boxShadow, s.borderColor, s.backgroundColor, s.color].join('|')
    }
    let unfocusedLook
    LoginPage.loginButton.then(($btn) => { unfocusedLook = look($btn[0]) })

    cy.focused().type(users.password)
    cy.press(TAB)
    cy.focused().should('have.attr', 'data-test', 'login-button')
    cy.focused().then(($btn) => {
      expect(look($btn[0]), 'visible focus indicator (style changes on focus)').not.to.eq(unfocusedLook)
    })

    cy.press(ENTER)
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
