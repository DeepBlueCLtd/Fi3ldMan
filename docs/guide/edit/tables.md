# Work with tables

## Add or remove a row

1. Right-click in a row next to where the change goes.
2. Choose **Insert Rows**, then the number of rows, and **Above** or **Below**. To remove the row, choose **Delete Row(s)**.

![The table menu, with Insert Rows selected](../../images/insert-rows-menu.png)

In Pub-5, don't add or remove **columns** in a signature table. The harmonic calculator [depends on there being six](../../authoring.md#pub-5-signature-tables).

## Fix a cell with extra space

If a cell looks taller than its neighbours, its text is probably inside a paragraph, which adds space above and below. In the Outline, the cell (`entry`) contains a `p`:

![The Outline, showing a paragraph inside a table cell](../../images/outline-paragraph-in-cell.png)

1. Select the `p` in the Outline.
2. Choose **Document > Markup > Delete Element Tags** (`Ctrl+Alt+X`).

This removes the paragraph and keeps its text.
