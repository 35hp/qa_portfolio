import LoginPage from '../pages/LoginPage'
import users from '../fixtures/users.json'

/**
 * Logs in through the UI once per user and caches the session cookie,
 * so tests whose precondition is "Logged in as <user>" start fast.
 * Opens the Inventory page afterwards.
 */
Cypress.Commands.add('login', (username = users.standard) => {
  cy.session(
    username,
    () => {
      LoginPage.visit()
      LoginPage.login(username, users.password)
      cy.location('pathname', { timeout: 15000 }).should('eq', '/inventory.html')
    },
    {
      validate: () => cy.getCookie('session-username').should('exist'),
      cacheAcrossSpecs: true,
    },
  )
  cy.visit('/inventory.html', { failOnStatusCode: false })
})
