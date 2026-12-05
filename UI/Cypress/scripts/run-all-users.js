/**
 * Runs the whole suite once per user type, one user per run, and prints a summary.
 * Extra arguments are passed to `cypress run`, e.g.:
 *   npm run test:all-users -- --expose grepTags=@smoke
 * The browser comes from SD_BROWSER (default chrome), e.g. SD_BROWSER=firefox npm run test:all-users
 */
const { spawnSync } = require('child_process')

const USER_TYPES = ['standard_user', 'problem_user', 'performance_glitch_user', 'error_user', 'visual_user']
const extraArgs = process.argv.slice(2)

const results = USER_TYPES.map((user) => {
  console.log(`\n=== Running all suites as ${user} ===\n`)
  const { status } = spawnSync('node', [require('path').join(__dirname, 'cypress-run.js'), ...extraArgs], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: { ...process.env, SD_USER: user },
  })
  // cypress run exits with the number of failed tests
  return { user, failed: status }
})

console.log('\n=== Summary by user type ===')
results.forEach(({ user, failed }) => {
  console.log(`${failed === 0 ? 'PASS' : 'FAIL'}  ${user.padEnd(24)} ${failed} failed test(s)`)
})
process.exit(results.some((r) => r.failed !== 0) ? 1 : 0)
