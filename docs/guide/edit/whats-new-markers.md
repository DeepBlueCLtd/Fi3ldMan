# Remove the "What's New" markers

In Pub-5, a yellow star marks a recent change. When a new edition starts, the old stars need to go. The search pattern for this is in [`clear_yellow_icons.txt`](../../../publications/pub-5/clear_yellow_icons.txt).

1. Record your work in Git, so that you can go back.
2. Open **Find/Replace in Files**, in Oxygen or in Notepad++.
3. Paste the pattern as the text to find, and leave the replacement empty.
4. Turn on **Regular expression**.
5. Limit the search to `*.dita` files in `publications/pub-5/dita`.
6. Click **Find All** and check the results, then **Replace All**.
7. Search again for `Yellow3` and `Yellow4`, and look at what is left.

The last step matters. The pattern leaves a star in place if it has no `id`, or if it has an `align` setting. The stars on the "What's New" page have `align`, so that they stay. Remove any others by hand.
