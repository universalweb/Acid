<i0-component-readme name="pick-list" tag="ui-pick-list" version="1.2.3">

# pick-list — `ui-pick-list`

| Field | Value |
| --- | --- |
| **Tag** | `ui-pick-list` |
| **Class** | `UIPickList` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Two lists. Move rows from Available to Selected with the transfer buttons, a per-row arrow, or a drag. Dropping on the other pane inserts at the mark; dragging within a pane reorders it. A pane with a sort comparator stays sorted: a drop anywhere lights the whole pane and sorts the row in. Escape or a cancelled pointer puts the row back.

## Installation / Usage

### Two panes

```html
<ui-pick-list
  .state.items=${this.state.available}
  .state.target=${this.state.chosen}
  .state.moveButtons=${true}
  .state.reorderTarget=${true}
  @pick-list:change=${this.handleChange}></ui-pick-list>
```

```js
// pick-list:change detail.data is items, target.
// pick-list:add and pick-list:remove detail.data is items, item.
// pick-list:reorder detail.data is pane, items, target, from, to, count.
static state = {
  available: [
    {
      id: 'eth',
      label: 'Ethereum',
    },
  ],
  chosen: [
    {
      id: 'viat',
      label: 'Viat',
    },
  ],
};
handleChange(domEvent) {
  this.state.available = domEvent.detail.data.items;
  this.state.chosen = domEvent.detail.data.target;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Source pane rows. Each row is { id, value, label, selected, disabled }.<br>`id?` string — Row id. Empty falls through to the value, then the label.<br>`value?` string — A name kept when the id is empty.<br>`label?` string — The row text.<br>`selected?` boolean — The row is selected.<br>`disabled?` boolean — The row cannot be moved. |
| `target` | array | `[]` | Target pane rows. Same shape as items.<br>`id?` string — Row id. Empty falls through to the value, then the label.<br>`value?` string — A name kept when the id is empty.<br>`label?` string — The row text.<br>`selected?` boolean — The row is selected.<br>`disabled?` boolean — The row cannot be moved. |
| `sourceHeading` | string | `Available` | Heading above the source pane. Move-button labels use it as the destination name. |
| `targetHeading` | string | `Selected` | Heading above the target pane. |
| `reorderTarget` | boolean | `true` | Shows the target up/down/top/bottom buttons and allows a same-pane drop to reorder that pane. |
| `reorderSource` | boolean | `true` | Allows a same-pane drop to reorder the source pane. |
| `sourceSort` | string\|function\|null | `null` | label keeps the source pane sorted by its row text: every arrival is sorted in, and the pane never reorders by drag. A function (left, right) => number does the same from JS. compareByLabel is that function, exported. A template cannot pass a bare function, because a function in a binding is called. null, and any other word, keeps the given order. |
| `targetSort` | string\|function\|null | `null` | Same as sourceSort, for the target pane. A sorted target also leaves the reorder buttons out. |
| `moveButtons` | boolean | `false` | Each row gets an arrow that moves that one row to the other pane, appended. Off by default. |
| `name` | string | `''` | Form name. One entry per Selected row, in order. A row's name is its id, else its value, else its label. |
| `required` | boolean | `false` | Empty fails with Please select at least one item. The check focuses Available. |
| `disabled` | boolean | `false` | Transfers, reordering and drags are ignored. A disabled fieldset does the same. The face dims and is inert, and nothing submits. A write to the value still lays the rows out. |

## Events

| Name | Data |
| --- | --- |
| `pick-list:add` | `items: array, item: object` |
| `pick-list:remove` | `items: array, item: object` |
| `pick-list:reorder` | `pane: string, items: array, target: array, from: number, to: number, count: number` |
| `pick-list:change` | `items: array, target: array` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--pick-list-row-gap` | `var(--space-3, 0.5rem)` | Space between rows in each pane. The static-list step of the spacing standard: persistent selections must read as separate rows. |
| `--pick-list-icon-size` | `1.12em` | Glyph size inside a row's drag grip. An em of the grip, not a rem icon step. The transfer, reorder and row arrows are ui-icon-button and follow its size steps. |
| `--pick-list-move-rotate` | `0deg` | Rotation inherited by the per-row arrow. The stacked container sets 90deg. |

## Transfer

addSelected, removeSelected, addAll, removeAll, a per-row arrow, and a cross-pane drop all call transfer(fromKey, toKey, rows, atIndex). atIndex is the slot after the moved rows have been removed; omit it to append. Moved rows clear selected. Disabled rows stay. pick-list:add fires when rows enter the target pane, pick-list:remove when they leave it, then pick-list:change. The payload is { items, item } with item the first moved row.

## Drag

The grip starts a DragReorder; the label click still toggles selection. InsertMark paints the landing slot. A drop on the other pane moves that one row (not the rest of the selection) to the painted index. A drop on the same pane reorders it while that pane reorders (reorderSource, reorderTarget). pick-list:reorder names the pane and carries both lists, so a listener that persisted target keeps working. Escape or pointercancel restores the row. The hit test uses each pane's box, so it still resolves when the panes stack under 32rem. Every drop lands from where it was let go: the dropped row glides from the pointer into its slot, in either pane, and the rows the mark moved stay where it put them.

## Sorted panes

sourceSort / targetSort keep a pane sorted with a stable sort. A drag over a sorted destination draws no insert bar and opens no slot: the whole pane lights up (data-drop-target), the source still closes the vacated slot (InsertMark bar:false), and the drop sorts the row in. The transfer buttons and the per-row arrow sort in the same way. A sorted pane has no manual order, so a drag inside it restores, and a sorted target leaves its reorder buttons out. New rows or a new comparator re-sort in place without an event.

## Move buttons

moveButtons is off until set. The glyph is arrow-right on a source row and arrow-left on a target row. RTL mirrors it, and the stacked container sets --pick-list-move-rotate to 90deg so the same glyphs point down and up. The accessible name is "Move <label> to <other heading>". The click does not toggle selection. A disabled row's button is disabled. Pane, heading, and the flag live on the row component, not on the caller's item. The row's click handler is handleMoveClick: handleMove is the framework's connectedMoveCallback entry, and shadowing it sent every keyed-moved row to the other pane.

## Form

The pick list is a form control. name submits one entry per Selected row, in order, and each entry is that row's name: its id, else its value, else its label. No Selected rows send nothing. required fails when nothing is chosen, with Please select at least one item, and the check focuses Available. disabled blocks transfers, reordering and drags, and a disabled fieldset does the same: the face dims and is inert, and nothing submits. A write still lays the rows out while it is disabled. The value is the Selected rows' names. A write takes those names in order, drops a name no row has, and a write that is not a list empties Selected. Rows that leave Selected go to the end of Available, the rows that were already there first, then the ones Selected let go, each in the order they held. It ignores a row's disabled flag, clears selected on a row that changes panes, re-sorts a sorted pane, and sends no pick-list:add, pick-list:remove, pick-list:change or pick-list:reorder. Reset puts both panes back in the order they held when the element connected. A platform restore lays out Selected only.

</i0-component-readme>
