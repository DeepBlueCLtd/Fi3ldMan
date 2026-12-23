# Interactive features

Five scripts load on every topic page. Each looks for the content it needs, and does nothing if that content is absent. They run entirely in the reader's browser and send no data anywhere.

| Script | Feature | Used by | Triggered by |
| --- | --- | --- | --- |
| `harmonics.js` | Harmonic calculator | Pub-5 | A six-column table |
| `sorttable.js` | Sortable tables | Pub-5 | A table with the style `sortable` |
| `current-handler.js` | Current page marking | All | Any link |
| `gramframe.bundle.js` | GramFrame spectrogram viewer | Pub-9/10 | A table with the style `gram-config` |
| `gram-expand.js` | Opens GramFrame at full width | Pub-9/10 | GramFrame on the page |

All are in [`template/resources/`](../template/resources).

## Harmonic calculator

Helps a reader match frequencies they have observed with a signature table.

- The reader enters a shaft rate (SR), a corrected shaft rate (CSR), and any observed frequencies.
- The script works out the harmonics for each row of the table.
- Rows with a harmonic **within 1 Hz** of an observed frequency are highlighted, and the total number of matches is shown.
- Rows with absolute frequencies are included only when the reader ticks "Calc absolute".
- Values are remembered in the browser, so they carry over from page to page.

The tolerance is fixed, by `FREQ_ERROR` at the top of the script. A selectable precision and a speed calculator were planned. Parts of the speed calculator are in the code but hidden.

The calculator depends on how ratios are written. See [signature tables](authoring.md#pub-5-signature-tables).

## Sortable tables

Selecting a column heading sorts by that column; selecting it again reverses the order. This is a well-known open-source script, changed for Fi3ldMan so that a number in brackets takes priority when sorting.

## Current page marking

Greys out any related link that points to where the reader already is. Links that lead to another page carry an icon, and links within the page don't. The marking updates as the reader moves around a page.

## GramFrame

Turns a spectrogram image into a measuring instrument. The reader can see the time and frequency under the cursor, and place markers, harmonic sets, sidebands and Doppler curves. They can also zoom and pan.

GramFrame is developed in [a separate repository](https://github.com/DeepBlueCLtd/GramFrame). The copy here is version 0.6.0. To change how it behaves, change it there, release it, and then [bring the new version in](maintenance.md#update-gramframe).

The link between Fi3ldMan and GramFrame is small and worth protecting: a table with the class `gram-config`, holding an image followed by rows of settings. See [gram pages](authoring.md#pub-910-gram-pages).

### What GramFrame remembers

GramFrame treats instructor and trainee pages differently:

| | Pub-10 (instructor) | Pub-9 (trainee) |
| --- | --- | --- |
| Annotations | Kept in the browser between visits | Kept for the session only, for up to 24 hours |

It decides by looking for a link on the page with the exact text `ANALYSIS`. Pub-10 gram pages have one and Pub-9 pages don't, because of the edition filter. **Renaming that link in Pub-10 would stop instructors' annotations being kept**, with no error. GramFrame also accepts an explicit marker, `gf-persistent`, which Fi3ldMan doesn't use yet.

## Changing a script

- Edit the file in `template/resources/`, republish, then run the tests. The published copies under `site/` are output, so changes made there are lost.
- Keep to plain JavaScript that works without a build step or an internet connection.
- A new script must be added to `page-templates-fragments/topic-page-head.xml`, and to the list in `check-publish.py`.
