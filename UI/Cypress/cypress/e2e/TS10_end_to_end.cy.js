import LoginPage from '../pages/LoginPage'
import Header from '../pages/Header'
import InventoryPage from '../pages/InventoryPage'
import ProductPage from '../pages/ProductPage'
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

const all = products.map((p) => p.name)

describe(`TS10 End-to-End [${user}]`, () => {
  it('SD-E2E-001 Full purchase journey from login to logout', tags('P0'), () => {
    // Steps 1-3: login page, wrong password, keyboard login
    LoginPage.visit()
    LoginPage.shouldBeDisplayed()
    LoginPage.login(user, 'wrong_password')
    LoginPage.shouldShowError(messages.noMatch)
    LoginPage.password.clear().type(`${users.password}{enter}`)
    InventoryPage.shouldBeDisplayed()

    // Steps 4-5: product list and price sorting
    InventoryPage.items.should('have.length', 6)
    InventoryPage.sortBy('Price (low to high)')
    InventoryPage.prices().then((prices) => {
      expect(prices[0]).to.eq(7.99)
      expect(prices[5]).to.eq(49.99)
    })

    // Steps 6-9: product details and adding items
    InventoryPage.openProduct('Sauce Labs Backpack')
    ProductPage.shouldShowProduct('Sauce Labs Backpack', 29.99)
    ProductPage.addButton.click()
    ProductPage.removeButton.should('be.visible')
    Header.shouldHaveBadge(1)
    ProductPage.backButton.click()
    InventoryPage.shouldShowButton('Sauce Labs Backpack', 'Remove')
    InventoryPage.addToCart('Sauce Labs Bike Light', 'Sauce Labs Onesie')
    Header.shouldHaveBadge(3)

    // Steps 10-12: cart, remove one item, refresh
    Header.openCart()
    CartPage.shouldContain('Sauce Labs Backpack', 29.99)
    CartPage.shouldContain('Sauce Labs Bike Light', 9.99)
    CartPage.shouldContain('Sauce Labs Onesie', 7.99)
    CartPage.remove('Sauce Labs Onesie')
    Header.shouldHaveBadge(2)
    cy.reload()
    CartPage.shouldContainExactly(['Sauce Labs Backpack', 'Sauce Labs Bike Light'])
    Header.shouldHaveBadge(2)

    // Steps 13-15: checkout form validation and valid data
    CartPage.checkoutButton.click()
    CheckoutInfoPage.shouldBeDisplayed()
    CheckoutInfoPage.continueButton.click()
    CheckoutInfoPage.shouldShowError(messages.firstNameRequired)
    CheckoutInfoPage.submit(customers.basic)
    CheckoutOverviewPage.shouldBeDisplayed()

    // Steps 16-19: overview, finish, back home
    CheckoutOverviewPage.names().should('deep.equal', ['Sauce Labs Backpack', 'Sauce Labs Bike Light'])
    CheckoutOverviewPage.paymentInfo.should('have.text', 'SauceCard #31337')
    CheckoutOverviewPage.shippingInfo.should('have.text', 'Free Pony Express Delivery!')
    CheckoutOverviewPage.shouldShowTotals('39.98', '3.20', '43.18')
    CheckoutOverviewPage.finishButton.click()
    CheckoutCompletePage.shouldBeDisplayed()
    CheckoutCompletePage.backHomeButton.click()
    InventoryPage.shouldBeDisplayed()
    Header.shouldHaveNoBadge()
    all.forEach((name) => InventoryPage.shouldShowButton(name, 'Add to cart'))

    // Steps 20-22: menu, logout, protected page
    Header.openMenu()
    Header.allItemsLink.should('be.visible')
    Header.aboutLink.should('be.visible')
    Header.resetLink.should('be.visible')
    Header.logoutLink.click()
    LoginPage.shouldBeDisplayed()
    LoginPage.shouldHaveEmptyFields()
    InventoryPage.visit()
    LoginPage.shouldShowError(LoginPage.accessError('inventory.html'))
  })

  it(
    'SD-E2E-002 Alternate paths: blocked logins, cancel and reset flows, 6-item purchase',
    tags('P1'),
    () => {
      const { special } = customers

      // Steps 1-4: blocked logins and protected page
      LoginPage.visit()
      LoginPage.shouldBeDisplayed()
      LoginPage.loginButton.click()
      LoginPage.shouldShowError(messages.usernameRequired)
      LoginPage.login(users.lockedOut, users.password)
      LoginPage.shouldShowError(messages.lockedOut)
      CartPage.visit()
      LoginPage.shouldShowError(LoginPage.accessError('cart.html'))

      // Step 5: timed login. The 2 s limit is asserted in SD-USR-005;
      // the case says to record the time and continue, so it is only logged here.
      LoginPage.fill(user, users.password)
      let start
      cy.then(() => { start = performance.now() })
      LoginPage.loginButton.click()
      InventoryPage.shouldBeDisplayed()
      cy.then(() => cy.log(`${user} login took ${Math.round(performance.now() - start)} ms`))

      // Steps 6-8: sort, add two items, reset app state
      InventoryPage.sortBy('Name (Z to A)')
      InventoryPage.names().then((names) => {
        expect(names[0]).to.eq('Test.allTheThings() T-Shirt (Red)')
        expect(names[5]).to.eq('Sauce Labs Backpack')
      })
      InventoryPage.addToCart('Sauce Labs Fleece Jacket', 'Sauce Labs Bolt T-Shirt')
      Header.shouldHaveBadge(2)
      Header.resetAppState()
      Header.shouldHaveNoBadge()
      // BUG-001: buttons keep showing 'Remove' until a reload (reported by SD-MNU-004).
      // Reload so the rest of the journey can run.
      cy.reload()
      InventoryPage.shouldShowButton('Sauce Labs Fleece Jacket', 'Add to cart')
      InventoryPage.shouldShowButton('Sauce Labs Bolt T-Shirt', 'Add to cart')

      // Steps 9-11: add all six, cart, checkout and cancel
      InventoryPage.addToCart(...all)
      Header.shouldHaveBadge(6)
      Header.openCart()
      CartPage.shouldContainExactly(all)
      CartPage.checkoutButton.click()
      CheckoutInfoPage.cancelButton.click()
      CartPage.shouldContainExactly(all)

      // Steps 12-14: special-character customer, totals, cancel on overview
      CartPage.checkoutButton.click()
      CheckoutInfoPage.submit(special)
      CheckoutOverviewPage.shouldBeDisplayed()
      CheckoutOverviewPage.names().should('have.members', all)
      CheckoutOverviewPage.shouldShowTotals('129.94', '10.40', '140.34')
      CheckoutOverviewPage.cancelButton.click()
      InventoryPage.shouldBeDisplayed()
      Header.shouldHaveBadge(6)

      // Steps 15-18: checkout again and finish
      Header.openCart()
      CartPage.checkoutButton.click()
      CheckoutInfoPage.shouldBeDisplayed()
      CheckoutInfoPage.submit(special)
      CheckoutOverviewPage.total.should('have.text', 'Total: $140.34')
      CheckoutOverviewPage.finishButton.click()
      CheckoutCompletePage.shouldBeDisplayed()
      CheckoutCompletePage.backHomeButton.click()
      InventoryPage.shouldBeDisplayed()
      Header.shouldHaveNoBadge()

      // Step 19: mobile width
      cy.viewport(375, 667)
      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth)
      })
      Header.menuButton.should('be.visible')
      Header.cartLink.should('be.visible')

      // Steps 20-21: About link (external site not loaded, link target checked)
      Header.openMenu()
      Header.aboutLink.should('have.attr', 'href', 'https://saucelabs.com/')

      // Steps 22-23: logout, back and refresh
      Header.logoutLink.click()
      LoginPage.shouldBeDisplayed()
      LoginPage.shouldHaveEmptyFields()
      cy.go('back')
      cy.reload()
      LoginPage.shouldShowError(LoginPage.accessError('inventory.html'))
    },
  )
})
