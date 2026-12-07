<i0-component-readme name="command-palette" tag="ui-command-palette" version="1.3.1">

# command-palette — `ui-command-palette`

| Field | Value |
| --- | --- |
| **Tag** | `ui-command-palette` |
| **Class** | `UICommandPalette` |
| **Version** | 1.3.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-command-palette — the ⌘K palette over a fixed set of commands. Typing narrows the rows in place, one pill glides to the active row under the keys and the pointer, and Enter or a click runs it. It composes UIModal (glass, focus trap, backdrop), UISearchInput, a virtual UICollection of ui-command-item rows on the list motion, ui-empty-state, and this.hotKey('mod+k'). ui-search-palette is the same shell over data it does not hold.

## Installation / Usage

### Basic

```html
<ui-button @button:click=${this.handleOpen}>Commands</ui-button>
<ui-command-palette
  .state.items=${this.state.items}
  .state.open=${this.state.open}
  @command-palette:select=${this.handleSelect}
  @command-palette:close=${this.handleClose}></ui-command-palette>
```

```js
// command-palette:select detail.data is item.
// command-palette:close carries no detail.data. The palette sets its own open false.
// The parent has to set open false too, or the next Commands press is not a change.
static state = {
  open: false,
  picked: '',
  items: [
    {
      label: 'Copy',
      description: 'Copy the address',
      value: 'copy',
      keyboard: 'mod+c',
      group: 'Edit',
    },
    {
      label: 'Switch theme',
      value: 'theme',
      group: 'View',
    },
  ],
};
handleOpen() {
  this.state.open = true;
}
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.item.value;
}
handleClose() {
  this.state.open = false;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Commands. Each is { label, description?, value, keyboard?, icon?, badge?, group?, keywords?, disabled?, separator?, key?, action?, preview? }. preview is { kind?, image?, alt?, title?, description?, meta?: [{ label, value }] }, shown in the preview pane while the row is active; kind is image when there is a picture, else text. A row keys on key, else value. action(item) runs before command-palette:select. The default search matches label and keywords. |
| `open` | boolean | `false` | The palette is open. Setting it true opens it. A close sets the palette's own open false and emits command-palette:close. |
| `query` | string | `''` | The search text. |
| `debounce` | number | `0` | Milliseconds before a typed query applies. 0 applies on the same input. Opening does not wait. |
| `placeholder` | string | `'Type a command or search…'` | The search field's placeholder. |
| `emptyMessage` | string | `'No results found.'` | Shown when the query matches nothing. |
| `hotkey` | string | `'mod+k'` | The shortcut that opens and closes the palette. Every palette bound to a combo answers it, so a second palette on a page takes another combo, or '' to bind nothing and open from code. |
| `label` | string | `'Command palette'` | The dialog's accessible name. |
| `placement` | string | `'center'` | 'center' or 'top', passed to ui-modal as its placement. top hangs the card near the top edge (--command-inset-block-start), so the field stays where it opened while the rows under it grow and shrink. The card stops 1rem short of the bottom edge.<br>Values: `'center'`, `'top'` |
| `backdrop` | string | `''` | The layer behind the palette, passed to ui-modal. '' and 'dim' dim the page. 'clear' draws nothing, so the page stays in view, and a press outside still closes the palette.<br>Values: `'dim'`, `'clear'` |
| `loading` | boolean | `false` | True while the rows are fetched. The field shows its spinner, and the rows on view step back to --command-pending-opacity if the wait runs past --duration-fast. |
| `showPreview` | boolean | `true` | True shows the active row's preview in a pane beside the list or above the field. A row with no preview shows its icon, label and description. False leaves the pane out and lets Space open Quick Look for a row that has a preview. |
| `previewPlacement` | string | `'auto'` | Where the pane sits: beside the list, above the field, or auto, which is beside the list from 56rem of viewport and above the field below it. A side pane widens the palette. The pane is a container, so it never sizes the card.<br>Values: `'auto'`, `'side'`, `'top'` |
| `previewSeen` | boolean | `false` | True once a row on view has had a preview in this open session. The palette writes it, so the pane stays put while the active row moves from a row with a preview to one without. It resets when the session ends. |
| `quickLook` | object | `null` | The open Quick Look, { kind, item, images }, or null. Space opens it for the active row. The palette writes it; a page does not. |
| `expandable` | boolean | `true` | True puts a toggle in the field, shown once two groups are on view, that widens the palette and lays its groups in columns. While expanded it stays, so a query that leaves one group never strands the palette wide. False leaves the toggle out and keeps one column. Expanded rows are not virtual, so a page with a very long list sets it false. |
| `expanded` | boolean | `false` | True lays the groups in columns. It needs expandable. The toggle writes it, and a page may write it too. |
| `columnCount` | number | `1` | How many columns the rows' width fits, 1 to 6, about 16rem each. The palette writes it. |
| `columnsUsed` | number | `1` | How many of those columns the groups on view fill. The palette writes it. |
| `filterFn` | function | `null` | (item, query) → boolean, the keep-test in place of the default search. A row stays only when it answers true. Called with no receiver. |

## Events

| Name | Data |
| --- | --- |
| `command-palette:select` | `item: object` |
| `command-palette:open` |  |
| `command-palette:close` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `open()` |  | Open the palette. An open palette stays as it is. |
| `close()` |  | Close the palette's dialog. A closed palette stays as it is. |
| `listElement()` | `HTMLElement\|null` | The collection that shows the rows now: the column list while expanded, else the virtual one. Null before it is in the DOM. Every read of the live list goes through it. |
| `toggle()` |  | Close the palette when it is open, else open it. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--command-inline-size` | `34rem` | The palette's width. The card is at most 36rem and the viewport less 1rem a side, and the palette never runs past it: on a phone it takes the card's width. The modal body is the one inset around the field and the results. |
| `--command-glass-fill` | `70%` | Share of the glass colour in the palette's fill; the rest shows the blurred page through. The shared popup glass (--popup-glass-alpha) is nearly solid, so the palette sets its own. prefers-reduced-transparency makes the palette opaque (--popup-bg). |
| `--command-inset-block-start` | `clamp(1rem, 15dvh, 8rem)` | With placement top, the room above the card. It becomes the modal's --modal-inset-block-start; unset, the modal's own default holds. The modal centres its card with margin auto, so align-items cannot move it. The property passes through the palette's display: contents box. |
| `--command-pending-opacity` | `0.55` | The rows' opacity while a load runs. The dim waits --duration-fast, so an answer that lands sooner never dims them, and the rows brighten on the lead clock when it lands. |

## Items

Each item is a ui-command-item row: label, an optional description line, value, keyboard (a compact ui-keyboard), icon, badge (a short word or count on a bold mark), group, disabled, separator. Rows with and without a shortcut share one height; a description adds a second line. The default search matches label and keywords, not the description. Put words a user might type into keywords, or pass filterFn.

## Debounce

debounce is milliseconds, default 0. Opening shows the loaded window immediately. That load is the collection, not the timer. After that, typing applies the query on search-input:search, once the user pauses. 0 applies on the same input.

## Stable rows

A query writes filterArg and does not reload. The keyed list keeps every command row whose key stays in the result, including when virtual is on, and creates only the rows that enter. An items change reloads in one write, so a key that returns keeps its node.

## Motion

Results move on the list motion (docs/library/templates/list-motion.md): a row the query drops fades where it stood, the rows that stay slide to their new places, and a row that comes in rises on a short stagger. The table glides to its new height with them. A row the window mounts as the reader scrolls does not replay its intro. prefers-reduced-motion lands every change at once.

## Active pill

One glide pill (docs/library/indicator/glide-pill.md) sits on the active row and glides to the next one under the arrow keys, Home and End, and the pointer. A pointer resting on a row makes it the active row; a touch lights the row it taps before it presses. The pill presses in with a row a pointer holds. The rows clear their own cursor fill while the pill shows, so the pill is the only fill. A new query makes its best match, the first row that can run, the active row, and the results start from the top.

## Enter

Enter runs the active row. The field's submit applies the typed text first, so Enter typed inside the debounce runs the best match of what is in the field, not of the last query applied.

## Escape

The palette is a ui-modal layer. One Escape closes it, from the field with a query in it or from anywhere else in the palette, and the session ends: the query, the active row and Quick Look reset. While Quick Look is open, Escape closes it alone.

## Preview pane

showPreview shows the active row's preview in a pane: a picture, a title, a longer description and detail rows, drawn by ui-command-preview. The pane sits beside the list when the viewport is 56rem wide or more, and above the field below that (previewPlacement). It stays for the whole open session once any row on view has had a preview, so the card does not jump as the arrows move. A row with no preview shows its icon, label and description.

## Quick Look

With showPreview false, Space opens the active row's preview in a modal: a picture in a lightbox, text in a sheet. Space opens it only when the active row has a preview and either the field is empty or the last thing done was moving between rows (an arrow, Home, End, or the pointer resting on one). Typing, a paste or an edit makes Space a space, so a query like pump station keeps its space. While Quick Look is open the palette takes no key: Space, Escape or a press on its backdrop closes Quick Look alone, and focus goes back to the field.

## Columns

With expandable on, a toggle in the field widens the palette and lays the groups out in columns once two groups are on view. The groups fill the columns in list order, and balancedColumns keeps the tallest column as short as it can be. A column holds whole groups, and groups never share a grid row. Up and Down keep the flat list order, walking down a column and on to the top of the next. Left and Right stay with the field's caret, so a query can always be edited. columnCountFor(width, remPixels) gives the column count: about 16rem each, 1 to 6. Both functions are exports of the module. Expanded rows are shown in a second, non-virtual collection.

## Closing

A write of open false ends the session the same way a close does: the query, the active row and Quick Look reset, and command-palette:close is emitted once.

## Building on the palette

UICommandPalette is the shell ui-search-palette extends. A palette built on it overrides these methods and keeps the rest. paletteItems() answers the rows, and every read goes through it. loadItems(request) is the collection's loader; request.signal aborts when a newer load starts. runFilter(item, query) is the keep-test. applyQuery(list) is how a query reaches the collection: the command palette writes filterArg, and the search palette loads again. pickActive() is Enter. activateFirst(indexes) picks the row a new result lights. emptyHidden(), emptyHeading() and emptyHint() draw the block under the field. eventPrefix() is the first half of every event name (search-palette:select). handleQuerySubmit(domEvent) answers search-input:submit and applies the typed text before Enter picks. applyQuery must be idempotent: the state bus runs the query observer again on a microtask after that call. The command palette returns when filterArg is already the query. The search palette returns when searchedQuery is already the query.

## Related

- `ui-search-palette`
- `ui-command-item`
- `ui-modal`
- `ui-collection`
- `ui-search-input`

</i0-component-readme>
