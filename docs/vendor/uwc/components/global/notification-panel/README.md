<i0-component-readme name="notification-panel" tag="ui-notification-panel" version="2.2.2">

# notification-panel — `ui-notification-panel`

| Field | Value |
| --- | --- |
| **Tag** | `ui-notification-panel` |
| **Class** | `UINotificationPanel` |
| **Version** | 2.2.2 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-notification-panel — history pane for notifications. Composes ui-drawer (dragToClose, floor variant). The sheet is the top layer. This panel does not add a second popover. showFilter adds an All and Unread choice, showKindFilter adds a multi-select kind filter at its end (a search, A to Z), and the actions slot puts a host's own controls in the sheet header.

## Installation / Usage

### Open

```html
<button type="button" @click=${this.handleOpen}>Open</button>
<ui-notification-panel
  .state.open=${this.state.open}
  .state.heading=${'Notifications'}
  .state.items=${this.state.items}
  @notification-panel:close=${this.handleClose}></ui-notification-panel>
```

```js
// notification-panel:close detail.data is open.
static state = {
  open: false,
  items: [
    {
      id: 'note-1',
      itemId: 'note-1',
      heading: 'Quote',
      message: 'The yard is open.',
    },
  ],
};
handleOpen() {
  this.state.open = true;
}
handleClose() {
  this.state.open = false;
}
```

## Examples

### Clear

```html
<ui-notification-panel
  .state.items=${this.state.items}
  .state.showClear=${true}
  @notification-panel:clear=${this.handleClear}></ui-notification-panel>
```

```js
// notification-panel:clear detail.data is empty.
static state = {
  items: [
    {
      id: 'note-1',
      itemId: 'note-1',
      heading: 'Quote',
      message: 'The yard is open.',
    },
  ],
  seen: false,
};
handleClear() {
  const items = this.state.items;
  const count = items.length;
  for (let index = 0; index < count; index += 1) {
    items[index].seen = true;
  }
  this.state.seen = true;
}
```

### Unread filter and header actions

```html
<ui-notification-panel
  .state.items=${this.state.items}
  .state.showFilter=${true}
  @notification-panel:filter=${this.handleFilter}>
  <ui-icon-button
    slot="actions"
    .state.icon=${'settings'}
    .state.tooltip=${'Notification settings'}
    .state.variant=${'ghost'}
    .state.size=${'sm'}
    .state.circle=${true}></ui-icon-button>
</ui-notification-panel>
```

```js
// notification-panel:filter detail.data is value.
static state = {
  items: [
    {
      id: 'note-1',
      itemId: 'note-1',
      heading: 'Quote',
      message: 'The yard is open.',
      seen: false,
      readToggle: true,
    },
  ],
  filter: 'all',
};
handleFilter(domEvent) {
  this.state.filter = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | The history. Each is { id, itemId, heading, message, itemType, seen }, and a row also takes createdAt, timeLabel, readToggle, copy and progress (ui-notification-center-item). The search keeps a row whose heading or message contains query.<br>`id` string — The row key in the list.<br>`itemId` string — The id on notification:activate and notification:remove.<br>`heading` string — The title line. The search matches it.<br>`message` string — The line under the title. The search matches it.<br>`itemType` string — Paints the row accent. success and danger are the named accents. Anything else uses the default accent.<br>`seen` boolean — False marks the row unseen. The Unread filter keeps it.<br>`createdAt?` number — When the row landed, in epoch ms. 0 paints no time.<br>`timeLabel?` string — The host's own short time words. They win over the words createdAt derives.<br>`readToggle?` boolean — Shows the read toggle first among the row actions.<br>`copy?` boolean — Shows the copy icon on the row. It copies the heading and the message.<br>`progress?` object — { value, max, label }: a bar under the message while something runs. value that is not a number sweeps. |
| `open` | boolean | `false` | True shows the sheet. open() writes it true and close() writes it false. The sheet writes it false when it closes and emits notification-panel:close with open. |
| `heading` | string | `'Notifications'` | The sheet title. |
| `query` | string | `''` | The search text. The field writes it. A page may set it. |
| `filter` | string | `'all'` | all keeps every row. unseen keeps the rows whose seen is not true. The choice writes it and emits notification-panel:filter. A page may set it. |
| `dragToClose` | boolean | `true` | The sheet can be dragged closed. |
| `variant` | string | `'floor'` | The sheet: panel, floor, page or plain. panel is frosted, floor lets the pieces paint themselves, page fills the view, and plain sits flush on its wall. Anything else is panel.<br>Values: `'panel'`, `'floor'`, `'page'`, `'plain'` |
| `showSearch` | boolean | `true` | True shows the search field. |
| `showFilter` | boolean | `false` | True shows the All and Unread choice under the search. |
| `showKindFilter` | boolean | `false` | True adds a multi-select menu at the end of the read filter's line, with a search field, that keeps the rows of the picked kinds. A row's kind is its kind, else its itemType when that is not default. Picks work with the read filter and the search. A row of the default type has no kind, so it shows only while no kind is picked. |
| `kinds` | Array<object> | `[]` | Kinds a page names, in the order it wants. A kind a row carries and this list leaves out joins the list. Empty takes every kind from the rows.<br>`value` string — The kind. It matches a row's kind.<br>`label?` string — The name in the menu. Blank reads the value as words: new-quote is New quote.<br>`icon?` string — A glyph beside the name. |
| `kindValues` | Array<string> | `[]` | The kinds picked. Empty keeps every kind. A page may write it, and a pick in the menu writes it and emits notification-panel:kind-change. |
| `kindItems` | Array<object> | `[]` | The menu's rows, written by the panel from kinds and the rows. A page does not set it. |
| `kindMenu` | Record<string, unknown> | `{ selection: 'multiple', filter: true, sort: 'label', showToggleAll: true, showClearAll: true, maxSelectedLabels: 1, size: 'sm' }` | State for the kind menu, passed on to the ui-menu. A page changes its size or its sort here. |
| `words` | object | `{}` | The names the kind filter paints, key by key over the defaults: kindsLabel (Filter by kind), kindsPlaceholder (All kinds), kindsSearch (Search kinds), kindsSelected ({0} kinds) and kindsEmpty (No kinds yet).<br>`kindsLabel?` string — The menu's accessible name.<br>`kindsPlaceholder?` string — The trigger words while no kind is picked.<br>`kindsSearch?` string — The menu's search field placeholder.<br>`kindsSelected?` string — The trigger words once several kinds are picked, with {0} for the count.<br>`kindsEmpty?` string — The words when the list has no kinds. |
| `showClear` | boolean | `false` | True shows the mark-read button. A press emits notification-panel:clear and does not change the rows. |
| `showDelete` | boolean | `true` | True shows the clear-all button. A press emits notification-panel:delete and does not change the rows. |
| `searchState` | Record<string, unknown> | `{ value: '', placeholder: 'Search notifications', size: 'sm' }` | State for the search field, passed on unchanged to the ui-search-input. The field writes value as the query changes. |
| `filterGroup` | Record<string, unknown> | `{ items: [{ value: 'all', label: 'All' }, { value: 'unseen', label: 'Unread' }], value: 'all', size: 'sm', aria: { label: 'Show notifications' } }` | State for the filter, passed on unchanged to the ui-toggle-group. A host replaces it whole to rename the choices. value follows filter. |
| `clearButton` | Record<string, unknown> | `{ icon: 'check-check', tooltip: 'Mark all as read', variant: 'ghost', size: 'sm', tone: 'neutral', circle: true }` | State for the mark-read button, passed on unchanged to the ui-icon-button. |
| `deleteButton` | Record<string, unknown> | `{ icon: 'list-x', tooltip: 'Clear all', variant: 'ghost', size: 'sm', tone: 'neutral', circle: true }` | State for the clear-all button, passed on unchanged to the ui-icon-button. |
| `closeButton` | object | `{ label: 'Close notifications', size: 'sm' }` | The sheet close control. label is its name.<br>`label` string — The accessible name of the close control, handed to the ui-drawer as closeLabel. |
| `emptyInbox` | Record<string, unknown> | `{ heading: 'No notifications', hint: 'New activity will land here.' }` | The empty history, passed on unchanged to the ui-empty-state. Shown when items is empty. |
| `emptyFilter` | Record<string, unknown> | `{ heading: 'No matches', hint: 'Try a different search.' }` | State for the ui-empty-state, passed on unchanged. Shown when items has rows and the query keeps none. |
| `emptyUnseen` | Record<string, unknown> | `{ heading: 'All caught up', hint: 'No unread notifications.' }` | State for the ui-empty-state, passed on unchanged. Shown when the filter is unseen, the query is blank, and every row is seen. |
| `scrollArea` | Record<string, unknown> | `{ maxHeight: 'calc(100dvh - 10rem)', orientation: 'vertical' }` | State for the list scroller, passed on unchanged to the ui-scroll-area. |

## Slots

| Name | Description |
| --- | --- |
| `actions` | A host's own controls in the sheet header, before the mark-read and clear-all buttons. |

## Events

| Name | Data |
| --- | --- |
| `notification-panel:open` | `open: boolean` |
| `notification-panel:close` | `open: boolean` |
| `notification-panel:clear` |  |
| `notification-panel:delete` |  |
| `notification-panel:filter` | `value: string` |
| `notification-panel:kind-change` | `values: Array<string>` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `open()` |  | Open the panel and emit notification-panel:open. An open panel stays as it is. |
| `close()` |  | Close the panel and emit notification-panel:close. A closed panel stays as it is. |

## Kind filter

showKindFilter adds a menu at the end of the read filter's line. Its rows are the kinds of the notifications: the ones kinds names first, then any a row carries that the list leaves out. A row's kind is its own kind, else its itemType when that is not default, so a row of the default type has no kind and shows only while none is picked. The menu has a search field, Select all and Clear all, and its trigger reads All kinds, the one kind picked, or a count. A pick filters the list, together with the read filter and the search, and emits notification-panel:kind-change with the picked values. The panel keeps kindItems up to date as the rows change and writes nothing while the kinds stay the same. Rows can take a kind from ui-notification-center-item's kind.

</i0-component-readme>
