<i0-component-readme name="search-palette" tag="ui-search-palette" version="1.1.1">

# search-palette — `ui-search-palette`

| Field | Value |
| --- | --- |
| **Tag** | `ui-search-palette` |
| **Class** | `UISearchPalette` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-search-palette — a palette over data it does not hold. Each query goes to search(query, { signal }), and the rows it answers fill the list: a newer query aborts the search still running, and an older answer never shows. It is ui-command-palette's shell (UIModal glass, UISearchInput, a virtual UICollection of ui-command-item rows, the gliding active pill), with the collection's loader driven by the query instead of a filter over fixed commands.

## Installation / Usage

### Basic

```html
<ui-button @button:click=${this.handleOpen}>Search people</ui-button>
<ui-search-palette
  .state=${this.state.people}
  .state.open=${this.state.open}
  @search-palette:select=${this.handleSelect}
  @search-palette:close=${this.handleClose}></ui-search-palette>
```

```js
// search-palette:select detail.data is item, the row picked.
// search-palette:close carries no detail.data. The parent sets open false too.
static state = {
  open: false,
  picked: '',
  // search rides inside a .state object: a bare .state.search binding would call it.
  people: {
    search: null,
    placeholder: 'Find a person…',
  },
};
onConnect() {
  super.onConnect();
  // search is called with no receiver, so one stored forwarder carries it to findPeople.
  this.state.people.search = (query, options) => {
    return this.findPeople(query, options);
  };
}
// The API answers rows: { label, description, value }, value being the person's id.
async findPeople(query, { signal }) {
  const response = await fetch(`/api/people?q=${encodeURIComponent(query)}`, { signal });
  return response.json();
}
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
| `search` | function | `null` | async (query, { signal }) → rows, or { items: rows }. Called with no receiver. Rows are ui-command-item rows { label, description?, value, icon?, badge?, group?, disabled? }, and value is the row's stable id. A newer query aborts signal. |
| `minQuery` | number | `1` | The shortest query that searches, after trimming. A shorter one answers no rows and shows nothing under the field. 0 searches as the palette opens, with an empty query. |
| `results` | array | `[]` | The rows the last search answered. The palette writes them; read them, do not set them.<br>`label` string — The row label.<br>`description?` string — A second line. A search does not match it.<br>`badge?` string — A short word or count after the label.<br>`value?` string — The value a pick writes.<br>`keyboard?` string — The shortcut, shown as text.<br>`group?` string — The group the row belongs to.<br>`icon?` string — The lead glyph.<br>`disabled?` boolean — True leaves the row out of a pick.<br>`separator?` boolean — True draws a rule instead of a row.<br>`aria?` object — Screen-reader attributes for the row. label names it. |
| `loading` | boolean | `false` | True while a search runs. The palette writes it: the field spins, and the rows on view dim when the wait runs past --duration-fast. |
| `error` | string | `''` | The failed search's own message, or '' while none has failed. The palette writes it; the next query clears it. |
| `errorMessage` | string | `'Search failed.'` | The heading a failed search shows, with error on the line under it. |
| `open` | boolean | `false` | The palette is open. Setting it true opens it. A close sets the palette's own open false, clears the query and the results, and emits search-palette:close. |
| `query` | string | `''` | The applied search text. |
| `debounce` | number | `200` | Milliseconds after typing stops before the query searches. Enter searches the typed text at once. |
| `placeholder` | string | `'Search…'` | The search field's placeholder. |
| `emptyMessage` | string | `'No results found.'` | Shown when a search answers no rows. |
| `label` | string | `'Search'` | The dialog's accessible name. |
| `hotkey` | string | `'/'` | The key that opens and closes the palette. A bare key never fires while focus is in a field. Every palette bound to a key answers it, so a second palette on a page takes another key, or '' to bind nothing and open from code. |
| `backdrop` | string | `''` | The layer behind the palette: '' and 'dim' dim the page, 'clear' draws nothing and a press outside still closes it.<br>Values: `'dim'`, `'clear'` |
| `placement` | string | `'top'` | 'top' or 'center'. top hangs the card near the top edge (--command-inset-block-start), so the field holds still while results come and go under it.<br>Values: `'top'`, `'center'` |
| `showPreview` | boolean | `true` | True shows the active row's preview in a pane beside the list or above the field. A row with no preview shows its icon, label and description. False leaves the pane out and lets Space open Quick Look for a row that has a preview. |
| `previewPlacement` | string | `'auto'` | Where the pane sits: beside the list, above the field, or auto, which is beside the list from 56rem of viewport and above the field below it. A side pane widens the palette. The pane is a container, so it never sizes the card.<br>Values: `'auto'`, `'side'`, `'top'` |
| `previewSeen` | boolean | `false` | True once a row on view has had a preview in this open session. The palette writes it, so the pane stays put while the active row moves from a row with a preview to one without. It resets when the session ends. |
| `quickLook` | object | `null` | The open Quick Look, { kind, item, images }, or null. Space opens it for the active row. The palette writes it; a page does not. |
| `expandable` | boolean | `true` | True puts a toggle in the field, shown once two groups are on view, that widens the palette and lays its groups in columns. While expanded it stays, so a query that leaves one group never strands the palette wide. False leaves the toggle out and keeps one column. Expanded rows are not virtual, so a page with a very long list sets it false. |
| `expanded` | boolean | `false` | True lays the groups in columns. It needs expandable. The toggle writes it, and a page may write it too. |
| `columnCount` | number | `1` | How many columns the rows' width fits, 1 to 6, about 16rem each. The palette writes it. |
| `columnsUsed` | number | `1` | How many of those columns the groups on view fill. The palette writes it. |

## Events

| Name | Data |
| --- | --- |
| `search-palette:select` | `item: object` |
| `search-palette:open` |  |
| `search-palette:close` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `loadItems(request?)` | `Promise` | The collection's loader. A closed palette, or a query too short to search, answers no rows. An aborted signal is an older query: its rows never show, and the promise resolves null.<br>`request?` object — The collection engine's request. Its signal aborts when a newer load starts. |
| `runFilter()` | `boolean` | The search already chose the rows, so the query hides none of them. Always true. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--command-inline-size` | `34rem` | The palette's width, capped by the card (36rem, and the viewport less 1rem a side). |
| `--command-glass-fill` | `70%` | Share of the glass colour in the palette's fill; the rest shows the blurred page through. |
| `--command-pending-opacity` | `0.55` | How far the rows on view dim while a search runs past --duration-fast. |
| `--command-inset-block-start` | `clamp(1rem, 15dvh, 8rem)` | With placement top, the room above the card. The card stops 1rem short of the bottom edge. |

## Search

search(query, { signal }) answers rows: an array, or an object holding them in items, sync or async. The query is trimmed. Each row is a ui-command-item row, and its value is its stable id: the list keys rows by value, so a row two answers share stays the same node and slides to its new place, a row that leaves fades where it stood, and a new row rises in. The pill glides to the first row, the best match.

## Older answers

Each query reloads the palette's collection. That reload aborts the signal of the search still running, so a fetch given the signal stops. An answer to an older query is dropped even when the search ignores the signal. The rows on view stay until the new answer lands; a wait longer than --duration-fast dims them, and the field spins.

## Failure

A search that throws or rejects clears the rows and shows errorMessage, with its own message under it. Enter searches the same query again, and the next query clears the failure.

## Enter

Enter searches the typed text at once, without waiting for debounce. Pressed while a search runs, it waits for that search and runs its first row. Typing again drops the wait. After a failure, Enter searches again. applyQuery writes a search only when searchedQuery differs from the query, so the observer's second run changes nothing.

## Before a query

Only an open palette searches: mounting and closing never call search. A close clears the results, even when the query was already empty, and a search still running as the palette closes never lands. A query shorter than minQuery answers no rows and shows nothing under the field, so the palette is the field alone until the first answer lands. minQuery 0 searches as the palette opens, with an empty query, for recent or suggested rows.

## Columns

With expandable on, a toggle in the field widens the palette and lays the groups out in columns once two groups are on view. The groups fill the columns in list order, and balancedColumns keeps the tallest column as short as it can be. A column holds whole groups, and groups never share a grid row. Up and Down keep the flat list order, walking down a column and on to the top of the next. Left and Right stay with the field's caret, so a query can always be edited. columnCountFor(width, remPixels) gives the column count: about 16rem each, 1 to 6. Both functions are exports of the command-palette module. Expanded rows are shown in a second, non-virtual collection.

## Related

- `ui-command-palette`
- `ui-command-item`
- `ui-search-input`
- `ui-collection`
- `ui-modal`

</i0-component-readme>
