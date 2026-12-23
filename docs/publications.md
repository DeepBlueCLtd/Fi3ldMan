# The publications

Three publications share one template, one publishing tool and one deployment route. They differ in content, in how readers use them, and in how filtering is applied.

## Side by side

| | Pub-5 | Pub-9 and Pub-10 |
| --- | --- | --- |
| Purpose | Look up equipment and match observed frequencies | Practise reading spectrograms |
| Size in this repository | 96 topics, 99 published pages | Pub-10 has 12 published pages, Pub-9 has 10 |
| Organised by | Country, then equipment class | Gram number |
| Interactive tool | Harmonic calculator, sortable tables | GramFrame spectrogram viewer |
| Editions | One. Tagged content can be [left out of an export](guide/publish/leave-content-out.md) | Two, produced by a filter on `audience` |
| Oxygen project | `DITA_project_pub5.xpr` | `DITA_project_pub10.xpr` |
| Publishing scenarios | `Fieldman Webhelp 2026` | `Pub-10 WebHelp Responsive (full)` and `Pub-9 WebHelp Responsive (redacted)` |
| Published to | `site/pub-5/current/` | `site/pub-10/current/` and `site/pub-9/current/` |
| Earlier versions kept | Yes, one for each Oxygen version | No |

## Pub-5: the reference manual

Pub-5 has a landing page of tiles. The full-width "Regions" tile leads to a clickable map, then to a page for each country, and on to pages for each equipment class. Supporting pages cover abbreviations, a contents index and shared components.

A class page typically holds a properties table, a signature table of frequencies, notes, pictures and links to related pages. The signature table is what the [harmonic calculator](interactive-features.md#harmonic-calculator) works from.

One page, `QuickLinksData/StyleSamples.dita`, shows every Fi3ldMan style in one place. It exists for visual checking and isn't part of the manual.

## Pub-9 and Pub-10: one source, two editions

Each gram page shows a spectrogram that the reader can measure on screen, a question table, and links to related pages. Pub-10 also names the vessel in each title and links to a worked analysis page. Pub-9 has neither.

Both come from the same files. Content for one edition only carries an `audience` value, and each publishing scenario excludes the value it must not show:

| `audience` value | Meaning | Pub-10 | Pub-9 |
| --- | --- | --- | --- |
| (none) | Everyone | Shown | Shown |
| `-trainee` | Withheld from trainees | Shown | **Removed** |
| `trainee` | For trainees only | **Removed** | Shown |

The publication title uses the same mechanism, so the file never needs editing to switch edition:

```xml
<title>Field Manual <ph audience="-trainee">Pub-10</ph><ph audience="trainee">Pub-9</ph> Mar 2025</title>
```

The analysis pages aren't listed in the map. They are published because gram pages link to them. When the filter removes those links, Oxygen has no route to the pages and leaves them out of Pub-9 altogether.

## What they have in common

- The same [publishing template](publishing-template.md), with no variant for either publication.
- A protective marking at the top and bottom of every page. The default text, `COMMERCIALLY SENSITIVE`, can be changed for each export.
- Output that is plain files: it can be served by any web server, with no database or server-side code.
- The same checks before release, plus some specific to each.

## Older material

- **Pub-5 snapshots.** `site/pub-5/oxygen-25/`, `oxygen-26/` and `oxygen-28/` are frozen copies, one for each Oxygen version. They are the reference for comparing a new publish. See [`site/pub-5/README.md`](../site/pub-5/README.md).
- **Legacy regions.** An earlier version of the Pub-5 content that extended DITA with custom elements. It is no longer developed. [Strategies](strategies.md#use-standard-dita) explains why.
- **Mockups.** Hand-built prototypes from before Pub-9/10 were in DITA, and experiments with dynamic tables.
