<i0-component-readme name="filter-bar" tag="ui-filter-bar" version="2.2.6">

# filter-bar — `ui-filter-bar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-filter-bar` |
| **Class** | `UIFilterBar` |
| **Version** | 2.2.6 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-filter-bar — A bar of filter controls that narrows a list to what matches. It is a composition shell that turns descriptor filters into a composite criteria object for ui-collection.filterArg. Layout + composite state only. Each descriptor mounts a shipped control.

## Installation / Usage

### Basic

```html
<ui-filter-bar
  .state.filters=${this.state.filters}
  @filter-bar:change=${this.handleFilters}></ui-filter-bar>
```

```js
// filter-bar:change detail.data is value, the criteria keyed by each filter.
static state = {
  filters: [
    {
      key: 'q',
      type: 'search',
      label: 'Search',
    },
    {
      key: 'tags',
      type: 'multi-select',
      label: 'Tags',
      options: [
        {
          value: 'layout',
          label: 'Layout',
        },
        {
          value: 'forms',
          label: 'Forms',
        },
      ],
      value: [],
      matchToggle: true,
    },
  ],
  value: {},
};
handleFilters(domEvent) {
  this.state.value = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `filters` | array | `[]` | Descriptors, one ui-filter-bar-item each: { key, label, type, options, value, … }.<br>`key` string — The criterion key. The bar keys its value by it.<br>`label?` string — The control label.<br>`type?` string — The control kind the item ships. select, combobox, toggle, date-range or multi-select. Empty and any other word is search.<br>Values: `'select'`, `'combobox'`, `'toggle'`, `'date-range'`, `'multi-select'`<br>`options?` array — Choices for a pick. Each option belongs to the item.<br>`value?` string\|array\|object — The filter value. A multi-value kind keeps the selected values here, apart from match.<br>`match?` string — any or all, for a multi-value kind. The bar writes it from the criterion.<br>`showLabel?` boolean — The label sits beside the control. The bar widens the gap when a filter sets it.<br>`selectAll?` boolean — Wins over the select all set on the bar.<br>`clearable?` boolean — Wins over the clear set on the bar.<br>`disabled?` boolean — This filter does not answer. |
| `value` | Record<string, unknown> | `{}` | The criteria, keyed by filter. Each value is what that filter's kind holds. On connect it seeds the live criteria. el.value then reads each live criterion, plus a descriptor's own value for a filter that has not changed. A write replaces them and emits no filter-bar:change. A filter the write leaves out goes empty. |
| `collapsible` | boolean | `false` | Hides the extra filters behind More. |
| `size` | string | `'md'` | Control size forwarded to every item. Empty is md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `selectAll` | boolean | `true` | Select all on every multi-value filter: a multiple toggle strip's lead rail, and a multi-select's first panel row, which reads Clear all once every option is picked. A descriptor's own selectAll wins. |
| `clearable` | boolean | `true` | Each filter's own clear: a multiple toggle strip's trail rail, and the clear segment at the end of a select, a combobox or a multi-select. A descriptor's own clearable wins. |
| `clearAll` | boolean | `true` | A Clear all button ends the bar. It is disabled until a filter holds a value, and a press empties every filter in one filter-bar:change. |
| `clearAllText` | string | `'Clear all'` | The words on the Clear all button. |
| `filtered` | boolean | `false` | Written from the filters. True while any filter holds a value. Clear all is disabled while it is false. A page does not bind it. |
| `name` | string | `''` | The form name. A named bar submits one entry under it, the criteria as JSON text. |
| `required` | boolean | `false` | The form rejects a bar with no filter set. |
| `disabled` | boolean | `false` | Disables every filter and Clear all. A disabled bar submits nothing. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `filter-bar:change` | `value: object` |

## Criteria

filter-bar:change carries one criteria object keyed by descriptor key, ready for ui-collection.filterArg. search, select, combobox and a single toggle report a string. date-range reports { from, to }. A multi-select, or a toggle with multiple, reports { values, match } (match is any or all; see ui-filter-bar-item). The bar writes a multi-value criterion back onto its descriptor as value (the array) and match, so the control keeps its selection; a value seed is split the same way.

## In a form

A named bar submits one entry under its name, the criteria as JSON text. It submits nothing while no filter holds a value. A reset and a restore write that same text back and emit no filter-bar:change, so a consumer listens for the form's reset to re-filter its list. A string that is not JSON empties every filter. disabled, or a disabled fieldset, disables every row and turns Clear all off. Enter in the search field does not submit the form.

## Layout

Flow is the only layout: one wrapping row. A filter's floor is 12rem, or the width of a narrower bar. A select is as wide as its words. A multi-select takes the room that is left and may shrink below that floor. A toggle strip starts from the width its options need, so a short strip beside it never starves it, and on a line too narrow for both it shrinks and scrolls its options. A wide filter takes a whole line. A filter that shows its label (showLabel) widens the gap between filters from xs to md, so the next label never runs into a control. Equal cells are ui-filter-grid, and labelled toggle strips are ui-filter-toggle-bar.

## Notes

Selection chrome lives ON the control: a toggle strip paints its own pressed options and its Select all and clear rails, a multi-select its Select all row and chip clear, and a select or a combobox its clear segment. selectAll and clearable turn them on for every filter; a descriptor that sets one keeps its own. The bar adds one Clear all at its end, as the task board's clear does: it is always there, disabled until a filter holds a value (filtered), so it never leaves an empty cell or line and nothing shifts when it wakes. In ui-filter-grid it hugs its words at the start of its cell. A press sets every filter to its empty value (no picks with its match mode kept, a range with no ends, or '') and reports them in one filter-bar:change. A single toggle strip empties to '', which picks none of its options. collapsible hides extras behind More in a container of 40rem or less; without it every filter stays in view and wraps.

## Related

- `ui-filter-grid`
- `ui-filter-toggle-bar`

</i0-component-readme>
