# Colour text

Colour comes from a named style in the `outputclass` attribute, not from a font setting.

## A whole element

Use this for a list item, a table cell or a row.

1. Click in the element.
2. In the Outline, right-click the element and choose **Edit Attributes** (`Alt+Enter`).
3. Set **Name** to `outputclass`, and **Value** to a colour from the table below.
4. Click **OK**.

![The Edit Attributes window, setting outputclass to colorRed on a list item](../../images/edit-outputclass.png)

## A few words

The words first need an element of their own, to hold the colour.

1. Select the words.
2. Choose **Document > Markup > Surround with Tags** (`Ctrl+E`).
3. Choose `ph`, short for phrase. After the first time, the menu offers **Surround with 'ph'** directly.
4. Set `outputclass` on the new `ph`, as above.

![The Document menu, with Markup and Surround with 'ph' selected](../../images/surround-with-ph.png)

If the words are already bold, set `outputclass` on the `b` element instead. To colour a link, see [Colour a link](../links/colour-link.md).

## Colours

| For | Styles |
| --- | --- |
| Text | `colorBlue`, `colorDarkBlue`, `colorLightBlue`, `colorDarkBrown`, `colorGray`, `colorOrange`, `colorPink`, `colorRed` |
| Background of a cell or row | `bkBlue`, `bkDarkGray`, `bkLightGray`, `bkGreen`, `bkRed`, `bkYellow` |

Type them exactly, including the capitals and the American spelling of "Gray". A misspelt name isn't reported, and has no effect. Other styles are listed in [Named styles](../../authoring.md#named-styles).
