import Header from '../pages/Header'
import InventoryPage from '../pages/InventoryPage'
import CartPage from '../pages/CartPage'
import CheckoutInfoPage from '../pages/CheckoutInfoPage'
import CheckoutOverviewPage from '../pages/CheckoutOverviewPage'
import customers from '../fixtures/customers.json'
import messages from '../fixtures/messages.json'
import { tags } from '../support/tags'
import { user } from '../support/user'

const { basic, special } = customers

describe(`TS05 Checkout - Information [${user}]`, () => {
  beforeEach(() => {
    cy.login(user)
    InventoryPage.addToCart('Sauce Labs Backpack')
    Header.openCart()
    CartPage.shouldBeDisplayed()
  })

  it('SD-CHK-001 Checkout information page layout and Cancel', tags('P2', { smoke: true }), () => {
    CartPage.checkoutButton.click()
    CheckoutInfoPage.shouldBeDisplayed()
    CheckoutInfoPage.cancelButton.should('be.visible')
    CheckoutInfoPage.continueButton.should('be.visible')

    CheckoutInfoPage.cancelButton.click()
    CartPage.shouldBeDisplayed()
    CartPage.shouldContainExactly(['Sauce Labs Backpack'])
  })

  describe('on Checkout: Your Information', () => {
    beforeEach(() => {
      CartPage.checkoutButton.click()
      CheckoutInfoPage.shouldBeDisplayed()
    })

    it('SD-CHK-002 Continue with valid customer information', tags('P0', { smoke: true }), () => {
      CheckoutInfoPage.fill(basic)
      CheckoutInfoPage.shouldHaveValues(basic)

      CheckoutInfoPage.continueButton.click()
      CheckoutOverviewPage.shouldBeDisplayed()
      CheckoutInfoPage.error.should('not.exist')
    })

    it('SD-CHK-003 First Name is required', tags('P1', { smoke: true }), () => {
      CheckoutInfoPage.submit({ ...basic, firstName: '' })
      CheckoutInfoPage.shouldShowError(messages.firstNameRequired)

      CheckoutInfoPage.errorCloseButton.click()
      CheckoutInfoPage.error.should('not.exist')

      CheckoutInfoPage.submit({})
      CheckoutInfoPage.shouldShowError(messages.firstNameRequired)
    })

    it('SD-CHK-004 Last Name is required', tags('P1'), () => {
      CheckoutInfoPage.submit({ ...basic, lastName: '' })
      CheckoutInfoPage.shouldShowError(messages.lastNameRequired)

      CheckoutInfoPage.lastName.type(basic.lastName)
      CheckoutInfoPage.continueButton.click()
      CheckoutOverviewPage.shouldBeDisplayed()
    })

    it('SD-CHK-005 Zip/Postal Code is required', tags('P1'), () => {
      CheckoutInfoPage.submit({ ...basic, postalCode: '' })
      CheckoutInfoPage.shouldShowError(messages.postalCodeRequired)

      CheckoutInfoPage.postalCode.type(basic.postalCode)
      CheckoutInfoPage.continueButton.click()
      CheckoutOverviewPage.shouldBeDisplayed()
    })

    it('SD-CHK-006 Names and postal codes with special characters are accepted', tags('P2'), () => {
      CheckoutInfoPage.fill(special)
      CheckoutInfoPage.shouldHaveValues(special)

      CheckoutInfoPage.continueButton.click()
      CheckoutOverviewPage.shouldBeDisplayed()
      CheckoutInfoPage.error.should('not.exist')
    })
  })
})
