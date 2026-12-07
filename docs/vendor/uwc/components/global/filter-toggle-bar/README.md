<i0-component-readme name="filter-toggle-bar" tag="ui-filter-toggle-bar" version="1.1.1">

# filter-toggle-bar — `ui-filter-toggle-bar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-filter-toggle-bar` |
| **Class** | `UIFilterToggleBar` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-filter-toggle-bar — ui-filter-bar whose filters are toggle strips. A descriptor is a toggle unless it names another kind, and each strip shows its label beside it. A strip that does not fit its line moves to the next one instead of scrolling its options away. The value and the events are the bar's. It joins forms like ui-filter-bar.

## Installation / Usage

### Basic

```html
<ui-filter-toggle-bar
  .state.multiple=${this.state.multiple}
  .state.selectAll=${this.state.selectAll}
  .state.clearable=${this.state.clearable}
  .state.showLabels=${this.state.showLabels}
  .state.filters=${this.state.filters}
  @filter-bar:change=${this.handleFilters}></ui-filter-toggle-bar>
```

```js
// filter-bar:change detail.data is value. A strip reports { values, match }.
static state = {
  multiple: true,
  selectAll: true,
  clearable: true,
  showLabels: true,
  filters: [
    {
      key: 'status',
      label: 'Status',
      value: [],
    },
  ],
};
handleFilters(domEvent) {
  this.state.value = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `multiple` | boolean | `true` | A strip picks several values, reported as { values, match }. A descriptor that sets multiple keeps its own. |
| `selectAll` | boolean | `true` | The strip offers select all. A descriptor that sets selectAll keeps its own. |
| `clearable` | boolean | `true` | The strip offers clear. A descriptor that sets clearable keeps its own. |
| `overflow` | string | `'auto'` | How a strip handles options that pass its width: auto, scroll or wrap. Any other word is auto. A descriptor that sets overflow keeps its own.<br>Values: `'auto'`, `'scroll'`, `'wrap'` |
| `showLabels` | boolean | `true` | Shows each strip's label beside it. Off, the label still names the strip. A descriptor's showLabel wins. |

## Events

| Name | Data |
| --- | --- |
| `filter-bar:change` | `value: object` |

## Strips

Each filter is a toggle strip unless its descriptor names another kind. The bar's multiple, selectAll, clearable, overflow and showLabels apply to every strip, and a key the descriptor sets wins. showLabels becomes the row's showLabel, an overline caption. A strip takes the width its label and options need, so one that does not fit the line moves to the next. A line narrower than one strip caps it, and only then does it scroll.

## Related

- `ui-filter-bar`

</i0-component-readme>
