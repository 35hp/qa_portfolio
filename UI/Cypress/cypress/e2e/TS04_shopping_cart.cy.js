import Header from '../pages/Header'
import InventoryPage from '../pages/InventoryPage'
import CartPage from '../pages/CartPage'
import products from '../fixtures/products.json'
import { tags } from '../support/tags'
import { user } from '../support/user'

describe(`TS04 Shopping Cart [${user}]`, () => {
  beforeEach(() => {
    cy.login(user)
    InventoryPage.shouldBeDisplayed()
  })

  it('SD-CRT-001 Add a single item to the cart', tags('P0', { smoke: true }), () => {
    InventoryPage.addToCart('Sauce Labs Backpack')
    InventoryPage.shouldShowButton('Sauce Labs Backpack', 'Remove')
    Header.shouldHaveBadge(1)

    Header.openCart()
    CartPage.shouldBeDisplayed()
    CartPage.items.should('have.length', 1)
    CartPage.shouldContain('Sauce Labs Backpack', 29.99)
    CartPage.continueShoppingButton.should('be.visible')
    CartPage.checkoutButton.should('be.visible')
  })

  it('SD-CRT-002 Add several items and remove one from the Inventory page', tags('P1', { smoke: true }), () => {
    const added = ['Sauce Labs Backpack', 'Sauce Labs Bike Light', 'Sauce Labs Bolt T-Shirt']

    InventoryPage.addToCart(...added)
    Header.shouldHaveBadge(3)
    added.forEach((name) => InventoryPage.shouldShowButton(name, 'Remove'))

    InventoryPage.removeFromCart('Sauce Labs Bike Light')
    Header.shouldHaveBadge(2)
    InventoryPage.shouldShowButton('Sauce Labs Bike Light', 'Add to cart')

    Header.openCart()
    CartPage.shouldContainExactly(['Sauce Labs Backpack', 'Sauce Labs Bolt T-Shirt'])
  })

  it('SD-CRT-003 Remove items from the cart page', tags('P1', { smoke: true }), () => {
    InventoryPage.addToCart('Sauce Labs Backpack', 'Sauce Labs Onesie')

    Header.openCart()
    CartPage.shouldContainExactly(['Sauce Labs Backpack', 'Sauce Labs Onesie'])

    CartPage.remove('Sauce Labs Backpack')
    CartPage.shouldContainExactly(['Sauce Labs Onesie'])
    Header.shouldHaveBadge(1)

    CartPage.remove('Sauce Labs Onesie')
    CartPage.shouldBeEmpty()
    Header.shouldHaveNoBadge()

    CartPage.continueShoppingButton.click()
    InventoryPage.shouldBeDisplayed()
    products.forEach(({ name }) => InventoryPage.shouldShowButton(name, 'Add to cart'))
  })

  it('SD-CRT-004 Cart details match the Inventory page', tags('P2', { smoke: true }), () => {
    const chosen = ['Sauce Labs Fleece Jacket', 'Test.allTheThings() T-Shirt (Red)']
    const noted = {}

    chosen.forEach((name) => {
      InventoryPage.item(name).within(() => {
        cy.get('[data-test="inventory-item-desc"]').invoke('text').then((t) => { noted[name] = { desc: t } })
        cy.get('[data-test="inventory-item-price"]').invoke('text').then((t) => { noted[name].price = t })
      })
    })
    InventoryPage.addToCart(...chosen)
    Header.shouldHaveBadge(2)

    Header.openCart()
    CartPage.shouldContainExactly(chosen)
    cy.then(() => {
      chosen.forEach((name) => {
        CartPage.item(name).within(() => {
          cy.get('[data-test="inventory-item-name"]').should('have.text', name)
          cy.get('[data-test="inventory-item-desc"]').should('have.text', noted[name].desc)
          cy.get('[data-test="inventory-item-price"]').should('have.text', noted[name].price)
        })
      })
    })
    CartPage.item(chosen[0]).find('[data-test="inventory-item-price"]').should('have.text', '$49.99')
    CartPage.item(chosen[1]).find('[data-test="inventory-item-price"]').should('have.text', '$15.99')
  })

  it('SD-CRT-005 Cart contents persist across refresh and navigation', tags('P2', { smoke: true }), () => {
    const added = ['Sauce Labs Backpack', 'Sauce Labs Onesie']

    InventoryPage.addToCart(...added)
    cy.reload()
    Header.shouldHaveBadge(2)
    added.forEach((name) => InventoryPage.shouldShowButton(name, 'Remove'))

    Header.openCart()
    cy.reload()
    CartPage.shouldContainExactly(added)

    CartPage.continueShoppingButton.click()
    added.forEach((name) => InventoryPage.shouldShowButton(name, 'Remove'))

    cy.go('back')
    CartPage.shouldContainExactly(added)
    Header.shouldHaveBadge(2)
    cy.go('forward')
    Header.shouldHaveBadge(2)
    added.forEach((name) => InventoryPage.shouldShowButton(name, 'Remove'))
  })

  // Known defect BUG-002 (BugReports/Bug_Reports.md): an empty cart can be checked out.
  // The expected result is an assumed business rule from the test case.
  it('SD-CRT-006 Checkout is not possible with an empty cart [BUG-002]', tags('P3'), () => {
    Header.openCart()
    CartPage.shouldBeEmpty()

    CartPage.checkoutButton.click()
    cy.location('pathname').should('not.eq', '/checkout-step-one.html')
  })
})
