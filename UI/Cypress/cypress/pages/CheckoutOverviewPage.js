import { PAGE_LOAD_TIMEOUT } from '../support/timing'

const textsOf = ($els) => Cypress._.map($els, (el) => el.innerText.trim())
const toPrice = (text) => Number(text.replace(/[^0-9.]/g, ''))

class CheckoutOverviewPage {
  get items() { return cy.get('[data-test="inventory-item"]') }
  get itemNames() { return cy.get('[data-test="inventory-item-name"]') }
  get itemPrices() { return cy.get('[data-test="inventory-item-price"]') }
  get paymentInfo() { return cy.get('[data-test="payment-info-value"]') }
  get shippingInfo() { return cy.get('[data-test="shipping-info-value"]') }
  get subtotal() { return cy.get('[data-test="subtotal-label"]') }
  get tax() { return cy.get('[data-test="tax-label"]') }
  get total() { return cy.get('[data-test="total-label"]') }
  get cancelButton() { return cy.get('[data-test="cancel"]') }
  get finishButton() { return cy.get('[data-test="finish"]') }

  names() { return this.itemNames.then(textsOf) }
  prices() { return this.itemPrices.then(($els) => textsOf($els).map(toPrice)) }

  shouldBeDisplayed() {
    cy.location('pathname', { timeout: PAGE_LOAD_TIMEOUT }).should('eq', '/checkout-step-two.html')
    cy.get('[data-test="title"]').should('have.text', 'Checkout: Overview')
  }

  shouldShowTotals(itemTotal, tax, total) {
    this.subtotal.should('have.text', `Item total: $${itemTotal}`)
    this.tax.should('have.text', `Tax: $${tax}`)
    this.total.should('have.text', `Total: $${total}`)
  }
}

export default new CheckoutOverviewPage()
