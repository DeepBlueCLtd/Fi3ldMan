#!/usr/bin/env node
/*
 * Renders docs/*.md to HTML for the GitHub Pages site.
 *
 *   node .github/scripts/build-docs.mjs [output-dir]     default: dist/docs
 *
 * The Markdown is the source, and reads correctly on GitHub as it stands. This
 * adds the page shell and navigation, and rewrites links: `x.md` to `x.html`,
 * and a path elsewhere in the repository to that file on GitHub, because only
 * site/ and docs/ are published.
 *
 * It also writes the search index that docs-search.js reads, and copies the
 * images that pages use from docs/images/.
 *
 * It fails on a link to a file or heading that does not exist, on an image that
 * is missing or has no alt text, and on a page missing from NAVIGATION. Documentation goes wrong quietly; a renamed script
 * should not leave a dead link behind.
 *
 * DOCS_PREVIEW, when set, is shown in a banner on every page.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Marked } from 'marked'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const DOCS = join(REPO, 'docs')
const SEARCH = join(dirname(fileURLToPath(import.meta.url)), 'docs-search.js')
const OUT = resolve(process.argv[2] || join(REPO, 'dist/docs'))
const GITHUB = 'https://github.com/DeepBlueCLtd/Fi3ldMan'

// The navigation tree, in reading order. A page is [file, label], and a branch
// is { label, items }. Each README.md becomes the index.html of its folder.
const NAVIGATION = [
  ['README.md', 'Overview'],
  { label: 'About the system', items: [
    ['publications.md', 'The publications'],
    ['technologies.md', 'Technologies'],
    ['strategies.md', 'Strategies'],
  ] },
  { label: 'User guide', items: [
    ['guide/README.md', 'All tasks'],
    { label: 'Getting started', items: [
      ['guide/start/open-project.md', 'Open the project'],
      ['guide/start/oxygen-window.md', 'The Oxygen window'],
      ['guide/start/open-page.md', 'Open a page'],
      ['guide/start/add-page.md', 'Add a page'],
      ['guide/start/find-and-replace.md', 'Find and replace'],
      ['guide/start/settings-and-help.md', 'Settings and help'],
    ] },
    { label: 'Editing pages', items: [
      ['guide/edit/change-text.md', 'Change text'],
      ['guide/edit/colour-text.md', 'Colour text'],
      ['guide/edit/tables.md', 'Tables'],
      ['guide/edit/pictures.md', 'Pictures'],
      ['guide/edit/sound-and-video.md', 'Sound and video'],
      ['guide/edit/whats-new-markers.md', '"What\'s New" markers'],
    ] },
    { label: 'Working with links', items: [
      ['guide/links/link-to-page.md', 'Link to a page or file'],
      ['guide/links/link-to-picture.md', 'Link to a picture'],
      ['guide/links/change-link.md', 'Change a link'],
      ['guide/links/colour-link.md', 'Colour a link'],
      ['guide/links/unlink-picture.md', 'Remove a picture\'s link'],
      ['guide/links/related-link.md', 'Related links'],
      ['guide/links/gram-index-button.md', 'Gram index buttons'],
    ] },
    { label: 'Publishing', items: [
      ['guide/publish/edition-title.md', 'Edition title'],
      ['guide/publish/publish.md', 'Publish'],
      ['guide/publish/protective-marking.md', 'Protective marking'],
      ['guide/publish/leave-content-out.md', 'Leave content out'],
    ] },
  ] },
  { label: 'Reference', items: [
    ['authoring.md', 'Authoring content'],
    ['publishing-template.md', 'The publishing template'],
    ['interactive-features.md', 'Interactive features'],
    ['publishing-and-release.md', 'Publishing and release'],
    ['maintenance.md', 'Maintenance guide'],
    ['updating-docs.md', 'Updating these pages'],
    ['glossary.md', 'Glossary'],
  ] },
]
const flatten = (items) => items.flatMap((i) => (Array.isArray(i) ? [i] : flatten(i.items)))
const PAGES = flatten(NAVIGATION)

// Diagrams: GitHub draws ```mermaid blocks itself, the site needs the library.
// Pinned, with its hash. If it cannot load, the diagram's source is shown.
const MERMAID_URL = 'https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.min.js'
const MERMAID_SRI = 'sha384-EOXBFmc3gx5mb+vn0vPvvGqACToJD24hhacX5Yx+8NUUQrHIle/Qi5Bg9o3zKwW2'

const errors = []
const images = new Set()
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const htmlName = (md) => md.replace(/README\.md$/, 'index.html').replace(/\.md$/, '.html')
const slashes = (path) => path.replaceAll('\\', '/')
// The link from one page to another file, both named relative to docs/.
const linkFrom = (from, to) => slashes(relative(dirname(from), to))

// The id GitHub gives a heading, so one #anchor works in both places.
const slug = (text) =>
  text.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-')

const plain = (tokens) =>
  tokens.map((t) => (t.tokens ? plain(t.tokens) : t.text ?? '')).join('')

const lexer = new Marked()
const sources = new Map()
for (const [file] of PAGES) {
  const text = readFileSync(join(DOCS, file), 'utf8')
  const headings = lexer.lexer(text).filter((t) => t.type === 'heading')
  sources.set(file, { text, ids: new Set(headings.map((h) => slug(plain(h.tokens)))), title: plain(headings[0].tokens) })
}
for (const file of readdirSync(DOCS, { recursive: true }).map(slashes).filter((f) => f.endsWith('.md'))) {
  if (!sources.has(file)) errors.push(`docs/${file} is not listed in NAVIGATION in build-docs.mjs`)
}

function rewrite(href, from) {
  if (/^[a-z]+:/i.test(href)) return href
  const [path, anchor] = href.split('#')
  const file = path ? resolve(DOCS, dirname(from), decodeURIComponent(path)) : join(DOCS, from)
  const suffix = anchor ? `#${anchor}` : ''
  if (!existsSync(file)) {
    errors.push(`docs/${from}: no such file: ${href}`)
    return href
  }
  const page = slashes(relative(DOCS, file))
  if (sources.has(page)) {
    if (anchor && !sources.get(page).ids.has(anchor)) errors.push(`docs/${from}: no such heading: ${href}`)
    return path ? linkFrom(from, htmlName(page)) + suffix : suffix
  }
  const kind = statSync(file).isDirectory() ? 'tree' : 'blob'
  return `${GITHUB}/${kind}/main/${encodeURI(slashes(relative(REPO, file)))}${suffix}`
}

function image(href, alt, from) {
  const file = resolve(DOCS, dirname(from), href)
  if (dirname(file) !== join(DOCS, 'images') || !existsSync(file)) errors.push(`docs/${from}: not a file in docs/images: ${href}`)
  else images.add(basename(file))
  if (!alt) errors.push(`docs/${from}: no alt text: ${href}`)
  return `<img src="${escape(href)}" alt="${escape(alt)}" loading="lazy">`
}

function render(file) {
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        return `<h${depth} id="${slug(plain(tokens))}">${this.parser.parseInline(tokens)}</h${depth}>\n`
      },
      link({ href, tokens }) {
        return `<a href="${escape(rewrite(href, file))}">${this.parser.parseInline(tokens)}</a>`
      },
      image({ href, text }) {
        return image(href, text, file)
      },
      table(token) {
        const row = (cells, tag) =>
          `<tr>${cells.map((c) => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`).join('')}</tr>`
        return `<div class="table"><table><thead>${row(token.header, 'th')}</thead>` +
          `<tbody>${token.rows.map((r) => row(r, 'td')).join('\n')}</tbody></table></div>\n`
      },
      code({ text, lang }) {
        if (lang === 'mermaid') return `<pre class="mermaid">${escape(text)}</pre>\n`
        return `<pre><code>${escape(text)}</code></pre>\n`
      },
    },
  })
  return marked.parse(sources.get(file).text)
}

// One search entry per heading, taken from the rendered page so that it holds
// exactly what the reader sees. A diagram's source is left out.
const unescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
const text = (html) =>
  unescape(html.replace(/<\/(?:li|td|th)>/g, ' · ').replace(/<\/(?:p|pre|h\d)>|<br>/g, ' ').replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ').replace(/(?: ·)+$/, '').trim()

function searchEntries(file, body) {
  const page = sources.get(file).title
  return body.replace(/<pre class="mermaid">[\s\S]*?<\/pre>/g, '').split(/(?=<h[1-6] id=")/).filter((s) => s.trim())
    .map((section) => {
      const [, id, heading, rest] = section.match(/^<h\d id="([^"]*)">([\s\S]*?)<\/h\d>([\s\S]*)$/)
      return { page, url: `${htmlName(file)}#${id}`, heading: text(heading), text: text(rest) }
    })
}

const CSS = `
:root{--ink:#1c2430;--muted:#5b6675;--rule:#dde2e8;--link:#1a4f8b;--panel:#f6f8fa}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);background:#fff;font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
a{color:var(--link)}
.banner{background:#fff3cd;border-bottom:1px solid #e0c97f;padding:10px 16px;font-size:14px;color:#5c4500}
.layout{display:grid;grid-template-columns:18rem minmax(0,1fr);max-width:76rem;margin:0 auto}
nav{padding:2rem 1.25rem;border-right:1px solid var(--rule)}
nav .home{font-weight:600;text-decoration:none}
nav ul{list-style:none;margin:0;padding:0}
nav #contents{margin-top:1rem}
nav #contents>summary{display:none}
nav li a,nav summary{display:block;padding:.3rem .6rem;border-radius:5px;text-decoration:none;color:var(--ink)}
nav li a:hover,nav summary:hover{background:var(--panel)}
nav summary{cursor:pointer;font-weight:600;list-style:none;position:relative}
nav summary::-webkit-details-marker{display:none}
nav li summary::after{content:"";position:absolute;right:.7rem;top:.8rem;width:.4rem;height:.4rem;border:solid var(--muted);border-width:0 2px 2px 0;transform:rotate(-45deg)}
nav li details[open]>summary::after{transform:rotate(45deg)}
nav li ul{margin:0 0 .4rem .6rem;padding-left:.4rem;border-left:1px solid var(--rule)}
nav li li summary{font-weight:400}
nav li a[aria-current]{background:#e3ecf6;color:#24557f;font-weight:600}
main{padding:2rem 2.5rem 4rem;min-width:0}
main img{max-width:100%;height:auto;border:1px solid var(--rule);border-radius:4px}
.trail{margin:0 0 .4rem;color:var(--muted);font-size:.875rem}
#search{margin-top:1rem}
#search input{width:100%;font:inherit;font-size:.94rem;padding:.4rem .6rem;border:1px solid #8a95a3;border-radius:5px;color:inherit;background:#fff}
#results ol{list-style:none;padding:0}
#results li{padding:.9rem 0;border-top:1px solid var(--rule)}
#results li a{font-weight:600}
#results li span{color:var(--muted);font-size:.875rem;margin-left:.6rem}
#results li p{margin:.25rem 0 0;font-size:.94rem;overflow-wrap:anywhere}
mark{background:#ffe9a8;color:inherit}
h1{font-size:1.9rem;line-height:1.25;margin:0 0 1rem}
h2{font-size:1.35rem;margin:2.5rem 0 .75rem;padding-bottom:.3rem;border-bottom:1px solid var(--rule)}
h3{font-size:1.08rem;margin:1.75rem 0 .5rem}
p,ul,ol{max-width:46rem}
code{font:.875em ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:var(--panel);padding:.1em .3em;border-radius:3px;overflow-wrap:anywhere}
pre{background:var(--panel);border:1px solid var(--rule);border-radius:6px;padding:.9rem 1rem;overflow-x:auto;line-height:1.45}
pre code{background:none;padding:0;overflow-wrap:normal}
pre.mermaid{background:#fff}
pre.mermaid[data-processed]{text-align:center}
.table{overflow-x:auto;margin:1rem 0}
table{border-collapse:collapse;font-size:.94rem}
th,td{border:1px solid var(--rule);padding:.45rem .7rem;text-align:left;vertical-align:top}
th{background:var(--panel)}
footer{margin-top:3rem;padding-top:1rem;border-top:1px solid var(--rule);color:var(--muted);font-size:.875rem}
@media(max-width:800px){.layout{display:block}nav{border-right:0;border-bottom:1px solid var(--rule);padding:1rem 1.25rem}nav #contents>summary{display:block;border:1px solid var(--rule)}main{padding:1.5rem 1.25rem 3rem}}
`

function shell(file, body) {
  const root = linkFrom(file, '.') || '.'
  const holds = (item) => (Array.isArray(item) ? item[0] === file : item.items.some(holds))
  // Branches are <details>, so the tree works without the script. Only the
  // branches that lead to this page start open.
  const tree = (items) => `<ul>\n${items.map((item) => {
    if (!Array.isArray(item)) {
      return `<li><details${holds(item) ? ' open' : ''}><summary>${escape(item.label)}</summary>\n${tree(item.items)}</details></li>`
    }
    const [to, label] = item
    return `<li><a href="${linkFrom(file, htmlName(to))}"${to === file ? ' aria-current="page"' : ''}>${escape(label)}</a></li>`
  }).join('\n')}\n</ul>\n`
  const trail = (items) => {
    const branch = items.find((item) => !Array.isArray(item) && holds(item))
    return branch ? [branch.label, ...trail(branch.items)] : []
  }
  const path = trail(NAVIGATION)
  const trailHtml = path.length ? `<p class="trail">${path.map(escape).join(' &rsaquo; ')}</p>\n` : ''
  const banner = process.env.DOCS_PREVIEW
    ? `<div class="banner"><strong>${escape(process.env.DOCS_PREVIEW)}</strong> &middot; not the live site.</div>\n` : ''
  const mermaid = body.includes('class="mermaid"')
    ? `<script src="${MERMAID_URL}" integrity="${MERMAID_SRI}" crossorigin="anonymous"></script>
<script>window.mermaid && mermaid.initialize({ startOnLoad: true, theme: 'neutral' })</script>\n` : ''
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(sources.get(file).title)} | Fi3ldMan documentation</title>
<link rel="stylesheet" href="${root}/docs.css">
</head>
<body>
${banner}<div class="layout">
<nav aria-label="Documentation">
<a class="home" href="${root}/../index.html">&larr; Fi3ldMan site</a>
<form id="search" role="search" hidden>
<input type="search" name="q" placeholder="Search" aria-label="Search the documentation" autocomplete="off">
</form>
<details id="contents" open><summary>Contents</summary>
${tree(NAVIGATION)}</details>
<script>if (matchMedia('(max-width: 800px)').matches) document.getElementById('contents').open = false</script>
</nav>
<main>
<div id="results" hidden></div>
<div id="article">
${trailHtml}${body}
</div>
<footer>Rendered from <a href="${GITHUB}/blob/main/docs/${file}">docs/${file}</a>. Edit it there.</footer>
</main>
</div>
<script src="${root}/search-index.js"></script>
<script src="${root}/docs-search.js" data-root="${root}/"></script>
${mermaid}</body>
</html>
`
}

const bodies = PAGES.map(([file]) => [file, render(file)])
const pages = bodies.map(([file, body]) => [htmlName(file), shell(file, body)])
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })
writeFileSync(join(OUT, 'docs.css'), CSS.trimStart())
copyFileSync(SEARCH, join(OUT, 'docs-search.js'))
const index = bodies.flatMap(([file, body]) => searchEntries(file, body))
writeFileSync(join(OUT, 'search-index.js'), `window.DOCS_INDEX = ${JSON.stringify(index)}\n`)
if (images.size) mkdirSync(join(OUT, 'images'))
for (const name of images) copyFileSync(join(DOCS, 'images', name), join(OUT, 'images', name))
for (const [name, html] of pages) {
  mkdirSync(dirname(join(OUT, name)), { recursive: true })
  writeFileSync(join(OUT, name), html)
}
console.log(`${pages.length} pages written to ${OUT}`)
