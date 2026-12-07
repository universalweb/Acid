<i0-component-readme name="listbox" tag="ui-listbox" version="1.3.4">

# listbox — `ui-listbox`

| Field | Value |
| --- | --- |
| **Tag** | `ui-listbox` |
| **Class** | `UIListbox` |
| **Version** | 1.3.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-listbox — A list of options shown in place, for picking one or several. It is an inline ui-menu. Single or multiple. Select-all is showToggleAll. A second click clears a single value because deselectable is true. Rows only, no face. listbox:change is { value, values, item, items }. values is the inbound seed and the live set is liveValues.

## Installation / Usage

### Basic

```html
<ui-listbox
  .state.items=${this.state.items}
  .state.value=${this.state.value}
  @listbox:change=${this.handlePick}></ui-listbox>
```

```js
// listbox:change detail.data is value, values, item, items.
static state = {
  value: 'a',
  items: [
    {
      value: 'a',
      label: 'Alpha',
    },
    {
      value: 'b',
      label: 'Beta',
    },
  ],
};
handlePick(domEvent) {
  this.state.value = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Rows. Each is { value, label }. id is the key when value is absent.<br>`value?` string — The picked value.<br>`label?` string — The row words. Empty uses the value.<br>`id?` string — The row key when value is absent. |
| `value` | string | `''` | The picked value. A second click clears it. |
| `selection` | string | `'single'` | none clears the set. single is one value. multiple toggles a set. Any other word is none.<br>Values: `'none'`, `'single'`, `'multiple'` |
| `showToggleAll` | boolean | `false` | A select-all row. It applies when selection is multiple. |
| `filter` | boolean | `false` | A field that filters the rows by label and value. |
| `maxHeight` | string | `'16rem'` | Cap on the row list. Empty is 14rem. Any other length works.<br>Values: `'12rem'`, `'16rem'`, `'24rem'` |

## Events

| Name | Data |
| --- | --- |
| `listbox:change` | `value: string or null, values: array, item: object or null, items: array` |

</i0-component-readme>
