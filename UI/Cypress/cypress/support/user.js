import users from '../fixtures/users.json'

/** User types that can log in; every suite runs as one of them. */
export const USER_TYPES = [users.standard, users.problem, users.performanceGlitch, users.error, users.visual]

/**
 * The user type of this run: `--expose user=<name>`, the SD_USER environment variable,
 * or standard_user by default (see cypress.config.js).
 */
export const user = Cypress.expose('user') || users.standard

if (!USER_TYPES.includes(user)) {
  throw new Error(`Unknown user type "${user}". Use one of: ${USER_TYPES.join(', ')}`)
}

/** Registers tests only in runs of the given user type (user-specific checks). */
export const onlyFor = (userType, register) => {
  if (user === userType) register()
}
