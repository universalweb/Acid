<i0-component-readme name="multi-select" tag="ui-multi-select" version="1.3.4">

# multi-select — `ui-multi-select`

| Field | Value |
| --- | --- |
| **Tag** | `ui-multi-select` |
| **Class** | `UIMultiSelect` |
| **Version** | 1.3.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-multi-select — A menu for picking several options, each shown as a chip. It is ui-menu with selection multiple and display chip. selectionChips() paints removable chips before the trigger button. maxSelectedLabels defaults to auto: the chips show while they fit on one line, and selectedItemsText shows once two or more would wrap. A number collapses past that count. null always shows the chips. crunched is read-only and is true while auto shows the summary. While chips show, the caret keeps its cell. An icon face carries the pick count on its badge, so the multi-select paints no chips. Backspace on the focused trigger removes the last chip. A pick emits multi-select:change { values, items }. The panel, the rows and the open flag are ui-menu.

## Installation / Usage

### Basic

```html
<ui-multi-select
  .state.items=${this.state.items}
  .state.values=${this.state.values}
  @multi-select:change=${this.handlePick}></ui-multi-select>
```

```js
// multi-select:change detail.data is values, items.
// values is the seed. A pick writes liveValues. The same seed does not revert a pick.
static state = {
  values: [
    'solo',
  ],
  items: [
    {
      label: 'Solo',
      value: 'solo',
    },
    {
      label: 'Team',
      value: 'team',
    },
  ],
};
handlePick(domEvent) {
  this.state.values = domEvent.detail.data.values;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `clearText` | string | `'Clear'` | Accessible name of the clear control. Empty is Clear. The button shows clearIcon. |
| `maxSelectedLabels` | string \| number \| null | `'auto'` | auto shows the chips while they fit on one line and selectedItemsText once two or more would wrap. null always shows the chips. A count collapses past that number, and 0 collapses any pick. Any other word is read as that count.<br>Values: `'auto'`, `null` |
| `crunched` | boolean | `false` | Read-only. True while auto shows selectedItemsText. The field sets it when two or more chips wrap, and clears it when the row fits on one line again. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Trigger words. They win when the slot has words, and they name the trigger. |
| `trigger` | Trigger content. A slotted invert arrow turns while the panel is open. |
| `header` | Panel content above the search. |
| `footer` | Panel content below the rows. |
| `empty` | Replaces the empty message when no option is showing. |
| `value` | Replaces the selected label in the trigger. |

## Events

| Name | Data |
| --- | --- |
| `multi-select:change` |  |
| `multi-select:select` |  |
| `multi-select:open` |  |
| `multi-select:close` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--menu-trigger-hit` | `unset` | The block size of the text trigger at every size. Unset, the trigger reads --control-size for its size. The preset inherits the menu sheet. |

## Notes

values is the inbound seed. Picks write liveValues and emit multi-select:change { values, items }. Chips bind liveValues. Re-applying the same seed does not revert a pick. A different values array is adopted and does not emit.

## Surface

The panel is ui-menu and anchors on the chip-field shell, so its width matches the field. state.open shows it, false hides it, and the popover toggle writes it back. A disabled control forces it false. The field is the menu's chip rail: chips sit inside the bordered shell, the caret is the menu invert arrow at the trigger's inline end, and the clear control is the trail. While chips show, the caret keeps its cell and the chips wrap instead of pushing it. A click on the chip row itself opens the panel. A chip and its remove control do not. A chip remove that held focus hands it to the remove of the chip now in its place, else the one before it, else the trigger (FocusAfterRemove, core/dom/focus.js).

</i0-component-readme>
