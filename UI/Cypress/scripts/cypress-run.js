/**
 * Runs `cypress run` in a real browser: SD_BROWSER=chrome|firefox|edge (default chrome).
 * Extra arguments are passed through, e.g. `node scripts/cypress-run.js --spec cypress/e2e/TS01*`.
 */
const { spawnSync } = require('child_process')

const SUPPORTED_BROWSERS = ['chrome', 'firefox', 'edge']
const browser = process.env.SD_BROWSER || 'chrome'

if (!SUPPORTED_BROWSERS.includes(browser)) {
  console.error(`SD_BROWSER="${browser}" is not supported. Use one of: ${SUPPORTED_BROWSERS.join(', ')}`)
  process.exit(1)
}

const { status } = spawnSync('npx', ['cypress', 'run', '--browser', browser, ...process.argv.slice(2)], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
})
process.exit(status ?? 1)
