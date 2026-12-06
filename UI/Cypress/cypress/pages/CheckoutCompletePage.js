import { PAGE_LOAD_TIMEOUT } from '../support/timing'

class CheckoutCompletePage {
  get header() { return cy.get('[data-test="complete-header"]') }
  get text() { return cy.get('[data-test="complete-text"]') }
  get backHomeButton() { return cy.get('[data-test="back-to-products"]') }

  shouldBeDisplayed() {
    cy.location('pathname', { timeout: PAGE_LOAD_TIMEOUT }).should('eq', '/checkout-complete.html')
    cy.get('[data-test="title"]').should('have.text', 'Checkout: Complete!')
    this.header.should('have.text', 'Thank you for your order!')
  }
}

export default new CheckoutCompletePage()
