// @ts-check
const { test, expect } = require('@playwright/test')
const { EDITIONS, marked, publishedText } = require('./editions')

/*
 * Each edition must carry nothing its scenario filters out.
 *
 * The withheld content is read from the DITA source (editions.js), not listed
 * here: a vessel name added to a new gram is covered the day it is written.
 * Every text file in the published folder is searched, not only the pages: a
 * search index, sitemap or stylesheet is as readable as a page. The template
 * once shipped a vessel name inside a CSS comment, which only a scan of every
 * file would have caught.
 *
 * File-system checks: no browser, no server.
 */

for (const [edition, { excludes }] of Object.entries(EDITIONS)) {
  const withheld = marked(excludes)
  const other = Object.keys(EDITIONS).find((e) => e !== edition)

  test.describe(`${edition} withholds audience="${excludes}"`, () => {
    test('the source marks something to withhold', () => {
      // Without this, an edition with nothing to withhold passes everything
      // below, and so does a parser that stopped finding the markup.
      expect(
        withheld.texts.length + withheld.topics.length,
        `nothing in publications/pub-10/dita is marked audience="${excludes}"`,
      ).toBeGreaterThan(0)
    })

    test('the other edition does carry it', () => {
      // Proves the search below can find these strings in a real publish:
      // a name that is in neither edition says nothing about redaction.
      const files = publishedText(other)
      for (const text of withheld.texts) {
        expect(
          files.some(([, body]) => body.includes(text)),
          `"${text}" is not in ${other} either — is the source out of step ` +
            'with the publish?',
        ).toBe(true)
      }
      for (const topic of withheld.topics) {
        expect(
          files.some(([path]) => path === topic),
          `${topic} is not in ${other} either`,
        ).toBe(true)
      }
    })

    test('no published file contains withheld text', () => {
      const leaks = []
      for (const [path, body] of publishedText(edition)) {
        for (const text of withheld.texts) {
          if (body.includes(text)) leaks.push(`"${text}" in ${path}`)
        }
      }
      expect(leaks, `${edition} leaks withheld content`).toEqual([])
    })

    test('withheld topics are neither published nor linked', () => {
      const files = publishedText(edition)
      const problems = []
      for (const topic of withheld.topics) {
        if (files.some(([path]) => path === topic)) {
          problems.push(`${topic} is published`)
        }
        const name = topic.split('/').pop() ?? topic
        // As written in an href, and as a reader would see it.
        for (const form of [encodeURIComponent(name), name]) {
          for (const [path, body] of files) {
            if (body.includes(form)) problems.push(`${path} mentions ${form}`)
          }
        }
      }
      expect(problems, `${edition} exposes a withheld topic`).toEqual([])
    })
  })
}
