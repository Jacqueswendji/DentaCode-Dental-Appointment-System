
const { defineConfig } = require('cypress');

module.exports = defineConfig({
  video: true,
  screenshotOnRunFailure: true,

  e2e: {
    baseUrl: 'http://localhost:5000',
    supportFile: false
  }
});
