# Maintenance guide

For anyone changing the repository, whether a person or an AI assistant. It lists the rules that aren't obvious from the files, common tasks, and faults that have caught people out.

## Before you change anything

- **`site/` is output.** Don't edit published pages by hand. Change the source or template, then republish. The exceptions are `site/index.html` and `site/mockups/`, which are written by hand.
- **`site/pub-5/oxygen-*/` is frozen.** Never edit or regenerate it.
- **Only Oxygen can publish.** It is licensed desktop software and isn't available in GitHub Actions or to an AI assistant working in the cloud. If you can't run it, say that the published output has not been updated.
- **`gramframe.bundle.js` comes from another project.** Never edit it here.
- **`oxygen*.css` and `notes.css` belong to Oxygen.** Never edit them.
- **Pub-9 must not reveal answers.** Treat anything that touches `audience` as sensitive, and test both editions.
- **The far side can't ask for help.** The air-gapped network has no internet, Node.js or AI assistant. Anything delivered there must work, and be fixable, without them.
- **This repository and its website are public.** Don't add real content, or real names from the operational publications.

## Which file do I change?

| To change | Edit | Then |
| --- | --- | --- |
| Pub-5 content | `publications/pub-5/dita/` | Republish Pub-5 |
| Gram content | `publications/pub-10/dita/` | Republish Pub-10 **and** Pub-9 |
| Appearance | `template/f13ldman.css` | Republish all three; `[minor]` |
| Scripts | `template/resources/` | Republish all three; `[minor]` |
| Marking for one export | The Oxygen scenario | Republish that export |
| Default marking | `template/f13ldMan.opt` | Republish all three; `[minor]` |
| Edition filters or output folders | The `.xpr` project file, using Oxygen | Republish, and check the title |
| The site's front page | `site/index.html` | Nothing |
| These pages | `docs/` | Run `npm run docs` |

## Common tasks

### Edit this documentation

Edit the Markdown in `docs/`, then build and view it:

```bash
npm run docs
npx serve dist/docs
```

The build fails if a link points to a missing file or heading. Screenshots go in `docs/images/`, and need alt text. Check each one for names, file paths and markings first, because the site is public. To add a page, also add it to the navigation tree, `NAVIGATION`, in [`build-docs.mjs`](../.github/scripts/build-docs.mjs). The search box works from an index built at the same time, one entry for each heading, so descriptive headings make pages easier to find. GitHub renders the pages for the site when `docs/` changes on `main`. The output in `dist/` isn't committed.

### Update GramFrame

1. Download a release of [GramFrame](https://github.com/DeepBlueCLtd/GramFrame/releases). Don't build it yourself, because only releases carry a version number.
2. Replace `template/resources/gramframe.bundle.js`.
3. Update the version in `template/README.md` and in [Interactive features](interactive-features.md#gramframe).
4. Republish Pub-9 and Pub-10, and look at a gram page.
5. Put `[minor]` in the pull request title.

"Refreshing GramFrame" in [`template/README.md`](../template/README.md) lists what to check in the new file.

### Add a named style

Add the rule to `template/f13ldman.css`, show it in `StyleSamples.dita`, and add it to `f13ldman_author_mode.css` if authors should see it while editing. Republish and run `npm test`.

### Upgrade Oxygen

See [The publishing template](publishing-template.md#upgrading-oxygen).

## Faults that look like something else

| Symptom | Likely cause |
| --- | --- |
| Template change merged, website unchanged | Nobody has republished |
| All pages lose their styling after an Oxygen upgrade | The template and Oxygen versions don't match |
| A colour or style has no effect | Misspelt `outputclass`, or an Oxygen rule taking priority |
| Logo missing | `webhelp.logo.image` set in the scenario, or the file moved |
| Page missing from the output | Nothing links to it |
| Harmonic calculator misses a row | Ratio not written in a [supported form](authoring.md#pub-5-signature-tables) |
| Instructor annotations not kept | The `ANALYSIS` link text was changed |
| "Regions" tile at half width | `PD_1.dita` was renamed |
| Every file differs from a snapshot | Build numbers or line endings. See [`site/pub-5/README.md`](../site/pub-5/README.md) |
| Oxygen reports "No rule for audience" | Normal for Pub-9/10 |

## Where the detail lives

These pages are the starting point. The numbered files in `context-docs/` hold the evidence and history behind them. Some describe earlier arrangements. **Where they disagree with these pages, check the code.**

| Topic | Document |
| --- | --- |
| Template design and Oxygen upgrade | [`11`](../context-docs/11-publishing-template-2026.md), and [`template/README.md`](../template/README.md) |
| Air-gapped transfer | [`12`](../context-docs/12-template-transfer-air-gapped-network.md) |
| Why the folders are arranged this way | [`13`](../context-docs/13-repository-reorganisation-proposal.md) |
| Release numbering | [`14`](../context-docs/14-template-releases.md) |
| Sharing one template, and the Pub-9/10 filter | [`15`](../context-docs/15-shared-publishing-template.md) |
| Previews and hosting | [`16`](../context-docs/16-pr-previews.md) |
| Requirements for interactive features | [`09`](../context-docs/09-interactive-features-requirements.md) |
| Earlier overview and 2024 template | [`01`](../context-docs/01-repository-architecture.md) to [`05`](../context-docs/05-interactive-features-javascript.md); parts are out of date |

## Keeping these pages true

Update `docs/` in the same pull request as the change it describes. The details most likely to go stale are page counts, version numbers, scenario names and the table of settings. When a decision changes, update [Strategies](strategies.md) with the new reason, not only the new fact.
