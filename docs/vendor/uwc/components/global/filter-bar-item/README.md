<i0-component-readme name="filter-bar-item" tag="ui-filter-bar-item" version="1.7.2">

# filter-bar-item — `ui-filter-bar-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-filter-bar-item` |
| **Class** | `UIFilterBarItem` |
| **Version** | 1.7.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-filter-bar-item — one filter-bar descriptor row. Delegates to a shipped control by `type` (search / select / combobox / toggle / date-range / multi-select). Select type mounts ui-menu and prepends an ordinary item { label: allText, value: '' } (default All) so the blank row stays after a pick. An empty allText prepends nothing. The row field stays label.

## Installation / Usage

### Basic

```html
<ui-filter-bar-item
  .state.key=${'status'}
  .state.type=${'select'}
  .state.label=${'Status'}
  .state.options=${this.state.options}
  @filter-bar-item:change=${this.handleFilter}></ui-filter-bar-item>
```

```js
// filter-bar-item:change detail.data is key, value.
// A multi-select value is { values, match }. A range value is { from, to }.
static state = {
  options: [
    {
      value: 'open',
      label: 'Open',
    },
    {
      value: 'closed',
      label: 'Closed',
    },
  ],
  picked: '',
};
handleFilter(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | string | `''` | The criterion key. The change event carries it, and the bar keys its value by it. |
| `label` | string | `''` | The control's name. A select uses it as its text. With showLabel it paints beside the control. |
| `type` | string | `'search'` | The control. search, select, combobox, toggle, date-range or multi-select. Any other word is a search.<br>Values: `'search'`, `'select'`, `'combobox'`, `'toggle'`, `'date-range'`, `'multi-select'` |
| `options` | array | `[]` | Choices for a select, a combobox, a toggle or a multi-select. Each is { value, label? }.<br>`value` string — The choice value.<br>`label?` string — The choice words. Empty uses the value. |
| `value` | string | `''` | The control's value. A search, a select, a combobox or a single toggle holds a string. A multiple toggle or a multi-select holds an array. A date range holds { from, to }. |
| `placeholder` | string | `''` | Shown while the value is empty. Empty uses the label. |
| `size` | string | `'md'` | Forwarded to the control. Empty is md. xs, sm, md and lg are the usual steps. Any other word is passed on.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `extra` | boolean | `false` | The filter sits in the bar's extra row. Reflects as data-extra. |
| `multiple` | boolean | `false` | Toggle only. The strip holds several choices, and value is the array. |
| `overflow` | string | `'auto'` | Toggle only, forwarded to the group. auto and scroll scroll the middle strip. wrap lets the choices wrap. Any other word is auto. Empty is auto.<br>Values: `'auto'`, `'scroll'`, `'wrap'` |
| `filterable` | boolean \| null | `null` | null is the control's own default: a select draws no panel search and a multi-select draws one. An explicit boolean wins. |
| `native` | boolean | `false` | Select only. True draws the menu's native face. |
| `allText` | string | `'All'` | Words of the blank select row. Empty prepends nothing. The item record still uses label. |
| `match` | 'any' \| 'all' | `'any'` | Multi-value kinds only. any keeps a row that holds at least one selected value; all keeps only a row that holds every one. Anything but all is any.<br>Values: `'any'`, `'all'` |
| `matchToggle` | boolean | `false` | Multi-value kinds only. Shows an Any/All toggle beside the control so the user picks the match. |
| `matchLabel` | string | `'Match'` | Accessible name of the Any/All toggle. |
| `matchAnyText` | string | `'Any'` | Words of the any option. |
| `matchAllText` | string | `'All'` | Words of the all option. |
| `selectAll` | boolean | `true` | Select all: a multiple toggle strip's lead rail, and a multi-select's first panel row (showToggleAll), which reads Clear all once every option is picked. A single strip, a select and a combobox have none. ui-filter-bar passes its own default. |
| `clearable` | boolean | `true` | The filter's own clear: a multiple toggle strip's trail rail, and the clear segment (showClear) at the end of a select, a combobox or a multi-select. ui-filter-bar passes its own default. |
| `wide` | boolean | `false` | The filter takes a whole line of the bar. Reflects as data-wide. |
| `fill` | boolean | `false` | The control spans the item instead of hugging its words. ui-filter-grid sets it. A descriptor does not. Reflects as data-fill. |
| `disabled` | boolean | `false` | Disables the row's control: search, select, combobox, toggle, multi-select, the match toggle, and both date inputs. The bar sets it for every row while the bar or its fieldset is disabled. A descriptor's own disabled still applies while the bar is enabled. |
| `showLabel` | boolean | `false` | The label shows beside the control as an overline. ui-filter-toggle-bar sets it. With no label, nothing is painted. |
| `maxSelectedLabels` | string \| number \| null | `'auto'` | multi-select only, forwarded to ui-multi-select. auto, the default, shows the chips while they fit on one line and selectedItemsText once two or more would wrap. A number collapses past that count. null always shows the chips. 0 collapses any pick. |
| `selectedItemsText` | string | `'{0} items selected'` | multi-select only, forwarded to ui-multi-select. The face text once auto wraps two or more chips, or the picks pass a numeric maxSelectedLabels. {0} is the number picked. |

## Events

| Name | Data |
| --- | --- |
| `filter-bar-item:change` | `key: string, value: string|object` |

## Match

A multi-value filter (type multi-select, or toggle with multiple) reports { values, match }: the selected array and the match mode. The shape never changes with matchToggle or match. The Any/All toggle re-reports the current selection with the new mode. A keep-predicate tests a row with matchSelection(row.field, arg[key]) from webcomponent; an empty selection keeps every row.

## Notes

Select forwards selection single, feature filter-select, text from the descriptor label, placeholder from placeholder or label, size, disabled, and native. filterable null is the control default: a select has no panel search and a multi-select does. An explicit boolean wins. The filter reads label and value. filter-select stays on the row; the bar hears filter-bar-item:change { key, value }. Toggle descriptors forward selectAll / clearable / overflow onto ui-toggle-group. A select and a combobox take clearable as showClear. Multi-select mounts ui-multi-select, takes selectAll as showToggleAll and clearable as showClear, and reports through the same handleValue multi path.

## Filling a cell

With fill the control is as wide as the item. ui-filter-grid sets fill. A select turns on ui-menu's fullwidth and puts its caret at the end of the cell. The two dates of a date-range share the item evenly. Without fill a control keeps the width its words need.

</i0-component-readme>
