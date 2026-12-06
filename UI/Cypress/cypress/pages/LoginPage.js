import { PAGE_LOAD_TIMEOUT } from '../support/timing'

class LoginPage {
  get username() { return cy.get('[data-test="username"]') }
  get password() { return cy.get('[data-test="password"]') }
  get loginButton() { return cy.get('[data-test="login-button"]') }
  get error() { return cy.get('[data-test="error"]') }
  get errorCloseButton() { return cy.get('[data-test="error-button"]') }

  visit() {
    cy.visit('/')
  }

  /** Types only the values that are given, so empty fields can be tested. */
  fill(username, password) {
    this.username.clear()
    this.password.clear()
    if (username) this.username.type(username)
    if (password) this.password.type(password, { log: false })
  }

  login(username, password) {
    this.fill(username, password)
    this.loginButton.click()
  }

  /** Expected message: "You can only access '/<page>' when you are logged in." */
  accessError(page) {
    return `Epic sadface: You can only access '/${page}' when you are logged in.`
  }

  shouldBeDisplayed() {
    cy.location('pathname', { timeout: PAGE_LOAD_TIMEOUT }).should('eq', '/')
    this.username.should('be.visible')
    this.password.should('be.visible').and('have.attr', 'type', 'password')
    this.loginButton.should('be.visible')
  }

  shouldHaveEmptyFields() {
    this.username.should('have.value', '')
    this.password.should('have.value', '')
  }

  shouldShowError(text) {
    this.error.should('be.visible').and('have.text', text)
    cy.location('pathname').should('eq', '/')
  }

  shouldHighlightFields(highlighted = true) {
    const chain = highlighted ? 'have.class' : 'not.have.class'
    this.username.should(chain, 'error')
    this.password.should(chain, 'error')
  }
}

export default new LoginPage()
