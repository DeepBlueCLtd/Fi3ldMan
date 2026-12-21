// @ts-check
const { test, expect } = require('@playwright/test')
const { recordResponses } = require('../publish/helpers')
const { EDITIONS, gramPages, urlFor } = require('./editions')

/*
 * Every gram page in both editions, in a browser, as GitHub Pages serves it.
 *
 * The page list comes from the publish itself (any page carrying a
 * gram-config table), so a new gram is covered without touching this file.
 * The width checks hold the layout fixes from PR #217 in place:
 *   - a gram page is not capped at 1600px, the GramFrame spans the content,
 *   - "On this page" and Related information share the right-hand strip
 *     without covering the frame or each other,
 *   - the image opens expanded (gram-expand.js) and fills the frame.
 */

const WIDE = { width: 1920, height: 1000 }
// The right-hand strip, from f13ldman.css.
const STRIP = 200

/** A rectangle, rounded, or null when the element is absent or hidden. */
async function box(page, selector) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel)
    if (!el) return null
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) return null
    return {
      left: Math.round(r.left),
      right: Math.round(r.right),
      top: Math.round(r.top),
      bottom: Math.round(r.bottom),
      width: Math.round(r.width),
    }
  }, selector)
}

for (const edition of Object.keys(EDITIONS)) {
  const pages = gramPages(edition)

  test.describe(`${edition} grams`, () => {
    test('the edition has gram pages', () => {
      // Every test below loops over this list; an empty one passes them all.
      expect(pages.length, `no page in ${edition} carries a gram-config table`)
        .toBeGreaterThan(0)
    })

    for (const path of pages) {
      test(`${path}: loads, opens expanded and fills the width`, async ({
        page,
      }) => {
        await page.setViewportSize(WIDE)
        const errors = []
        page.on('pageerror', (e) => errors.push(e))
        const assets = recordResponses(page)

        const response = await page.goto(urlFor(edition, path), {
          waitUntil: 'load',
        })
        expect(response?.status(), `${path} is not served`).toBe(200)

        // GramFrame replaces each config table with a frame.
        const frames = page.locator('.gram-frame-container')
        await expect(frames.first(), 'GramFrame did not render').toBeVisible()
        await expect(page.locator('table.gram-config')).toHaveCount(0)

        // gram-expand.js waits for every image, then expands.
        await expect
          .poll(
            () => page.evaluate(() => window.GramFrame?.getExpandState()),
            { message: 'the gram did not open expanded — see gram-expand.js' },
          )
          .toBe(true)

        const frame = await box(page, '.gram-frame-container')
        const plot = await box(page, '.gram-frame-container svg image')
        const related = await box(page, '.relinfo')
        const toc = await box(page, '#wh_topic_toc_content')
        expect(frame && plot, 'frame or plot not measurable').toBeTruthy()
        if (!frame || !plot) return

        // Uncapped: everything but the strip and Oxygen's gutters.
        expect(
          frame.width,
          'the GramFrame is narrower than the window allows — is the 1600px ' +
            'cap back, or is the strip padding applied twice?',
        ).toBeGreaterThan(WIDE.width - STRIP - 120)
        expect(
          plot.width,
          'the image does not fill the frame — did it open collapsed?',
        ).toBeGreaterThan(frame.width * 0.85)

        for (const [name, panel] of [
          ['Related information', related],
          ['On this page', toc],
        ]) {
          if (!panel) continue
          expect(panel.left, `${name} covers the GramFrame`).toBeGreaterThanOrEqual(
            frame.right,
          )
          expect(panel.right, `${name} is not in the right-hand strip`).toBe(
            WIDE.width,
          )
        }
        if (related && toc) {
          expect(
            toc.bottom,
            '"On this page" runs into Related information',
          ).toBeLessThanOrEqual(related.top)
        }

        expect(assets.problems(), 'a referenced asset failed').toEqual([])

        // Oxygen's own topic.js throws on some of these pages (known, and not
        // ours). Anything thrown from the template's scripts is ours.
        const ours = errors.filter((e) =>
          (e.stack ?? '').includes('/template/resources/'),
        )
        expect(
          ours.map((e) => e.message),
          'a template script threw',
        ).toEqual([])
      })
    }
  })
}
