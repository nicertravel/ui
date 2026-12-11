## Product patterns

Compose these from the kit; each preview card shows the component they name.

### Forms

- A field's label sits on its top border (`TextInput` with `label`), never as a caption above it. A labelled field has no placeholder: the example goes in the label.
- A button in the same row as a field is the field's height: `size="m"` (40px), never `s`.
- Short fields go two to a row in a two-column grid that becomes one column below 640px; an address takes a row per line; notes are a `TextArea`.
- Errors are a `FieldError` under the field: its icon and one line.
- Dates are `DateInputV2` with `CalendarV2`, typed or picked; times are `TimeInput`; money is `PriceInput`; phones are `PhoneInput`.

### Overlays

- Details and forms open in a `DetailDrawer` (640px from the right, full screen on a phone), with their actions pinned in its footer. One drawer at a time.
- A short confirmation is a `Modal` (400px, one column) or a `Dialog`. A modal opened from another stacks on top; its X returns to the one below.
- The X sits top right beside the title. Every action sits in the bottom bar; when two share it they split it in half. In an edit dialog, Delete takes Cancel's place, since the X already closes.
- Deleting asks "Delete this trip?", ends with "This action cannot be undone." and confirms with a destructive "Delete permanently".
- Menus: `Actions` for the three-dot menu of a row or a card, `Dropdown` for a list under a button.

### Feedback

- Loading never empties the page: the layout stays and its blocks show as skeletons. A button that waits shows `state="loading"`; a spinner replaces an icon, never the text.
- Anything done is visible at once; an error puts it back and says why.
- A toast confirms what just happened, raised through `StatusContext`, with Undo when it can be undone.
- A view, tab or card with nothing to show is an `EmptyState`: icon, title, one line and at most one action. An empty sub-list inside a row shows nothing.
- A hint on hover is a `Tooltip`, never a native `title`.

### Lists and tables

- Tables are `.ui-table`: a header row, 64px rows, 5 rows per page with a `Paginator` in the footer, sortable columns and no row hover.
- Statuses are a `Tag`: `positive` done, `warning` in progress, `negative` failed, `default` waiting, `disabled` cancelled or expired.
- A compact card's photo or segment chip is flush with the card's top and left edges, as tall as its row, and square.

### Layout

- The apps' left rail is `SideNav`: 72px, widening over the page on hover, the active page marked by a 2px bar on its right edge.
- A share button lives only inside an item's own detail, never in a page toolbar.
- A page's actions sit at its top; Save and Discard sit right of the tabs. A multi-select's actions float in a pill at the bottom, like the paginator.
- On a phone a lone state (loading, empty, error) is centred in the visible screen.
