import { PAGE_LOAD_TIMEOUT } from '../support/timing'

const textsOf = ($els) => Cypress._.map($els, (el) => el.innerText.trim())
const toPrice = (text) => Number(text.replace('$', ''))

class InventoryPage {
  get items() { return cy.get('[data-test="inventory-item"]') }
  get itemNames() { return cy.get('[data-test="inventory-item-name"]') }
  get itemPrices() { return cy.get('[data-test="inventory-item-price"]') }
  get images() { return cy.get('img.inventory_item_img') }
  get sortSelect() { return cy.get('[data-test="product-sort-container"]') }
  get activeSort() { return cy.get('[data-test="active-option"]') }
  get footerCopy() { return cy.get('[data-test="footer-copy"]') }
  get socialX() { return cy.get('[data-test="social-x"]') }
  get socialFacebook() { return cy.get('[data-test="social-facebook"]') }
  get socialLinkedIn() { return cy.get('[data-test="social-linkedin"]') }

  visit() {
    cy.visit('/inventory.html', { failOnStatusCode: false })
  }

  /** Product card found by its exact name. */
  item(name) {
    return cy.contains('[data-test="inventory-item-name"]', new RegExp(`^${Cypress._.escapeRegExp(name)}$`))
      .parents('[data-test="inventory-item"]')
  }

  button(name) { return this.item(name).find('button') }

  addToCart(...names) {
    names.forEach((name) => this.button(name).should('have.text', 'Add to cart').click())
  }

  removeFromCart(...names) {
    names.forEach((name) => this.button(name).should('have.text', 'Remove').click())
  }

  openProduct(name) {
    this.item(name).find('[data-test="inventory-item-name"]').click()
  }

  openProductByImage(name) {
    this.item(name).find('img').click()
  }

  sortBy(optionText) {
    this.sortSelect.select(optionText)
  }

  /** Yields product names in page order. */
  names() { return this.itemNames.then(textsOf) }

  /** Yields product prices (numbers) in page order. */
  prices() { return this.itemPrices.then(($els) => textsOf($els).map(toPrice)) }

  shouldBeDisplayed() {
    cy.location('pathname', { timeout: PAGE_LOAD_TIMEOUT }).should('eq', '/inventory.html')
    cy.get('[data-test="title"]').should('have.text', 'Products')
    this.items.should('have.length', 6)
  }

  shouldShowButton(name, text) {
    this.button(name).should('have.text', text)
  }
}

export default new InventoryPage()
