# The publishing template

[`template/`](../template) turns standard Oxygen WebHelp into Fi3ldMan. All three publications use it, and it is the part of this repository that is delivered to the air-gapped network.

The reasons behind each choice are in [`template/README.md`](../template/README.md), which travels with the template.

## Contents

| File or folder | Purpose | Whose |
| --- | --- | --- |
| `f13ldMan.opt` | The descriptor. Lists everything below, with the settings | Fi3ldMan |
| `f13ldman.css` | All Fi3ldMan styling | Fi3ldMan |
| `f13ldman_author_mode.css` | Styling inside the Oxygen editor only | Fi3ldMan |
| `page-templates/` | Page layouts, header and footer | Oxygen, with small marked changes |
| `page-templates-fragments/` | Adds the scripts to topic pages | Fi3ldMan |
| `xslt/` | Draws the protective markings | Fi3ldMan |
| `resources/` | Scripts, fonts, images, logo and version stamp | Mostly Fi3ldMan |
| `resources/gramframe.bundle.js` | The spectrogram viewer | GramFrame project. Never edit here |
| `oxygen.css`, `oxygen-theme.css`, `oxygen-print.css`, `notes.css` | Standard styles | Oxygen. Never edit |

Only `resources/` and the listed stylesheets are copied into the published output.

## How Oxygen applies it

```mermaid
flowchart TD
  O["f13ldMan.opt"] --> L["Page layouts:<br/>main, topic, search, index"]
  O --> F["Head fragment:<br/>five scripts on topic pages"]
  O --> X["XSLT:<br/>protective markings"]
  O --> P["Parameters"]
  O --> S["Stylesheets, in order:<br/>oxygen-theme, oxygen, notes, f13ldman"]
  L & F & X & P & S --> W["Published pages"]
```

`f13ldman.css` loads last, so that its rules take priority. Even so, an Oxygen rule with a more specific selector can win. That is why some Fi3ldMan rules use `!important`, and why the tests check the styles a browser actually applies.

## Settings

Defaults are in `f13ldMan.opt`. A publishing scenario can override them, which is the right way to vary a single export.

| Parameter | Default | Purpose |
| --- | --- | --- |
| `webhelp.show.protection` | `yes` | Show the protective markings |
| `webhelp.protection.text` | `COMMERCIALLY SENSITIVE` | Marking text |
| `webhelp.protection.background.color` | empty (green, from the stylesheet) | Marking colour |
| `webhelp.logo.image` | path within the output | Logo. **Never override in a scenario** |
| `webhelp.show.main.page.tiles` | `yes` | Tiles on the landing page |
| `webhelp.top.menu.depth` | `3` | Levels in the top menu |
| `webhelp.enable.dark.mode` | `no` | Off, because Fi3ldMan's colours are fixed |

The logo path is relative to the published output, so it looks wrong in the template. Setting it in a scenario tends to put an absolute path from one PC into every page. To change the logo, replace `resources/corp_logo.png` and keep the name.

## Differences by publication

There is one template and no variants. Some parts have an effect only where the content calls for them:

| Feature | Pub-5 | Pub-9/10 |
| --- | --- | --- |
| Harmonic calculator | On pages with a signature table | Not triggered |
| GramFrame | Loads and does nothing | Replaces each `gram-config` table |
| Page width | Limited to 1,600 pixels | Gram pages use the full window |
| "Regions" tile | Full width, matched on the file name `PD_1` | Not present |

Two values in `f13ldman.css` set picture sizes for Pub-5 (`--f13-image-row-height` and `--f13-image-link-height`). They were chosen from sample content and may need adjusting for the real publication.

## Rules when changing it

1. Put style changes in `f13ldman.css`, never in Oxygen's files. Those are replaced at each upgrade.
2. Never refer to one of Oxygen's own scripts or stylesheets by name.
3. Keep comments in `page-templates/` to one short line. Oxygen copies them into every published page.
4. Keep real names out of comments everywhere in the template. Stylesheets and scripts are part of the Pub-9 output.
5. Consider all three publications. A rule that nothing uses in Pub-5 may matter in Pub-10.
6. Republish to see the effect, then run the tests.
7. Put `[minor]` in the pull request title. See [version numbers](publishing-and-release.md#version-numbers).

## Upgrading Oxygen

1. Copy the four standard page layouts and the header from the new version, and reapply the marked changes. Search for `FI3LDMAN DELTA`, and see "Page layouts" in the template README for the header and footer.
2. Replace the four Oxygen stylesheets outright.
3. Leave `f13ldman.css`, `xslt/` and `page-templates-fragments/` alone.
4. Publish, run the tests, and compare Pub-5 with the previous version's snapshot.
5. Commit the first good Pub-5 publish twice: to `site/pub-5/current/` and as a new `site/pub-5/oxygen-NN/`.
6. Arrange for the air-gapped network to upgrade at the same time. The template and Oxygen versions must match.

More detail: [`context-docs/11`](../context-docs/11-publishing-template-2026.md).
