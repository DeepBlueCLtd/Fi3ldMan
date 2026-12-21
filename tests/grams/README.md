# Pub-10 and pub-9 tests

The `grams` Playwright project. `npm test` runs it with the pub-5 styling suite
(`tests/publish/`); `npx playwright test --project grams` runs it alone.

It reads the committed publishes in `site/pub-10/current/` and
`site/pub-9/current/`, which is where the Oxygen scenarios write. Set
`SITE_DIR` to test a `site/` tree held somewhere else.

## `redaction.spec.js`: each edition carries only what it should

Pub-9 is pub-10 with `audience="-trainee"` filtered out; pub-10 filters out
`audience="trainee"`. `editions.js` reads `publications/pub-10/dita/` for
everything carrying each value: the text of an element (a vessel name in a gram
title, an edition name in the map title), or the topic a `<link>` points at
(the worked analysis). Then, for each edition:

- every text file in the publish is searched for the withheld text: pages,
  search index, sitemap, stylesheets and scripts alike;
- a withheld topic must not be published, and no file may mention it;
- the source must mark something, and the other edition must contain it.
  Without these, an empty list or a broken parser would pass everything.

No names are copied into the tests, so a new gram's vessel name is covered as
soon as it is written in the source.

The template ships into every edition. A vessel name in a comment in
`f13ldman.css` was the first leak this found, so keep real names out of the
template's comments.

## `grams.spec.js`: every gram page works, at 1920×1000

Any published page with a `gram-config` table, in both editions:

- it is served, and every asset it asks for resolves;
- GramFrame replaces the config table, and the image opens expanded
  (`gram-expand.js`);
- the frame takes the window less the 200px right-hand strip (no 1600px
  cap, no double padding), and the image fills at least 85% of it;
- Related information and "On this page" sit in the strip at the window's
  right edge, clear of the frame and of each other;
- none of the template's scripts throw. Oxygen's own `topic.js` throws on
  pages with an "On this page" panel. That error is known, not ours, and
  ignored.
