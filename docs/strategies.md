# Strategies

These are the main decisions behind Fi3ldMan, with the reason for each and what it costs. Most follow from three facts:

- The real publications live on an **air-gapped network**: no internet, and files pass one way, inwards.
- Different readers must see **different content**, and leaving something in by mistake is a serious error.
- The system must be maintainable by **a small team**, over many years and several Oxygen versions.

## Content

### Keep one source for each publication

Pub-9 and Pub-10 are published from the same files. The alternative, two copies, would need every correction made twice and would drift apart.

**Cost:** a mistake in marking could reveal an answer in Pub-9. Tests guard against this by searching every published text file for withheld wording. They can't detect sensitive content that nobody marked.

### Exclude, rather than include

Content is visible to everyone unless it is marked. Authors mark only the exceptions, which keeps the source readable. It also means that forgetting a mark reveals content, so new Pub-10 material needs a check in Pub-9 before release.

### Use standard DITA

An early version extended DITA with custom elements for countries, classes and propulsion. It was precise but harder to write, and it tied the content to custom definitions. The active publications use standard DITA, with named styles where a table or link needs special treatment. The old version is kept in [`publications/legacy-regions/`](../publications/legacy-regions).

**Cost:** nothing in the format enforces the structure of a signature table. The harmonic calculator has to interpret text written by people.

## Publishing

### Stay close to standard Oxygen

The template adds to Oxygen's output and changes as little of it as possible. It never refers to Oxygen's own files by name.

This was learned the hard way. The 2024 template listed Oxygen's stylesheets and scripts by name. Oxygen 28 renamed them, and every page lost its styling even though the HTML was correct. The template was rebuilt so that a future rename shouldn't matter.

### Share one template

Pub-5, Pub-9 and Pub-10 use the same template with no variants. Pub-10 once had its own copy, which fell behind and kept faults already fixed elsewhere.

**Cost:** Pub-5 pages load the spectrogram viewer and don't use it. That is one unused file, against a second template to keep in step.

### Produce static files

The output has no server-side code, database or login. It works on GitHub Pages, on an internal web server or from a folder, and it can be archived as it stands.

**Cost:** search and tools are limited to what a browser can do. Access control has to come from wherever the files are hosted.

### Commit the published output

Oxygen is licensed desktop software and doesn't run in the GitHub workflows. An author publishes on their own PC and commits the result. What was reviewed is exactly what is served.

**Cost:** the repository is large, and a change to source or template isn't live until somebody republishes. The PR preview says so when a change has no published output to show.

## Assurance

### Test the result in a browser

The Oxygen 28 failure left the HTML unchanged, so comparing files wouldn't have found it. The tests load pages in a real browser and check the styles, files and tools as the reader gets them.

### Test only what Fi3ldMan owns

The tests don't check Oxygen's own fonts or layout. If Oxygen restyles something, the tests stay green. A failure should mean that Fi3ldMan broke something.

### Keep a snapshot for each Oxygen version

Pub-5 keeps one frozen publish per Oxygen version. An upgrade can be compared with a known reference. Pub-9/10 don't have snapshots yet.

## Delivery

### Number every template release

Each release has a version number, and the number says whether the air-gapped network needs to act. The version is stamped into every publish made from a release, so any copy of a manual can be traced to the template that made it.

### Make the transfer check itself

Nobody on the far side can ask a question and get a quick answer. The transfer package carries checksums, a script to verify them and written instructions, with a fallback where scripts aren't allowed.

### Put per-export choices in settings

The marking's text and colour are publishing parameters. Changing them on the air-gapped network is a local setting. Changing the template would need a new transfer.

## Known limits

- **No automated checks on the air-gapped network.** The tests run only on the development side. The far side uses a [manual checklist](publishing-and-release.md#air-gapped-network).
- **Tests run on request.** They aren't part of the GitHub workflows, so they protect a release only if someone runs them.
- **Filtering by country is barely used in the sample.** Pub-5 can [leave tagged content out of an export](guide/publish/leave-content-out.md), but only one table row here is tagged, and no test covers it. A filtered export needs careful checking by hand. The filter file `project.ditaval` isn't used by this method.
- **Search is basic.** Frequency-range and faceted search have been discussed but not built.
