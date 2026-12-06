import LoginPage from '../pages/LoginPage'
import users from '../fixtures/users.json'
import { PAGE_LOAD_TIMEOUT } from './timing'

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
      cy.location('pathname', { timeout: PAGE_LOAD_TIMEOUT }).should('eq', '/inventory.html')
    },
    {
      validate: () => cy.getCookie('session-username').should('exist'),
      cacheAcrossSpecs: true,
    },
  )
  cy.visit('/inventory.html', { failOnStatusCode: false })
})

/**
 * Presses Enter on the focused element as a real keyboard does.
 * In Chromium browsers (Chrome, Edge) cy.press(Enter) does not activate a focused
 * button, so a native key event is sent through the Chrome DevTools Protocol instead.
 * Other browsers (Firefox) use cy.press, which works there.
 */
Cypress.Commands.add('pressEnter', () => {
  if (Cypress.browser.family !== 'chromium') {
    cy.press(Cypress.Keyboard.Keys.ENTER)
    return
  }
  const key = (type) => Cypress.automation('remote:debugger:protocol', {
    command: 'Input.dispatchKeyEvent',
    params: {
      type,
      key: 'Enter',
      code: 'Enter',
      windowsVirtualKeyCode: 13,
      nativeVirtualKeyCode: 13,
      ...(type === 'keyDown' ? { text: '\r' } : {}),
    },
  })
  cy.then(() => key('keyDown')).then(() => key('keyUp'))
})
