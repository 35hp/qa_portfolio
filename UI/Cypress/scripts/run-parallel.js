/**
 * Runs the whole suite for every user type in every browser, several runs at a time.
 *
 *   npm run test:parallel
 *   SD_BROWSERS=chrome,firefox SD_PARALLEL=2 npm run test:parallel
 *   npm run test:parallel -- --expose grepTags=@smoke
 *
 * - SD_BROWSERS: comma-separated browsers (default chrome,firefox,edge)
 * - SD_USERS:    comma-separated user types (default all five)
 * - SD_PARALLEL: how many runs at the same time (default 3)
 * Extra arguments are passed to `cypress run`.
 *
 * Each run writes its output to cypress/logs/<browser>-<user>.log and its screenshots to
 * cypress/screenshots/<browser>/<user>/, so parallel runs do not mix or overwrite each other.
 * At the end it prints a results map (one row per test, one column per user type and browser)
 * and saves it as cypress/logs/results.md.
 */
const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')

const ALL_USERS = ['standard_user', 'problem_user', 'performance_glitch_user', 'error_user', 'visual_user']
const ALL_BROWSERS = ['chrome', 'firefox', 'edge']

const list = (value, fallback) => (value ? value.split(',').map((s) => s.trim()).filter(Boolean) : fallback)
const browsers = list(process.env.SD_BROWSERS, ALL_BROWSERS)
const users = list(process.env.SD_USERS, ALL_USERS)
const parallel = Number(process.env.SD_PARALLEL || 3)
const extraArgs = process.argv.slice(2)

const unknown = [
  ...browsers.filter((b) => !ALL_BROWSERS.includes(b)).map((b) => `browser "${b}"`),
  ...users.filter((u) => !ALL_USERS.includes(u)).map((u) => `user type "${u}"`),
]
if (unknown.length || !(parallel >= 1)) {
  console.error(`Unknown ${unknown.join(', ') || `SD_PARALLEL "${process.env.SD_PARALLEL}"`}.`)
  console.error(`Browsers: ${ALL_BROWSERS.join(', ')}. User types: ${ALL_USERS.join(', ')}. SD_PARALLEL: 1 or more.`)
  process.exit(1)
}

const root = path.join(__dirname, '..')
const logDir = path.join(root, 'cypress', 'logs')
fs.mkdirSync(logDir, { recursive: true })

// Slowest user first, so the longest run does not start last
const jobs = browsers.flatMap((browser) => users.map((user) => ({ browser, user })))
  .sort((a, b) => (b.user === 'performance_glitch_user') - (a.user === 'performance_glitch_user'))

const ID = 'SD-[A-Z0-9]+-\\d{3}'

/**
 * Test Case IDs of the passed and failed tests, read from a run's log:
 * "✓ SD-..." lines passed, numbered "1) SD-..." lines (or hooks named after a test) failed.
 */
const results = (logFile) => {
  const text = fs.readFileSync(logFile, 'utf8')
  const ids = (pattern) => new Set([...text.matchAll(new RegExp(pattern, 'gm'))].map((m) => m[1]))
  const failed = ids(`^\\s+\\d+\\) .*?(${ID})`)
  const passed = ids(`^\\s+✓ (${ID})`)
  return { passed, failed }
}

/** Test Case IDs in the order of the spec files, to sort the rows of the results map. */
const specOrder = () => {
  const dir = path.join(root, 'cypress', 'e2e')
  return fs.readdirSync(dir).sort().flatMap((file) => (
    [...fs.readFileSync(path.join(dir, file), 'utf8').matchAll(new RegExp(`it\\(\\s*'(${ID})`, 'g'))].map((m) => m[1])
  ))
}

const SHORT_USER = {
  standard_user: 'Std', problem_user: 'Prob', performance_glitch_user: 'Perf', error_user: 'Err', visual_user: 'Vis',
}
const SHORT_BROWSER = { chrome: 'C', firefox: 'F', edge: 'E' }

/**
 * Results map: one row per test, one column per user type and browser.
 * · passed, X failed, - not run (skipped after a failed hook, or filtered out).
 * Returns the terminal text and the same map as a Markdown table.
 */
const resultsMap = (runs) => {
  const order = specOrder()
  const seen = new Set(runs.flatMap((job) => [...job.passed, ...job.failed]))
  const rows = [...order.filter((id) => seen.has(id)), ...[...seen].filter((id) => !order.includes(id)).sort()]
  const columns = runs.map((job) => `${SHORT_USER[job.user]} ${SHORT_BROWSER[job.browser]}`)
  const mark = (job, id) => {
    if (job.failed.has(id)) return 'X'
    return job.passed.has(id) ? '·' : '-'
  }
  const failedRow = runs.map((job) => String(job.failedCount))

  const width = Math.max(...columns.map((c) => c.length))
  const text = [
    ['Test'.padEnd(10), ...columns.map((c) => c.padStart(width))].join('  '),
    ...rows.map((id) => [id.padEnd(10), ...runs.map((job) => mark(job, id).padStart(width))].join('  ')),
    ['Failed'.padEnd(10), ...failedRow.map((n) => n.padStart(width))].join('  '),
  ].join('\n')

  const md = [
    `| Test | ${columns.join(' | ')} |`,
    `|---|${columns.map(() => ':-:').join('|')}|`,
    ...rows.map((id) => `| ${id} | ${runs.map((job) => mark(job, id)).join(' | ')} |`),
    `| **Failed** | ${failedRow.join(' | ')} |`,
  ].join('\n')

  return { text, md }
}

/** Splits a list into indented lines of at most `width` characters. */
const wrap = (items, indent, width = 100) => items.reduce((lines, item) => {
  const last = lines[lines.length - 1]
  if (last && last.length + item.length + 2 <= width) lines[lines.length - 1] = `${last}, ${item}`
  else lines.push(`${indent}${item}`)
  return lines
}, [])

const seconds = (ms) => `${Math.round(ms / 1000)}s`
const label = ({ browser, user }) => `${browser.padEnd(8)} ${user.padEnd(24)}`
const children = new Set()
const startedAt = Date.now()
let next = 0
let done = 0

const runJob = (job) => new Promise((resolve) => {
  job.log = path.join('cypress', 'logs', `${job.browser}-${job.user}.log`)
  const out = fs.openSync(path.join(root, job.log), 'w')
  const start = Date.now()
  console.log(`START  ${label(job)}`)

  const child = spawn('node', [
    path.join(__dirname, 'cypress-run.js'),
    '--config', `screenshotsFolder=cypress/screenshots/${job.browser}/${job.user}`,
    ...extraArgs,
  ], {
    cwd: root,
    stdio: ['ignore', out, out],
    shell: process.platform === 'win32',
    env: { ...process.env, SD_BROWSER: job.browser, SD_USER: job.user, FORCE_COLOR: '0' },
  })
  children.add(child)

  child.on('close', (status) => {
    children.delete(child)
    fs.closeSync(out)
    job.time = Date.now() - start
    Object.assign(job, results(path.join(root, job.log)))
    // cypress run exits with the number of failed tests
    job.failedCount = status
    job.failedIds = [...job.failed].sort()
    done += 1
    const result = status === 0 ? 'PASS' : 'FAIL'
    console.log(`${result}   ${label(job)} ${status} failed  ${seconds(job.time)}  (${done}/${jobs.length})`)
    resolve()
  })
})

const worker = async () => {
  while (next < jobs.length) await runJob(jobs[next++])
}

process.on('SIGINT', () => {
  children.forEach((child) => child.kill('SIGINT'))
  process.exit(130)
})

console.log(`Running ${jobs.length} runs, ${parallel} at a time. Logs: cypress/logs/\n`)

Promise.all(Array.from({ length: Math.min(parallel, jobs.length) }, worker)).then(() => {
  console.log(`\n=== Summary by browser and user type (${seconds(Date.now() - startedAt)} in total) ===`)
  const order = (job) => browsers.indexOf(job.browser) * 10 + users.indexOf(job.user)
  jobs.sort((a, b) => order(a) - order(b)).forEach((job) => {
    console.log(`${job.failedCount === 0 ? 'PASS' : 'FAIL'}  ${label(job)} ${job.failedCount} failed test(s)   ${job.log}`)
    wrap(job.failedIds, '      ').forEach((line) => console.log(line))
  })

  // Results map: user type first, then browser
  const byUser = [...jobs].sort((a, b) => (users.indexOf(a.user) * 10 + browsers.indexOf(a.browser))
    - (users.indexOf(b.user) * 10 + browsers.indexOf(b.browser)))
  const map = resultsMap(byUser)
  const mapFile = path.join('cypress', 'logs', 'results.md')
  fs.writeFileSync(path.join(root, mapFile), `# Results map\n\n· passed, X failed, - not run\n\n${map.md}\n`)
  console.log('\n=== Results map (· passed, X failed, - not run) ===')
  console.log(map.text)
  console.log(`\nSaved as ${mapFile}`)

  process.exit(jobs.some((job) => job.failedCount !== 0) ? 1 : 0)
})
