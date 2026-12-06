import { PAGE_LOAD_TIMEOUT } from '../support/timing'

const textsOf = ($els) => Cypress._.map($els, (el) => el.innerText.trim())

class CartPage {
  get items() { return cy.get('[data-test="inventory-item"]') }
  get itemNames() { return cy.get('[data-test="inventory-item-name"]') }
  get continueShoppingButton() { return cy.get('[data-test="continue-shopping"]') }
  get checkoutButton() { return cy.get('[data-test="checkout"]') }

  visit() {
    cy.visit('/cart.html', { failOnStatusCode: false })
  }

  item(name) {
    return cy.contains('[data-test="inventory-item-name"]', name).parents('[data-test="inventory-item"]')
  }

  remove(name) {
    this.item(name).find('button').contains('Remove').click()
  }

  names() { return this.itemNames.then(textsOf) }

  shouldBeDisplayed() {
    cy.location('pathname', { timeout: PAGE_LOAD_TIMEOUT }).should('eq', '/cart.html')
    cy.get('[data-test="title"]').should('have.text', 'Your Cart')
  }

  /** Checks a cart line: name, quantity and (optionally) price. */
  shouldContain(name, price) {
    this.item(name).within(() => {
      cy.get('[data-test="item-quantity"]').should('have.text', '1')
      if (price !== undefined) cy.get('[data-test="inventory-item-price"]').should('have.text', `$${price}`)
    })
  }

  shouldContainExactly(names) {
    this.items.should('have.length', names.length)
    this.names().should('have.members', names)
    names.forEach((name) => this.shouldContain(name))
  }

  shouldBeEmpty() {
    this.items.should('not.exist')
  }
}

export default new CartPage()
