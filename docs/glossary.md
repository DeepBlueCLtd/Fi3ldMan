# Glossary

## Publications and content

| Term | Meaning |
| --- | --- |
| Pub-5 | The reference manual, organised by country |
| Pub-10 | The full, instructor edition of the spectral analysis training |
| Pub-9 | The trainee edition of Pub-10, with answers removed |
| Edition | One version of a publication, produced by filtering shared source |
| Class | A type of equipment or platform with its own page in Pub-5 |
| Signature | The pattern of frequencies that identifies a class |
| Gram | A spectrogram: a picture of sound, with frequency across and time down |
| LOFAR | Low Frequency Analysis and Recording, the technique behind the grams |
| Harmonic | A whole-number multiple of a base frequency. H3 is three times the base |
| SR | Shaft rate, the base frequency used in signature tables |
| CSR | Corrected shaft rate, an alternative base frequency |
| Protective marking | The sensitivity label at the top and bottom of every page |

## DITA and Oxygen

| Term | Meaning |
| --- | --- |
| DITA | Darwin Information Typing Architecture, an XML standard for technical documentation |
| Topic | One page of content, in a `.dita` file |
| Map | A `.ditamap` file that gathers topics into a publication |
| Profiling | Marking content so that it can be included or excluded |
| `audience` | The profiling attribute Fi3ldMan uses |
| DITAVAL | A file that lists what to include or exclude when publishing |
| `outputclass` | An attribute that gives an element a named style |
| Specialisation | Extending DITA with custom elements. Used only by the legacy content |
| DITA-OT | DITA Open Toolkit, the open-source publishing engine |
| WebHelp Responsive | Oxygen's website output format |
| Publishing template | The folder that customises WebHelp. Here, `template/` |
| `.opt` | The descriptor file of a publishing template |
| `.xpr` | An Oxygen project file, which stores the publishing scenarios |
| Scenario | Saved publishing settings: map, template, filter and output folder |
| XSLT | A language for transforming XML |

## Delivery

| Term | Meaning |
| --- | --- |
| Publish | To generate HTML from DITA with Oxygen. Also, the resulting files |
| Current | The latest publish of a publication, in its `current/` folder |
| Snapshot | A frozen publish, kept as a reference |
| Release | A numbered zip of the publishing template |
| Preview | A temporary copy of the site for one pull request |
| Air-gapped network | The separate network, without internet, that holds the real publications |
| Gateway | The one-way route for files into that network |
