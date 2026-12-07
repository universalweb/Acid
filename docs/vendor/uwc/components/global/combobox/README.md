<i0-component-readme name="combobox" tag="ui-combobox" version="1.3.5">

# combobox — `ui-combobox`

| Field | Value |
| --- | --- |
| **Tag** | `ui-combobox` |
| **Class** | `UICombobox` |
| **Version** | 1.3.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-combobox — A text field that filters a list of options as you type, and picks one. It is a static preset of ui-menu. The class has no methods. selection single, editable, feature combobox, forceSelection, showClear, fullwidth, filterUsesEmptyMessage, closeOnLeave false, open false, text empty, placeholder Search…, emptyMessage No results. filterFields are label and value. An exact label match picks that option and emits combobox:change { value, item }. An emptied input commits '' and emits { value: '', item: null } even with forceSelection. Any other draft reverts. The clear button shows after a pick and clears the value. combobox:input fires while typing. clearItems() is inherited and sets items to []. Rows are ui-menu-item.

## Installation / Usage

### Basic

```html
<ui-combobox
  .state.items=${this.state.items}
  .state.placeholder=${'Search'}
  @combobox:change=${this.handlePick}></ui-combobox>
```

```js
// combobox:change detail.data is value, item. An emptied field sends value '' and item null.
// combobox:input detail.data is value, and it fires while typing.
static state = {
  items: [
    {
      value: 'fast',
      label: 'Fast',
    },
    {
      value: 'final',
      label: 'Final',
    },
  ],
  picked: '',
};
handlePick(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Options. Each is { value, label }. Rows are ui-menu-item.<br>`value` string — The option value. A pick writes it on the combobox.<br>`label` string — The words in the list. An exact match picks the option. |
| `placeholder` | string | `'Search…'` | The empty field's placeholder. |
| `value` | string | `''` | The picked option's value. An emptied field commits ''. |
| `text` | string | `''` | The text in the field. |
| `emptyMessage` | string | `'No results.'` | Painted when the filter matches nothing. |
| `open` | boolean | `false` | Whether the list is open. The popover writes it back. |

## Slots

| Name | Description |
| --- | --- |
| `trigger` | Replaces the field face. Inherited from ui-menu. |
| `default` | Text inside the face label. |
| `value` | Replaces the painted value in the face. |
| `header` | Content above the option list. |
| `empty` | Replaces the empty message. |
| `footer` | Content below the option list. |

## Events

| Name | Data |
| --- | --- |
| `combobox:change` | `value: string, item: object or null` |
| `combobox:input` | `value: string` |

## Preset

ui-combobox is ui-menu with static state only. The class adds no methods. The preset is selection single, editable, feature combobox, placeholder Search…, text empty, emptyMessage No results, forceSelection, showClear, fullwidth, filterUsesEmptyMessage, closeOnLeave false, and open false. filterFields are label and value, so a token in either field matches. The face input is the query. There is no panel search. Rows are ui-menu-item. Focus stays in the input. The cursor row is data-roving, because aria-activedescendant cannot cross the item shadow. A draft that exactly matches one option label picks that option. An emptied input, including whitespace, commits value '' and emits combobox:change { value: '', item: null } even with forceSelection. Any other draft reverts the face to the committed label and does not change value. showClear draws the clear button after a pick. Clearing writes value '' and does not open the panel. fullwidth stretches the host, the face, the control and the entry.

open mirrors the panel. Setting it true calls show(); false calls hide(). The popover writes it back on toggle. A disabled control forces open false. closeOnLeave is false, so a forced-open panel stays when the pointer is elsewhere. Outside pointerdown and Escape still close, because the panel is the menu's popover. Escape restores the committed label.

clearItems() is inherited. It sets items to []. An empty list, including a null list stored as [], closes the panel. A filter miss stays open and paints emptyMessage, because filterUsesEmptyMessage is set. A pick emits combobox:change { value, item }. Typing emits combobox:input { value }.

Bare strings are not normalised. Pass { value, label }. query and filtered are gone. The draft is entry. The keep-test reads filterValue.

</i0-component-readme>
