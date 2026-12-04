class ProductPage {
  get image() { return cy.get('.inventory_details_img') }
  get name() { return cy.get('[data-test="inventory-item-name"]') }
  get description() { return cy.get('[data-test="inventory-item-desc"]') }
  get price() { return cy.get('[data-test="inventory-item-price"]') }
  get addButton() { return cy.get('[data-test="add-to-cart"]') }
  get removeButton() { return cy.get('[data-test="remove"]') }
  get backButton() { return cy.get('[data-test="back-to-products"]') }

  shouldShowProduct(name, price) {
    cy.location('pathname').should('eq', '/inventory-item.html')
    this.image.should('be.visible')
    this.name.should('have.text', name)
    this.description.should('be.visible').and('not.be.empty')
    this.price.should('have.text', `$${price}`)
  }
}

export default new ProductPage()
