# Publishing and release

There are two separate routes. **Publishing** updates the website from the sample content. **Releasing** packages the template for the air-gapped network.

| | Publishing the site | Releasing the template |
| --- | --- | --- |
| Starts with | A change to content or template | A change to `template/` |
| Work done by | An author, in Oxygen | GitHub, automatically |
| Result | GitHub Pages website | Numbered zip file |
| Triggered by | Merging a change to `site/` or `docs/` | Merging a change to `template/` |

Merging a template change makes a release but **doesn't** update the website. That needs a republish.

## Publish a change

```mermaid
flowchart LR
  A[Create a branch] --> B[Edit DITA<br/>or template]
  B --> C[Run the scenario<br/>in Oxygen]
  C --> D[Run the checks]
  D --> E[Commit and open<br/>a pull request]
  E --> F[Review the<br/>preview]
  F --> G[Merge:<br/>site updates]
```

1. **Work on a branch.** Publishing overwrites tracked files.
2. **Run the scenario** in Oxygen ([step by step](guide/publish/publish.md)):

   | Publication | Project | Scenario |
   | --- | --- | --- |
   | Pub-5 | `DITA_project_pub5.xpr` | `Fieldman Webhelp 2026` |
   | Pub-10 | `DITA_project_pub10.xpr` | `Pub-10 WebHelp Responsive (full)` |
   | Pub-9 | `DITA_project_pub10.xpr` | `Pub-9 WebHelp Responsive (redacted)` |

   Each writes straight to its `site/<publication>/current/` folder and empties it first. After a change to the gram content, run both Pub-9 and Pub-10. After a template change, run all three.
3. **Check it:**

   ```bash
   python publications/pub-5/check-publish.py site/pub-5/current
   npm test
   ```

   Repeat the first command for `site/pub-9/current` and `site/pub-10/current`. It prints the publication title, which confirms the right edition.
4. **Commit and open a pull request.** Include any [documentation changes](updating-docs.md#when-to-update). Every page will show as changed, because Oxygen puts a new build number in each one. The preview is easier to review than the diff, and the pull request template asks for [screenshots](updating-docs.md#pull-requests-show-the-change).
5. **Merge.** The site updates.

To discard a publish, run `git checkout -- site/<publication>/current`.

## The checks

| Check | Covers | Finds |
| --- | --- | --- |
| `check-publish.py` | Any publication | Broken links, missing scripts, wrong edition |
| `tests/publish/` | Pub-5 | Lost styling, missing files, script faults |
| `tests/grams/` | Pub-9/10 | Withheld content in the wrong edition, spectrogram faults |

To set up a machine for the first time:

```bash
yarn install --frozen-lockfile
npx playwright install chromium
```

The tests don't run on GitHub, so a green pull request doesn't mean that they passed. See [`tests/publish/README.md`](../tests/publish/README.md) and [`tests/grams/README.md`](../tests/grams/README.md).

## GitHub Pages

The `pages.yml` workflow copies `site/` to the `gh-pages` branch, and renders these documentation pages into `docs/` beside it. It doesn't run Oxygen.

- **Live site:** <https://deepbluecltd.github.io/Fi3ldMan/>, updated when `main` changes.
- **Previews:** `https://deepbluecltd.github.io/Fi3ldMan/pr/<number>/`, for a pull request that changes `site/` or `docs/`. Removed when the pull request closes.

A pull request that changes only source or template gets a comment saying there is nothing to preview. Previews leave out the Pub-5 snapshots and legacy regions, to save space.

More detail: [`context-docs/16`](../context-docs/16-pr-previews.md).

## Template releases

Merging a change to `template/` creates a [GitHub release](https://github.com/DeepBlueCLtd/Fi3ldMan/releases) with a zip file, tagged `pub-5-template-2026-v<version>`. The name is historical: the template serves all three publications.

### Version numbers

| Change | Put in the pull request title | What it tells the air-gapped network |
| --- | --- | --- |
| Patch | Nothing | No need to act |
| Minor | `[minor]` | Worth transferring: something looks or behaves differently |
| Major | `[major]` | Must transfer, and the procedure has changed |

Any change to styles, scripts, layouts or settings is at least minor.

Each release records its version in `resources/template-version.txt`, and Oxygen copies that file into the published output. Open `oxygen-webhelp/template/resources/template-version.txt` in any publish to see which template built it. Output built directly from the repository, including this website, says `(unreleased)`.

More detail: [`context-docs/14`](../context-docs/14-template-releases.md).

## Air-gapped network

The full procedure is in [`context-docs/12`](../context-docs/12-template-transfer-air-gapped-network.md). Follow that document for a real transfer. In outline:

1. Publish and test here first. Faults are far cheaper to fix on this side.
2. Download the release, and add a checksum list and the instructions.
3. Transfer it. Mail systems often block scripts, so files may need renaming on the way.
4. Verify the checksums on arrival. If anything is wrong, stop and transfer again.
5. Point the Oxygen scenario at the new template, and publish to a new folder.
6. Check by hand: scripts load, logo appears, search works, markings are right, menu is in place. For Pub-9/10, also check that spectrograms open, and that Pub-9 shows no vessel names or analysis links.

Keep the previous template until the new output is accepted. Copy any edits made on that network back into this repository, or the next transfer will overwrite them.
