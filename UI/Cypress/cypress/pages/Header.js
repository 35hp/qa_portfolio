/** Header, burger menu and cart icon shared by every page after login. */
class Header {
  get logo() { return cy.get('.app_logo') }
  get title() { return cy.get('[data-test="title"]') }
  get menuButton() { return cy.get('#react-burger-menu-btn') }
  get menuCloseButton() { return cy.get('#react-burger-cross-btn') }
  get allItemsLink() { return cy.get('[data-test="inventory-sidebar-link"]') }
  get aboutLink() { return cy.get('[data-test="about-sidebar-link"]') }
  get logoutLink() { return cy.get('[data-test="logout-sidebar-link"]') }
  get resetLink() { return cy.get('[data-test="reset-sidebar-link"]') }
  get cartLink() { return cy.get('[data-test="shopping-cart-link"]') }
  get cartBadge() { return cy.get('[data-test="shopping-cart-badge"]') }

  openMenu() {
    this.menuButton.click()
    this.logoutLink.should('be.visible')
  }

  closeMenu() {
    this.menuCloseButton.click()
    this.logoutLink.should('not.be.visible')
  }

  logout() {
    this.openMenu()
    this.logoutLink.click()
  }

  resetAppState() {
    this.openMenu()
    this.resetLink.click()
  }

  openCart() {
    this.cartLink.click()
  }

  shouldHaveBadge(count) {
    this.cartBadge.should('be.visible').and('have.text', String(count))
  }

  shouldHaveNoBadge() {
    this.cartBadge.should('not.exist')
  }
}

export default new Header()
