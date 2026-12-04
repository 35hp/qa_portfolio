import { register as registerCypressGrep } from '@cypress/grep'
import users from '../fixtures/users.json'
import { user } from './user'
import './commands'

registerCypressGrep()

// performance_glitch_user is slow on purpose: give every command more time
if (user === users.performanceGlitch) {
  Cypress.config('defaultCommandTimeout', 10000)
}
