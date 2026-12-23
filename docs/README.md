# Fi3ldMan system documentation

Fi3ldMan turns structured technical content into interactive web manuals. Authors write in DITA, an XML standard for technical documentation. Oxygen XML Editor converts it to a static website. A shared publishing template adds the Fi3ldMan look, protective markings and interactive analysis tools.

These pages explain how the system works, which technologies it uses, and why it is built this way. They cover all three publications, and say so where they differ.

## The publications

| Publication | What it is | Source |
| --- | --- | --- |
| [Pub-5](https://deepbluecltd.github.io/Fi3ldMan/pub-5/current/index.html) | A reference manual of equipment and its signatures, organised by country | `publications/pub-5/dita/` |
| [Pub-10](https://deepbluecltd.github.io/Fi3ldMan/pub-10/current/index.html) | Spectral analysis training ("Grams"), full edition for instructors | `publications/pub-10/dita/` |
| [Pub-9](https://deepbluecltd.github.io/Fi3ldMan/pub-9/current/index.html) | The same training with the answers removed, for trainees | The Pub-10 source, filtered |

Pub-9 and Pub-10 are therefore two editions of one publication, and these pages often call them "Pub-9/10". See [The publications](publications.md).

> The content in this repository is representative sample data. The real publications are held on a separate network with no internet connection. What the repository delivers to that network is the publishing template.

## How it fits together

```mermaid
flowchart LR
  A["DITA source<br/>publications/"] --> B["Oxygen XML Editor<br/>on an author's PC"]
  T["Publishing template<br/>template/"] --> B
  B --> C["Static HTML<br/>site/, committed"]
  C --> D["Checks and<br/>PR preview"]
  D --> E["GitHub Pages"]
  T --> R["Versioned<br/>release zip"]
  R --> G["Air-gapped network:<br/>real content, same Oxygen version"]
```

Two things leave this repository:

- **The website**, for demonstration and review. It is generated on an author's PC, committed, and copied to GitHub Pages.
- **The template release**, a zip file. It crosses to the air-gapped network, where Oxygen applies it to the real content.

## Where to start

| You are | Read |
| --- | --- |
| A stakeholder who wants to understand the approach | [The publications](publications.md), then [Strategies](strategies.md) |
| New to DITA or Oxygen | [Technologies](technologies.md), with the [Glossary](glossary.md) to hand |
| Writing, editing or publishing content | The [user guide](guide/README.md) for step-by-step instructions, then [Authoring content](authoring.md) for the conventions |
| Changing how pages look or behave | [The publishing template](publishing-template.md) and [Interactive features](interactive-features.md) |
| Publishing, or releasing the template | [Publishing and release](publishing-and-release.md) |
| Maintaining the repository, as a person or an AI assistant | [Maintenance guide](maintenance.md) first |
| Correcting or adding to these pages | [Keeping these pages up to date](updating-docs.md) |

## Repository map

| Folder | Contents |
| --- | --- |
| [`publications/`](../publications) | DITA source for each publication, and scripts that audit it |
| [`template/`](../template) | The publishing template all three publications share |
| [`site/`](../site) | Published output, served as it stands by GitHub Pages |
| [`tests/`](../tests) | Browser tests that run against the published output |
| [`docs/`](.) | These pages |
| [`context-docs/`](../context-docs) | Detailed working notes and decision records |
| [`archive/`](../archive) | Superseded material, kept for reference |
