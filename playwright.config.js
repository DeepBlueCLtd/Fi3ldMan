// @ts-check
const { defineConfig, devices } = require('@playwright/test')
const { existsSync } = require('node:fs')
const { resolve } = require('node:path')

/*
 * These tests check *styling*, not markup.
 *
 * The 25.1 -> 28.1 breakage did not change the generated HTML in any way a
 * source diff would flag. Oxygen renamed its own CSS/JS bundles, the template
 * went on asking for the old names, and the pages 404'd on their base styling.
 * Every page still had the right elements and the right classes; none of them
 * were styled. So the suite loads the published output in a real browser and
 * asserts computed styles and asset status codes.
 *
 * Which output is tested:
 *   PUBLISH_DIR=<path>   explicit, wins over everything
 *   otherwise            site/pub-5/current, where Oxygen publishes
 *
 * current/ is committed, so a fresh clone tests the last committed publish,
 * and a working tree tests whatever Oxygen last wrote there.
 */

const CANDIDATES = [
  process.env.PUBLISH_DIR,
  // Where the `Fieldman Webhelp 2026` scenario writes.
  'site/pub-5/current',
].filter(Boolean)

const publishDir = CANDIDATES.map((c) => resolve(__dirname, c)).find((c) =>
  existsSync(resolve(c, 'index.html')),
)

if (!publishDir) {
  throw new Error(
    'No published output found. Looked for index.html in:\n  ' +
      CANDIDATES.join('\n  ') +
      '\nPublish from Oxygen first, or set PUBLISH_DIR.',
  )
}

const PORT = Number(process.env.PUBLISH_PORT || 5099)
// The grams project serves the whole site/ tree (tests/grams/editions.js
// reads the same SITE_DIR from the file system).
const { SITE_DIR: siteDir } = require('./tests/grams/editions')
const SITE_PORT = Number(process.env.SITE_PORT || 5100)

/*
 * Served over HTTP rather than opened as file:// on purpose. We need real
 * status codes to catch a 404, and file:// gives every response a status of 0
 * — which is exactly how the 28.1 breakage stayed invisible for so long.
 *
 * `serve -s` must never be added here: it rewrites not-found requests to
 * index.html, turning every 404 into a 200 and disarming the headline test.
 *
 * `tests/publish/serve.json` turns `cleanUrls` off, and it has to stay off.
 * It is on by default, and it 301s `/a/b.html` to `/a/b` — so every page in
 * the suite would be visited at a URL the deployment never produces. GitHub
 * Pages serves the `.html` path as authored. That is not cosmetic:
 * current-handler.js marks the current page by comparing each link's `href`
 * against `document.URL`, and under the rewritten URL nothing ever matches, so
 * the related-links panel quietly loses its greyed-out self link and any test
 * of it reports on the dev server rather than on the publish.
 */
module.exports = defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['github'], ['list']] : [['list']],

  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    // Wide enough that max-width overrides are observable: several of the
    // Fi3ldMan rules only bite once the viewport passes Oxygen's own caps.
    viewport: { width: 1600, height: 1000 },
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      // The styling suite: one publish, pub-5 unless PUBLISH_DIR says
      // otherwise, served at the root.
      name: 'pub-5',
      testDir: './tests/publish',
      // Playwright's pinned Chromium, not system Edge/Chrome. Computed styles
      // are the assertion here, so the browser version is part of the fixture:
      // a Windows Update to Edge must not be able to move a value under us.
      use: { ...devices['Desktop Chrome'], channel: undefined },
    },
    {
      // Pub-10 and pub-9: their gram pages in a browser, and pub-9's
      // redaction. Serves the whole site/ tree, so pages are at the paths
      // GitHub Pages uses (/pub-10/current/...). See tests/grams/README.md.
      name: 'grams',
      testDir: './tests/grams',
      use: {
        ...devices['Desktop Chrome'],
        channel: undefined,
        baseURL: `http://127.0.0.1:${SITE_PORT}`,
      },
    },
  ],

  webServer: [{
    command:
      `npx serve "${publishDir}" -l ${PORT} --no-clipboard ` +
      `--no-port-switching -c "${resolve(__dirname, 'tests/publish/serve.json')}"`,
    url: `http://127.0.0.1:${PORT}/index.html`,
    // Never reuse. A `serve` left running from `npm start`, or from a previous
    // run against a different PUBLISH_DIR, would be silently reused and the
    // whole suite would report on the wrong output — the exact class of
    // confidently-wrong answer these tests exist to prevent.
    reuseExistingServer: false,
    stdout: 'ignore',
    timeout: 60_000,
  }, {
    // site/ as a whole, for the grams project. Same rules as above: no -s,
    // cleanUrls off, never reused.
    command:
      `npx serve "${siteDir}" -l ${SITE_PORT} --no-clipboard ` +
      `--no-port-switching -c "${resolve(__dirname, 'tests/publish/serve.json')}"`,
    url: `http://127.0.0.1:${SITE_PORT}/index.html`,
    reuseExistingServer: false,
    stdout: 'ignore',
    timeout: 60_000,
  }],
})

module.exports.publishDir = publishDir
