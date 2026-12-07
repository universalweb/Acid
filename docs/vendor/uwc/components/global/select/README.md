<i0-component-readme name="select" tag="ui-select" version="1.2.4">

# select — `ui-select`

| Field | Value |
| --- | --- |
| **Tag** | `ui-select` |
| **Class** | `UISelect` |
| **Version** | 1.2.4 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

ui-select — A drop-down list for picking one option, on the browser's own select. It is a static preset of ui-menu. The class has no methods. selection single, native, feature select, placeholder empty, text empty. The face is a real select. A pick emits select:select and select:change { value, item }. An item with value '' is an ordinary option. The panel does not open. ui-menu with selection single is the preferred single-choice control, because its rows, icons, search and styling are open to the page, and ui-select is for when the browser's own select is the point, such as the phone's own picker.

## Installation / Usage

### Basic

```html
<ui-select
  .state.label=${'Plan'}
  .state.items=${this.state.items}
  @select:change=${this.handlePick}></ui-select>
```

```js
// select:change detail.data is value, item.
// select:select detail.data is value, item, index.
// The face is a real select: selection is single and native is on.
static state = {
  picked: '',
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
  this.state.picked = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | object[] | `[]` | The options: { label, value }. An item with value '' is an ordinary option.<br>`label` string — The option name.<br>`value` string — The value a pick writes. An empty value is still an option. |
| `value` | any | `''` | The picked value. It keeps the item's type. |
| `label` | string | `''` | The caption. It names the select. |
| `selection` | string | `'single'` | Fixed by the preset. One option.<br>Values: `'single'` |
| `native` | boolean | `true` | Fixed by the preset. The face is a real select, and the panel does not open.<br>Values: `true` |
| `feature` | string | `'select'` | Fixed by the preset. Events are select:select and select:change.<br>Values: `'select'` |
| `placeholder` | string | `''` | The lead option, shown until a value matches. Empty in the preset. |
| `text` | string | `''` | Empty in the preset, so a select with no caption has no accessible name of its own. |

## Events

| Name | Data |
| --- | --- |
| `select:select` | `value: any, item: object, index: number` |
| `select:change` | `value: any, item: object` |

## Preset

ui-menu with selection single is the preferred single-choice control, because its rows, icons, search and styling are open to the page, and ui-select is for when the browser's own select is the point, such as the phone's own picker. ui-select is ui-menu with static state only. The class adds no methods and no sheet. It inherits the menu sheets. The preset is selection single, native, feature select, placeholder empty, and text empty. The face is a select. There is no trigger button and no panel. Options are the items. An item with value '' is an ordinary option and stays after a pick. With no such item, a disabled lead holds the placeholder and hides once a row matches the value, including 0. A pick emits select:select every time and select:change { value, item } only when the value changed. The value keeps the item's type. A coarse pointer uses the OS picker. A fine pointer keeps the base-select picker. variant, size, disabled, invalid, and fullwidth are the menu's. The compact chip is the menu's compact trigger rule. The select's accessible name is the caption, or the trigger words, and nothing when both are empty. It does not include the value. text and placeholder are empty, so a select with no caption has no aria-label. A caption uses aria-labelledby menu_caption. Host focus lands on the select.

## Related

- `ui-menu`

</i0-component-readme>
