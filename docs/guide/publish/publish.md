# Publish

1. Save every open page.
2. In the DITA Maps Manager, click the spanner icon, **Configure Transformation Scenario(s)**.
3. Tick the scenario for the publication, and no others:

   | Publication | Scenario |
   | --- | --- |
   | Pub-5 | `Fieldman Webhelp 2026` |
   | Pub-10 | `Pub-10 WebHelp Responsive (full)` |
   | Pub-9 | `Pub-9 WebHelp Responsive (redacted)` |

4. Check the [protective marking](protective-marking.md).
5. Click **Apply associated**, and wait for it to finish.
6. Open `index.html` in `site/<publication>/current/`, and check the title, the marking and the pages you changed.

![The DITA Maps Manager toolbar, with the Configure Transformation Scenario button](../../images/configure-scenario.png)

Next time, the red arrow beside the spanner publishes with the same scenario.

After changing Pub-9/10 content, publish **both** editions. There is no need to edit the title or change a filter between them.

For what happens next, including the checks and the website, see [Publishing and release](../../publishing-and-release.md#publish-a-change).
