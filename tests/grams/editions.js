// @ts-check
const { readdirSync, readFileSync, statSync, existsSync } = require('node:fs')
const { join, relative, resolve, extname } = require('node:path')

/*
 * Pub-10 and pub-9 are one DITA source published twice. The pub-9 scenario
 * excludes audience="-trainee", the pub-10 scenario excludes
 * audience="trainee" (see the comment in index.ditamap). These helpers read
 * that source, so the redaction tests follow the content as it changes
 * instead of carrying a copy of the vessel names that would go stale.
 */

const REPO = resolve(__dirname, '../..')
const SOURCE = join(REPO, 'publications/pub-10/dita')
// The served site/ tree. Overridable for a publish held somewhere else.
const SITE_DIR = resolve(REPO, process.env.SITE_DIR || 'site')

const EDITIONS = {
  'pub-10': {
    dir: 'pub-10/current',
    // What this edition's scenario filters out.
    excludes: 'trainee',
  },
  'pub-9': {
    dir: 'pub-9/current',
    excludes: '-trainee',
  },
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })
}

/** Text of an element's content: tags dropped, entities left as written. */
function textOf(markup) {
  return markup.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
}

/*
 * The parts of a gram title that carry the separator with the name (issue
 * #200): "<ph audience="-trainee"> : Pride of Le Havre</ph>". The separator is
 * not a secret, and ":" alone would match everything.
 */
function stripSeparator(text) {
  return text.replace(/^[\s:\-–—]+/, '').trim()
}

/**
 * Everything the source marks for one audience value: the text of each
 * element carrying it (a vessel name, an edition name), and the topic each
 * <link> carrying it points at (the worked analysis).
 *
 * @param {string} audience  'trainee' or '-trainee'
 */
function marked(audience) {
  const texts = new Set()
  const topics = new Set()
  const files = walk(SOURCE).filter((f) => /\.(dita|ditamap)$/.test(f))
  const attr = `audience="${audience}"`

  for (const file of files) {
    const xml = readFileSync(file, 'utf8')
    // Anchored on the attribute, so an outer element (the <topic>) cannot
    // swallow the match. ph and link do not nest inside themselves.
    const element = new RegExp(
      `<(\\w+)\\b([^>]*${attr}[^>]*)>([\\s\\S]*?)</\\1>`,
      'g',
    )
    for (const [, name, attrs, content] of xml.matchAll(element)) {
      if (name === 'link') {
        const href = /href="([^"]+)"/.exec(attrs)?.[1]
        if (href) {
          // ./gram1%20analysis.dita -> Grams/gram1 analysis.html
          const target = resolve(join(file, '..'), decodeURIComponent(href))
          topics.add(
            relative(SOURCE, target).replace(/\.dita$/, '.html'),
          )
        }
        continue
      }
      const text = stripSeparator(textOf(content))
      if (text.length >= 4) texts.add(text)
    }
  }
  return { texts: [...texts], topics: [...topics] }
}

// Served as text: anything a reader could open and read.
const TEXT_TYPES = new Set([
  '.html', '.js', '.css', '.json', '.xml', '.txt', '.properties', '.svg',
])

/** Every text file in an edition's published folder, as [path, contents]. */
function publishedText(edition) {
  const root = join(SITE_DIR, EDITIONS[edition].dir)
  if (!existsSync(join(root, 'index.html'))) {
    throw new Error(`No ${edition} publish at ${root}`)
  }
  return walk(root)
    .filter((f) => TEXT_TYPES.has(extname(f).toLowerCase()))
    .map((f) => [relative(root, f), readFileSync(f, 'utf8')])
}

/**
 * The published pages that hold a gram: the author writes a
 * table.gram-config, and Oxygen carries the class through to the HTML.
 */
function gramPages(edition) {
  const root = join(SITE_DIR, EDITIONS[edition].dir)
  return walk(root)
    .filter((f) => f.endsWith('.html'))
    .filter((f) => readFileSync(f, 'utf8').includes('gram-config'))
    .map((f) => relative(root, f))
    .sort()
}

/** URL path of a published page, as GitHub Pages serves it. */
function urlFor(edition, page) {
  return '/' + EDITIONS[edition].dir + '/' + page.split('/').map(encodeURIComponent).join('/')
}

module.exports = { EDITIONS, SITE_DIR, marked, publishedText, gramPages, urlFor }
