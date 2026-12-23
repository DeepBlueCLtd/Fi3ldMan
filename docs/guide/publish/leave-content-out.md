# Leave content out of an export

Pub-5 can be exported without content that one audience shouldn't see. You tag the content once, then exclude the tag when publishing. The sample tag is `-france`: the minus sign means "not for this audience".

Pub-9/10 uses the same mechanism to withhold answers from trainees. Its scenarios already apply the filter, so these steps are for Pub-5.

## Tag the content

1. Click in the content, then select the whole element in the Outline. For a table row, select `row`, not a cell.
2. Right-click it, and choose **Edit Profiling Attributes**.
3. Under **Audience**, tick the tag, and click **OK**.
4. Save the page.

![The menu for a table row, with Edit Profiling Attributes selected](../../images/profile-row-menu.png)

![The Edit Profiling Attributes window, with the -france tag ticked](../../images/profile-values.png)

The available tags are listed in `countryFilters.ditamap`. To add one, copy the `subjectdef` that holds `-france`, change its `keys` value, then close and reopen Oxygen.

## Publish without it

Use a copy of the scenario, so that the filter can't be left on by mistake.

1. In the scenario list, select `Fieldman Webhelp 2026` and click **Duplicate**. Give the copy a name that says who it is for.
2. On the **Filters** tab, choose **Exclude from output all elements with any of the following profiling attributes**.
3. Click **+**, and add the attribute `audience` with the value `-france`.
4. On the **Parameters** tab, set the [protective marking](protective-marking.md) for this audience.
5. On the **Output** tab, choose a new folder. Otherwise the export replaces `site/pub-5/current/`.
6. Set the [edition title](edition-title.md), if this export needs a different one.
7. Publish with the copy.

![The Filters tab, excluding audience -france](../../images/filter-exclude.png)

## Check the result

**Don't assume that the filter caught everything.** It removes only what was tagged. Before sharing the export:

- Search the output folder for names and terms that shouldn't be there.
- Look for pages that should be missing. A page is left out only when no remaining link leads to it.
- Look at pictures and file names. A text search can't see inside a picture.

Afterwards, change the title back. Don't commit the export.
