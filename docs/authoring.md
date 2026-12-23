# Authoring content

How content is structured, and the conventions the template and tools rely on. For step-by-step instructions, see the [user guide](guide/README.md). For background on DITA, see [Technologies](technologies.md).

## Getting started

1. Open the project file in Oxygen: `publications/pub-5/dita/DITA_project_pub5.xpr`, or `publications/pub-10/dita/DITA_project_pub10.xpr` for Pub-9/10.
2. Open `index.ditamap` from the project.
3. Edit topics in Author mode. The project loads `template/f13ldman_author_mode.css`, so buttons and coloured cells look roughly as they will when published.

## Structure

| | Pub-5 | Pub-9/10 |
| --- | --- | --- |
| Map | Five entry topics, plus a list of country filter values | Gram index and security page |
| Folders | One per country and variant, such as `Spain/` and `Spain.Legacy/` | `Grams/` and `Introduction/` |
| Images | `Content/Images/` beside the topics that use them | `Grams/images/` |
| Main navigation | Tiles, clickable map, tables of picture links | Buttons on the gram index |

In both, the map lists only the entry points. Other pages are published because a page already included links to them. **A page that nothing links to is not published.** This is easy to miss, so look for a new page in the output.

## Named styles

Set these in the `outputclass` attribute. `QuickLinksData/StyleSamples.dita` in Pub-5 shows them in use.

| `outputclass` | Use on | Effect |
| --- | --- | --- |
| `enterBtn` | Link | Large button |
| `item-list` | `div` around buttons | Flows the buttons in rows, at a smaller size |
| `bkLightGray`, `bkDarkGray`, `bkYellow`, `bkBlue`, `bkRed`, `bkGreen` | Table row or cell | Background colour |
| `colorRed`, `colorBlue`, `colorOrange` and similar | Text, row or cell | Text colour |
| `h1`, `h2` | Paragraph | Looks like a heading |
| `title-country` | Phrase in a title | Places a flag beside the title |
| `ImageLinksTable` | Table | Grid of picture links, without borders |
| `sortable` | Table | Readers can sort by column |
| `sorttable_nosort` | Header cell of a sortable table | Leaves that column out of sorting |
| `gram-config` | Table | Becomes a GramFrame spectrogram |

A misspelt style isn't reported when publishing; it just has no effect. `audit-classes.py` lists every style used in content that the template doesn't define:

```bash
python publications/pub-5/audit-classes.py publications/pub-5/dita
```

Expect a few entries that are correct. `gram-config`, for example, is read by a script and needs no style.

## Pub-5: signature tables

The harmonic calculator appears on any page with a **six-column table**, and reads rows that have four cells once merged cells are counted as one. It takes the frequency ratio from the second cell and the harmonics from the third.

| Written as | Read as |
| --- | --- |
| `S12` | 12 times the SR value |
| `135.2 x CSR` | 135.2 times the CSR value |
| Any other text with a number | An absolute frequency |
| `1-4, 7` in the harmonics cell | Harmonics 1, 2, 3, 4 and 7 |
| A number in bold (`<b>`) in the harmonics cell | The dominant harmonic |
| Any ratio containing ` or ` | Ignored |

Use exactly these forms. `135.2x CSR`, without the space, is read as an absolute frequency, and no error is shown. Avoid six columns for any other table.

## Pub-9/10: gram pages

### The spectrogram table

A table with `outputclass="gram-config"` holds an image, then one setting per row:

| First cell | Second cell |
| --- | --- |
| *(the spectrogram image, spanning both columns)* | |
| `time-start` | `0` |
| `time-end` | `40` |
| `freq-start` | `100` |
| `freq-end` | `300` |

Times are in seconds and frequencies in Hz. They must match the edges of the image, or every reading taken from it will be wrong.

### Marking content for one edition

Use `audience="-trainee"` for anything trainees must not see. In a title, put the separator inside the marked phrase, so that Pub-9 isn't left with a stray colon:

```xml
<title>Gram 12<ph audience="-trainee"> : Vessel Name</ph></title>
```

### Adding a gram

1. Copy an existing gram topic, and replace the image and the four settings.
2. Mark the vessel name as shown above.
3. Mark the link to the analysis page with `audience="-trainee"`, and keep its text as exactly `ANALYSIS`. GramFrame [relies on that word](interactive-features.md#what-gramframe-remembers).
4. [Add a button](guide/links/gram-index-button.md) to `gram-index.dita`. Without a link, the page isn't published. Leave the button text empty; the title is filled in for each edition.
5. Publish **both** editions, then run the tests.

Mark **every** link to an analysis page. A single unmarked link is enough to publish that page in Pub-9.

Check image file names and pictures too. The tests look for marked wording in text files, so they can't see a name inside an image, or one that nobody marked.

## Previewing an edition in Oxygen

Author mode shows both names in the Pub-9/10 title, because filters apply only when publishing. To preview one edition, create a profiling condition set in Oxygen's preferences: tick `-trainee` for Pub-10 or `trainee` for Pub-9. Gram index buttons still show full titles in the editor. The published pages are correct.
