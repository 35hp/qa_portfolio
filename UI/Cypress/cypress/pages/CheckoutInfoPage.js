import { PAGE_LOAD_TIMEOUT } from '../support/timing'

class CheckoutInfoPage {
  get firstName() { return cy.get('[data-test="firstName"]') }
  get lastName() { return cy.get('[data-test="lastName"]') }
  get postalCode() { return cy.get('[data-test="postalCode"]') }
  get continueButton() { return cy.get('[data-test="continue"]') }
  get cancelButton() { return cy.get('[data-test="cancel"]') }
  get error() { return cy.get('[data-test="error"]') }
  get errorCloseButton() { return cy.get('[data-test="error-button"]') }

  /** Clears all fields, then types only the values that are given. */
  fill({ firstName, lastName, postalCode } = {}) {
    this.firstName.clear()
    this.lastName.clear()
    this.postalCode.clear()
    if (firstName) this.firstName.type(firstName)
    if (lastName) this.lastName.type(lastName)
    if (postalCode) this.postalCode.type(postalCode)
  }

  submit(customer) {
    this.fill(customer)
    this.continueButton.click()
  }

  shouldBeDisplayed() {
    cy.location('pathname', { timeout: PAGE_LOAD_TIMEOUT }).should('eq', '/checkout-step-one.html')
    cy.get('[data-test="title"]').should('have.text', 'Checkout: Your Information')
    this.firstName.should('be.visible')
    this.lastName.should('be.visible')
    this.postalCode.should('be.visible')
  }

  shouldHaveValues({ firstName, lastName, postalCode }) {
    this.firstName.should('have.value', firstName)
    this.lastName.should('have.value', lastName)
    this.postalCode.should('have.value', postalCode)
  }

  shouldShowError(text) {
    this.error.should('be.visible').and('have.text', text)
    cy.location('pathname').should('eq', '/checkout-step-one.html')
  }
}

export default new CheckoutInfoPage()
