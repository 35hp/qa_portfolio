import Header from '../pages/Header'
import InventoryPage from '../pages/InventoryPage'
import ProductPage from '../pages/ProductPage'
import CartPage from '../pages/CartPage'
import products from '../fixtures/products.json'
import { tags } from '../support/tags'
import { user } from '../support/user'

const namesAZ = products.map((p) => p.name)
const pricesAsc = products.map((p) => p.price).sort((a, b) => a - b)

describe(`TS03 Product Catalog [${user}]`, () => {
  beforeEach(() => {
    cy.login(user)
    InventoryPage.shouldBeDisplayed()
  })

  it('SD-INV-001 Inventory page layout and product data', tags('P1', { smoke: true }), () => {
    Header.logo.should('have.text', 'Swag Labs')
    Header.menuButton.should('be.visible')
    Header.cartLink.should('be.visible')
    Header.shouldHaveNoBadge()

    InventoryPage.items.should('have.length', 6).each(($item) => {
      cy.wrap($item).within(() => {
        cy.get('img').should('be.visible')
        cy.get('[data-test="inventory-item-name"]').should('be.visible').and('not.be.empty')
        cy.get('[data-test="inventory-item-desc"]').should('be.visible').and('not.be.empty')
        cy.get('[data-test="inventory-item-price"]').should('be.visible').and('not.be.empty')
        cy.get('button').should('have.text', 'Add to cart')
      })
    })

    products.forEach(({ name, price }) => {
      InventoryPage.item(name).find('[data-test="inventory-item-price"]').should('have.text', `$${price}`)
    })

    InventoryPage.socialX.scrollIntoView().should('be.visible')
    InventoryPage.socialFacebook.should('be.visible')
    InventoryPage.socialLinkedIn.should('be.visible')
    InventoryPage.footerCopy.should('be.visible').and('contain', 'Sauce Labs')
  })

  it('SD-INV-002 Sorting options order the products correctly', tags('P1', { smoke: true }), () => {
    InventoryPage.activeSort.should('have.text', 'Name (A to Z)')
    InventoryPage.names().should('deep.equal', namesAZ)

    InventoryPage.sortBy('Name (Z to A)')
    InventoryPage.names().should('deep.equal', [...namesAZ].reverse())

    InventoryPage.sortBy('Price (low to high)')
    InventoryPage.prices().should('deep.equal', pricesAsc)

    InventoryPage.sortBy('Price (high to low)')
    InventoryPage.prices().should('deep.equal', [...pricesAsc].reverse())

    InventoryPage.sortBy('Name (A to Z)')
    InventoryPage.names().should('deep.equal', namesAZ)

    InventoryPage.items.should('have.length', 6)
    products.forEach(({ name, price }) => {
      InventoryPage.item(name).find('[data-test="inventory-item-price"]').should('have.text', `$${price}`)
    })
  })

  it('SD-INV-003 Product details page opens from name and image', tags('P2', { smoke: true }), () => {
    InventoryPage.item('Sauce Labs Backpack')
      .find('[data-test="inventory-item-desc"]')
      .invoke('text')
      .as('backpackDescription')

    InventoryPage.openProduct('Sauce Labs Backpack')
    ProductPage.shouldShowProduct('Sauce Labs Backpack', 29.99)
    ProductPage.addButton.should('be.visible')
    ProductPage.backButton.should('be.visible')
    cy.get('@backpackDescription').then((description) => {
      ProductPage.description.should('have.text', description)
    })

    ProductPage.backButton.click()
    InventoryPage.shouldBeDisplayed()

    InventoryPage.openProductByImage('Sauce Labs Bike Light')
    ProductPage.shouldShowProduct('Sauce Labs Bike Light', 9.99)
  })

  it('SD-INV-004 Add and remove an item from the product details page', tags('P2'), () => {
    InventoryPage.openProduct('Sauce Labs Onesie')
    ProductPage.addButton.click()
    ProductPage.removeButton.should('be.visible')
    Header.shouldHaveBadge(1)

    Header.openCart()
    CartPage.shouldContain('Sauce Labs Onesie', 7.99)

    CartPage.continueShoppingButton.click()
    InventoryPage.openProduct('Sauce Labs Onesie')
    ProductPage.removeButton.should('be.visible')

    ProductPage.removeButton.click()
    ProductPage.addButton.should('be.visible')
    Header.shouldHaveNoBadge()
  })

  // External sites are not loaded: link targets and new-tab behaviour are checked instead.
  it('SD-INV-005 Footer social links open in a new tab', tags('P3'), () => {
    InventoryPage.socialX.should('have.attr', 'href', 'https://x.com/saucelabs').and('have.attr', 'target', '_blank')
    InventoryPage.socialFacebook
      .should('have.attr', 'href', 'https://www.facebook.com/saucelabs')
      .and('have.attr', 'target', '_blank')
    InventoryPage.socialLinkedIn
      .should('have.attr', 'href', 'https://www.linkedin.com/company/sauce-labs/')
      .and('have.attr', 'target', '_blank')
    InventoryPage.shouldBeDisplayed()
  })
})
