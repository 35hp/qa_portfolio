const { defineConfig } = require('cypress')

const SUPPORTED_BROWSERS = ['chrome', 'firefox', 'edge']

module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://www.saucedemo.com',
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
    // User type for the whole run; override with --expose user=<name> or SD_USER=<name>
    expose: {
      user: process.env.SD_USER || 'standard_user',
    },
    setupNodeEvents(on, config) {
      const { plugin: cypressGrepPlugin } = require('@cypress/grep/plugin')
      cypressGrepPlugin(config)

      // Tests run only in real browsers: Chrome, Firefox and Edge (never Electron)
      config.browsers = config.browsers.filter((b) => SUPPORTED_BROWSERS.includes(b.name))
      on('before:browser:launch', (browser, launchOptions) => {
        if (!SUPPORTED_BROWSERS.includes(browser.name)) {
          throw new Error(`Browser "${browser.name}" is not supported. Use --browser chrome, firefox or edge.`)
        }
        return launchOptions
      })
      return config
    },
  },
})
