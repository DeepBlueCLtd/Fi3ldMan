# Keeping these pages up to date

When to update this documentation, how to do it, and what helps you remember. It covers every page here, including the user guide.

## The rule

**Whoever makes a change updates the documentation in the same pull request.** The reviewer checks that it was done. This applies equally to people and AI assistants.

There is no automatic update. The website is rebuilt automatically, but only from what is written in `docs/`.

## When to update

| When this changes | Check these pages |
| --- | --- |
| Styles in `template/f13ldman.css` | [Named styles](authoring.md#named-styles) and [Colour text](guide/edit/colour-text.md#colours) |
| Scripts or GramFrame | [Interactive features](interactive-features.md), including the GramFrame version |
| Template settings, in `f13ldMan.opt` | [The publishing template](publishing-template.md#settings) and [Protective marking](guide/publish/protective-marking.md) |
| Scenarios, filters or output folders, in an `.xpr` file | [Publish](guide/publish/publish.md), [Leave content out](guide/publish/leave-content-out.md) and [Publishing and release](publishing-and-release.md) |
| The Oxygen version | [Technologies](technologies.md#oxygen-xml-editor), then **every page** of the [user guide](guide/README.md), because menus and windows may differ |
| Folders or file names | [Repository map](README.md#repository-map) and [Open the project](guide/start/open-project.md) |
| Workflows, tests or releases | [Publishing and release](publishing-and-release.md) and the [Maintenance guide](maintenance.md) |
| A page added to or removed from a publication | [The publications](publications.md#side-by-side), for the page counts |
| A decision, or the reason for one | [Strategies](strategies.md). Record the new reason, not only the new fact |
| An author is confused, or a step doesn't work | The user guide page for that task |

Ordinary content edits don't need a documentation change.

## When to review

Some changes slip through, so read the pages through at two points:

- **At each Oxygen upgrade.** An author follows the user guide in the new version, and corrects any step or screenshot that no longer matches.
- **At each minor or major template release.** The person preparing it checks the pages in the table above against what changed since the last one.

## How to update a page

1. Edit the Markdown file in `docs/`. Every published page has a link to its file at the bottom. A small correction can be made on GitHub, with the pencil icon.
2. For anything larger, build the pages and look at them:

   ```bash
   npm run docs
   npx serve dist/docs
   ```

3. Open a pull request. A comment on it links to a preview.
4. Merge it. The website updates within a few minutes.

The output in `dist/` isn't committed.

### Add, move or remove a page

Change the navigation tree too: `NAVIGATION`, in [`build-docs.mjs`](../.github/scripts/build-docs.mjs). In the user guide, keep to one task on each page, and add the page to the [list of tasks](guide/README.md).

Search uses an index built with the pages. It has one entry for each heading, so use headings that say what the section is about.

### Add or replace a screenshot

Put it in `docs/images/`, and describe it in the alt text. **Check it first for names, file paths, markings and real content, because the site is public.** Crop these out. Don't cover them with a shape, because the original may still be underneath.

## Pull requests: show the change

A new pull request starts from a [template](../.github/pull_request_template.md). It asks for **images that let the reviewer check the change without running it**:

- **A visible change:** before and after, taken at the same size. Say what to look at.
- **A new feature:** each main state, and a phone-sized view if the layout changes.
- **Nothing to see:** test output, a diagram or a sample of the result.

Take the images from the real output. If it hasn't been republished from Oxygen yet, say so, and don't present a mock-up as the result. Check every image for names, file paths and real content, because the repository is public.

**Adding an image.** On GitHub, drag it into the description. An AI assistant can't do that, so it commits the image to the pull request's branch, deletes it in the next commit, and links to the first commit: `https://raw.githubusercontent.com/DeepBlueCLtd/Fi3ldMan/<commit>/<path>`. The link keeps working and the image doesn't stay in the project.

## What is checked for you

| Check | When | Finds |
| --- | --- | --- |
| The build (`npm run docs`) | Every pull request that changes `docs/`, and every update of the site | Links to missing files or headings, missing images or alt text, pages left out of the tree |
| A reminder comment | A pull request that changes the template, an Oxygen project or a workflow, but not `docs/` | Documentation that may have been forgotten |

The reminder doesn't block a merge, because some changes need no documentation. **Neither check can tell whether what a page says is still true.** Only the author and reviewer can.

## One copy

These pages replace the "FieldMan User Guide" slides. Make corrections here, not in the slides, so that there is only one version to keep right.

The notes in `context-docs/` are different. They record how something was worked out at the time, and don't need updating when things change.
