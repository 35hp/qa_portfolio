import LoginPage from '../pages/LoginPage'
import Header from '../pages/Header'
import InventoryPage from '../pages/InventoryPage'
import CartPage from '../pages/CartPage'
import CheckoutInfoPage from '../pages/CheckoutInfoPage'
import CheckoutOverviewPage from '../pages/CheckoutOverviewPage'
import CheckoutCompletePage from '../pages/CheckoutCompletePage'
import users from '../fixtures/users.json'
import products from '../fixtures/products.json'
import customers from '../fixtures/customers.json'
import messages from '../fixtures/messages.json'
import { tags } from '../support/tags'
import { user } from '../support/user'

const { basic } = customers
const TAX_RATE = 0.08

/** Adds products, opens the cart and submits the customer form. */
const goToOverview = (...names) => {
  InventoryPage.addToCart(...names)
  Header.openCart()
  CartPage.checkoutButton.click()
  CheckoutInfoPage.submit(basic)
  CheckoutOverviewPage.shouldBeDisplayed()
}

describe(`TS06 Checkout - Order [${user}]`, () => {
  it('SD-ORD-001 Overview shows correct items, payment, shipping and totals', tags('P0', { smoke: true }), () => {
    cy.login(user)
    goToOverview('Sauce Labs Backpack', 'Sauce Labs Bike Light')

    CheckoutOverviewPage.names().should('deep.equal', ['Sauce Labs Backpack', 'Sauce Labs Bike Light'])
    CheckoutOverviewPage.prices().should('deep.equal', [29.99, 9.99])
    CheckoutOverviewPage.items.find('[data-test="item-quantity"]').each(($q) => expect($q.text()).to.eq('1'))

    CheckoutOverviewPage.paymentInfo.should('have.text', 'SauceCard #31337')
    CheckoutOverviewPage.shippingInfo.should('have.text', 'Free Pony Express Delivery!')

    // Tax is 8% of the item total, rounded to cents
    CheckoutOverviewPage.prices().then((prices) => {
      const itemTotal = prices.reduce((sum, p) => sum + p, 0)
      const tax = Math.round(itemTotal * TAX_RATE * 100) / 100
      expect(itemTotal.toFixed(2)).to.eq('39.98')
      expect(tax.toFixed(2)).to.eq('3.20')
    })
    CheckoutOverviewPage.shouldShowTotals('39.98', '3.20', '43.18')
    CheckoutOverviewPage.cancelButton.should('be.visible')
    CheckoutOverviewPage.finishButton.should('be.visible')
  })

  it('SD-ORD-002 Complete a purchase of one item end to end', tags('P0', { smoke: true }), () => {
    LoginPage.visit()
    LoginPage.shouldBeDisplayed()
    LoginPage.username.type(user).should('have.value', user)
    LoginPage.password.type(users.password).should('have.attr', 'type', 'password')
    LoginPage.loginButton.click()
    InventoryPage.shouldBeDisplayed()

    InventoryPage.addToCart('Sauce Labs Backpack')
    Header.openCart()
    CartPage.shouldContain('Sauce Labs Backpack', 29.99)

    CartPage.checkoutButton.click()
    CheckoutInfoPage.fill(basic)
    CheckoutInfoPage.shouldHaveValues(basic)
    CheckoutInfoPage.continueButton.click()
    CheckoutOverviewPage.shouldShowTotals('29.99', '2.40', '32.39')

    CheckoutOverviewPage.finishButton.click()
    CheckoutCompletePage.shouldBeDisplayed()
    CheckoutCompletePage.header.should('have.text', messages.orderHeader)
    CheckoutCompletePage.text.should('have.text', messages.orderText)

    CheckoutCompletePage.backHomeButton.click()
    InventoryPage.shouldBeDisplayed()
    Header.shouldHaveNoBadge()
    products.forEach(({ name }) => InventoryPage.shouldShowButton(name, 'Add to cart'))
  })

  it('SD-ORD-003 Complete a purchase of all six products', tags('P2'), () => {
    const all = products.map((p) => p.name)
    cy.login(user)

    InventoryPage.addToCart(...all)
    Header.shouldHaveBadge(6)
    all.forEach((name) => InventoryPage.shouldShowButton(name, 'Remove'))

    Header.openCart()
    CartPage.shouldContainExactly(all)

    CartPage.checkoutButton.click()
    CheckoutInfoPage.submit(basic)
    CheckoutOverviewPage.names().should('have.members', all)
    CheckoutOverviewPage.shouldShowTotals('129.94', '10.40', '140.34')

    CheckoutOverviewPage.finishButton.click()
    CheckoutCompletePage.shouldBeDisplayed()

    CheckoutCompletePage.backHomeButton.click()
    InventoryPage.shouldBeDisplayed()
    Header.shouldHaveNoBadge()
  })

  it('SD-ORD-004 Cancel on the overview page keeps the cart', tags('P2'), () => {
    cy.login(user)
    goToOverview('Sauce Labs Backpack')

    CheckoutOverviewPage.cancelButton.click()
    InventoryPage.shouldBeDisplayed()
    Header.shouldHaveBadge(1)

    Header.openCart()
    CartPage.shouldContainExactly(['Sauce Labs Backpack'])
  })
})
