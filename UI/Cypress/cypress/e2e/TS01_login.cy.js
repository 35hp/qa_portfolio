import LoginPage from '../pages/LoginPage'
import Header from '../pages/Header'
import InventoryPage from '../pages/InventoryPage'
import users from '../fixtures/users.json'
import messages from '../fixtures/messages.json'
import { tags } from '../support/tags'
import { user } from '../support/user'

describe(`TS01 Login [${user}]`, () => {
  beforeEach(() => {
    LoginPage.visit()
    LoginPage.shouldBeDisplayed()
  })

  it('SD-LOG-001 Login with valid credentials', tags('P0', { smoke: true }), () => {
    LoginPage.username.type(user).should('have.value', user)
    LoginPage.password.type(users.password).should('have.attr', 'type', 'password')
    LoginPage.loginButton.click()

    InventoryPage.shouldBeDisplayed()
    Header.logo.should('have.text', 'Swag Labs')
    Header.menuButton.should('be.visible')
    Header.cartLink.should('be.visible')
    Header.shouldHaveNoBadge()
  })

  // Originally a data-driven case over all accepted users: each user type now runs it in its own run.
  it('SD-LOG-002 Login and logout work for the user type', tags('P1', { smoke: true }), () => {
    LoginPage.login(user, users.password)
    InventoryPage.shouldBeDisplayed()
    Header.logout()
    LoginPage.shouldBeDisplayed()
    LoginPage.shouldHaveEmptyFields()
  })

  it('SD-LOG-003 Locked-out user cannot log in', tags('P0', { smoke: true }), () => {
    LoginPage.login(users.lockedOut, users.password)

    LoginPage.shouldShowError(messages.lockedOut)
    LoginPage.shouldHighlightFields()
    cy.get('[data-test="inventory-list"]').should('not.exist')
  })

  it('SD-LOG-004 Login with empty username and password', tags('P1'), () => {
    LoginPage.loginButton.click()
    LoginPage.shouldShowError(messages.usernameRequired)
    LoginPage.shouldHighlightFields()

    LoginPage.errorCloseButton.click()
    LoginPage.error.should('not.exist')
    LoginPage.shouldHighlightFields(false)
    cy.location('pathname').should('eq', '/')
  })

  it('SD-LOG-005 Login with empty password', tags('P1'), () => {
    LoginPage.username.type(user).should('have.value', user)
    LoginPage.password.should('have.value', '')
    LoginPage.loginButton.click()

    LoginPage.shouldShowError(messages.passwordRequired)
  })

  it('SD-LOG-006 Login with empty username', tags('P1'), () => {
    LoginPage.password.type(users.password).should('have.attr', 'type', 'password')
    LoginPage.username.should('have.value', '')
    LoginPage.loginButton.click()

    LoginPage.shouldShowError(messages.usernameRequired)
  })

  it('SD-LOG-007 Login with unknown username and valid password', tags('P1'), () => {
    LoginPage.login('invalid_user', users.password)
    LoginPage.shouldShowError(messages.noMatch)
  })

  it('SD-LOG-008 Login with valid username and wrong password', tags('P1', { smoke: true }), () => {
    LoginPage.login(user, 'wrong_password')
    LoginPage.shouldShowError(messages.noMatch)
  })

  it('SD-LOG-009 Username and password are case-sensitive', tags('P2'), () => {
    LoginPage.login(user.toUpperCase(), users.password)
    LoginPage.shouldShowError(messages.noMatch)

    LoginPage.login(user, 'SECRET_SAUCE')
    LoginPage.shouldShowError(messages.noMatch)

    LoginPage.login(user, users.password)
    InventoryPage.shouldBeDisplayed()
  })
})
