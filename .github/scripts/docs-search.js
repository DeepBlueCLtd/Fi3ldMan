/*
 * Search for the documentation pages. build-docs.mjs copies this file beside
 * them, with search-index.js, which holds one entry per heading:
 *
 *   { page: 'Page title', url: 'page.html#heading', heading: 'Heading', text: '…' }
 *
 * Everything runs in the reader's browser, so it also works from a local copy.
 */
(function () {
  const form = document.getElementById('search')
  const input = form.querySelector('input')
  const article = document.getElementById('article')
  const results = document.getElementById('results')
  const LIMIT = 30
  // Pages sit in folders, and the index names them from the top of the documentation.
  const root = document.currentScript.dataset.root

  // Straight quotes, so a query typed on a phone still matches.
  const fold = (s) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  const entries = window.DOCS_INDEX.map((e) => ({
    ...e, foldedHeading: fold(e.heading), foldedPage: fold(e.page), foldedText: fold(e.text),
  }))

  // Where a word first appears, preferring the start of a word: "pin" should
  // find "pin" before "keeping", but "class" should still find "outputclass".
  function locate(text, word) {
    for (let i = text.indexOf(word); i !== -1; i = text.indexOf(word, i + 1)) {
      if (i === 0 || !/[\p{L}\p{N}]/u.test(text[i - 1])) return { at: i, weight: 5 }
    }
    return { at: text.indexOf(word), weight: text.includes(word) ? 1 : 0 }
  }

  // Every word must appear somewhere in the section, its heading or its page title.
  function find(words) {
    const found = []
    for (const e of entries) {
      let score = 0
      let inSection = false
      const matched = words.every((w) => {
        const here = 3 * locate(e.foldedHeading, w).weight + locate(e.foldedText, w).weight
        score += here
        inSection = inSection || here > 0
        return here || e.foldedPage.includes(w)
      })
      // A word in the page title alone would list every section of that page.
      if (matched && inSection) found.push([score, e])
    }
    const phrase = words.join(' ')
    for (const hit of found) if (hit[1].foldedText.includes(phrase)) hit[0] += 3
    return found.sort((a, b) => b[0] - a[0]).map((hit) => hit[1])
  }

  // Built as text nodes, never as HTML: the query and the index are both plain text.
  function highlight(element, text, words) {
    const folded = fold(text)
    let at = 0
    while (at < text.length) {
      let start = -1, length = 0
      for (const w of words) {
        const i = folded.indexOf(w, at)
        if (i !== -1 && (start === -1 || i < start || (i === start && w.length > length))) {
          start = i
          length = w.length
        }
      }
      if (start === -1) break
      element.append(text.slice(at, start))
      const mark = document.createElement('mark')
      mark.textContent = text.slice(start, start + length)
      element.append(mark)
      at = start + length
    }
    element.append(text.slice(at))
    return element
  }

  function excerpt(e, words) {
    const at = Math.min(...words.map((w) => locate(e.foldedText, w).at).filter((i) => i !== -1), Infinity)
    let from = at === Infinity ? 0 : Math.max(0, at - 60)
    if (from) from = e.text.indexOf(' ', from) + 1
    const end = from + 200 < e.text.length ? e.text.lastIndexOf(' ', from + 200) : e.text.length
    const to = end > from ? end : e.text.length
    return (from ? '… ' : '') + e.text.slice(from, to).replace(/^· | ·$/g, '') + (to < e.text.length ? ' …' : '')
  }

  function show() {
    const query = input.value.trim()
    const words = fold(query).split(/\s+/).filter(Boolean)
    const active = query.length > 1
    article.hidden = active
    results.hidden = !active
    const url = new URL(location.href)
    if (active) url.searchParams.set('q', query)
    else url.searchParams.delete('q')
    // Keeps the search when the reader comes back from a result. Not allowed on file://.
    try { history.replaceState(null, '', url) } catch { /* the search still works */ }
    if (!active) return

    const found = find(words)
    const status = document.createElement('p')
    status.setAttribute('role', 'status')
    status.textContent = found.length === 0 ? `Nothing found for “${query}”.`
      : found.length > LIMIT ? `The ${LIMIT} best of ${found.length} sections that match “${query}”.`
        : `${found.length} section${found.length === 1 ? '' : 's'} match${found.length === 1 ? 'es' : ''} “${query}”.`
    const list = document.createElement('ol')
    for (const e of found.slice(0, LIMIT)) {
      const item = document.createElement('li')
      const link = document.createElement('a')
      link.href = root + e.url
      // A result on this page only moves the reader, so the page has to come back first.
      link.addEventListener('click', () => { article.hidden = false; results.hidden = true })
      highlight(link, e.heading, words)
      const page = document.createElement('span')
      page.textContent = e.heading === e.page ? '' : e.page
      item.append(link, page, highlight(document.createElement('p'), excerpt(e, words), words))
      list.append(item)
    }
    const title = document.createElement('h1')
    title.textContent = 'Search results'
    results.replaceChildren(title, status, list)
  }

  form.hidden = false
  form.addEventListener('submit', (event) => { event.preventDefault(); show() })
  input.addEventListener('input', show)
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { input.value = ''; show() }
  })
  input.value = new URLSearchParams(location.search).get('q') || ''
  if (input.value) show()
})()
