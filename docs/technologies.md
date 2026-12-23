# Technologies

This page introduces each technology in the system: what it is, what Fi3ldMan uses it for, and where to learn more. No prior knowledge is assumed.

## At a glance

| Stage | Technology | Role here |
| --- | --- | --- |
| Write | DITA XML | The format of all content |
| Write | Oxygen XML Editor | Editing and publishing |
| Filter | DITA profiling | Produces different editions from one source |
| Convert | DITA Open Toolkit, WebHelp Responsive | Turns DITA into a website |
| Style | Publishing template: CSS, XSLT, HTML layouts | Fi3ldMan appearance and markings |
| Interact | JavaScript, GramFrame | Calculator, sorting, spectrogram viewer |
| Check | Playwright, Python scripts | Tests on the published output |
| Deliver | Git, GitHub Actions, GitHub Pages | History, previews, hosting, template releases |

## Content

### DITA

The Darwin Information Typing Architecture (DITA) is an open XML standard for technical documentation, maintained by OASIS. Three ideas matter here:

- A **topic** (`.dita`) is one self-contained page of content.
- A **map** (`.ditamap`) gathers topics into a publication and sets its title and navigation.
- **Profiling** marks parts of the content with attributes such as `audience`, so that a publish can include or exclude them.

DITA describes what content is, not how it looks. A table cell can carry a named style in its `outputclass` attribute. The stylesheet decides what that name means. [DITA specifications](https://www.oasis-open.org/committees/tc_home.php?wg_abbrev=dita).

### Oxygen XML Editor

A commercial editor for XML, and the tool authors use every day. Its Author mode shows DITA much like a word processor. It also publishes: a **transformation scenario** stores the map, the template, the filter and the output folder, so publishing is a single action. Scenarios live in each publication's project file (`.xpr`).

All three publications are published with Oxygen 28.1. The version matters, because the template is built to match it. [Oxygen XML Editor](https://www.oxygenxml.com/).

## Conversion

### DITA Open Toolkit

The DITA Open Toolkit (DITA-OT) is the open-source engine that processes DITA. It is included with Oxygen. It resolves the links, applies the filters and produces HTML. [DITA Open Toolkit](https://www.dita-ot.org/).

### WebHelp Responsive

Oxygen's output format for websites, and an extension of DITA-OT. It provides the landing page tiles, top menu, full-text search and mobile layout. The result is static files, and search runs in the reader's browser.

### Publishing template and XSLT

WebHelp is customised through a **publishing template**: a folder with a descriptor file (`.opt`) that lists stylesheets, page layouts, scripts and settings. Some changes need XSLT, a language for transforming XML. Fi3ldMan uses a little of it, to draw the protective markings. See [The publishing template](publishing-template.md).

## In the browser

### CSS and JavaScript

Fi3ldMan's own styling is one file, `f13ldman.css`. Its scripts are plain JavaScript, with no framework and no build step, so they can be read and edited directly.

### GramFrame

An interactive spectrogram viewer, developed in [its own repository](https://github.com/DeepBlueCLtd/GramFrame). Fi3ldMan carries a copy of a released version as a single file. It replaces Java applets, which modern browsers no longer run. Used by Pub-9/10. See [Interactive features](interactive-features.md#gramframe).

## Checking

### Playwright

A tool that drives a real browser. The tests open published pages and check what the reader would see: that styles took effect, files loaded and tools work. The page source alone can't show this. [Playwright](https://playwright.dev/).

### Python scripts

Three small scripts that need only a standard Python installation: `check-publish.py` surveys a published folder, while `audit-classes.py` and `compare-classes.py` compare styles used in content with styles defined in the template.

## Delivery

### Git and GitHub

Source, template and published output are all kept in Git. Changes arrive as pull requests.

### GitHub Actions and GitHub Pages

GitHub Actions runs two workflows: one copies the site to GitHub Pages and creates previews, and the other packages template releases. GitHub Pages hosts the result. Neither runs Oxygen. See [Publishing and release](publishing-and-release.md).

### Node.js

Needed on a developer's machine to run Playwright, to serve the site locally and to build these pages. Authors who only write and publish don't need it. The air-gapped network doesn't have it.
