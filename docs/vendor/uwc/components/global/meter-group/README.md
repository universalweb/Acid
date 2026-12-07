<i0-component-readme name="meter-group" tag="ui-meter-group" version="1.1.9">

# meter-group — `ui-meter-group`

| Field | Value |
| --- | --- |
| **Tag** | `ui-meter-group` |
| **Class** | `UIMeterGroup` |
| **Version** | 1.1.9 |
| **Author** | Universal Web |
| **Date** | 2026-11-25 |

A row of meters that share one track, or one rail each. A segment press selects that item.

## Installation / Usage

### Basic

```html
<ui-meter-group
  .state.items=${this.state.parts}
  @meter-group:select=${this.handleSelect}></ui-meter-group>
```

```js
// meter-group:select detail.data is id, item, index.
// A press writes active on the item. activeIndex is stored and nothing reads it.
static state = {
  parts: [
    {
      id: 'used',
      label: 'Used',
      value: 40,
    },
    {
      id: 'free',
      label: 'Free',
      value: 60,
    },
  ],
  picked: '',
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.id;
}
```

## Examples

### Rails

```html
<ui-meter-group
  .state.variant=${'linear'}
  .state.orientation=${'vertical'}
  .state.items=${this.state.parts}></ui-meter-group>
```

```js
static state = {
  parts: [
    {
      id: 'cpu',
      label: 'CPU',
      value: 80,
    },
    {
      id: 'ram',
      label: 'RAM',
      value: 55,
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Segments. Each is { id?, label, value, tone?, icon?, color?, active? }. A press writes active on the chosen item and clears the others. A segment with no tone takes the next of accent, success, warning, info and danger.<br>`id?` string — The segment key.<br>`label` string — The segment name.<br>`value` number — The segment amount.<br>`tone?` string — The segment colour. Empty takes the next of accent, success, warning, info and danger. Any other word is set on the segment.<br>`icon?` string — A glyph.<br>`color?` string — A colour that wins over the tone.<br>`active?` boolean — The chosen segment. A press sets it and clears the others. |
| `min` | number | `0` | Low end of each value. |
| `max` | number | `100` | High end of each value. |
| `orientation` | string | `'horizontal'` | The track follows it. Empty and any other word are horizontal.<br>Values: `'horizontal'`, `'vertical'` |
| `labelOrientation` | string | `'horizontal'` | How a legend label sits. Empty and any other word are horizontal.<br>Values: `'horizontal'`, `'vertical'` |
| `labelPosition` | string | `'bottom'` | Where the legend sits against the track. block-start is top, block-end is bottom, left is start and right is end. Empty and any other word are bottom.<br>Values: `'top'`, `'bottom'`, `'start'`, `'end'` |
| `variant` | string | `'multiple'` | multiple is one shared track. linear is one rail per item. Empty and any other word are multiple.<br>Values: `'multiple'`, `'linear'` |
| `showLegend` | boolean | `true` | Labels for the segments. false leaves them out. |
| `showIcon` | boolean | `false` | The legend mark uses item.icon. Off, the mark is a colour dot. |
| `animated` | boolean | `true` | The shares ease in the first time the group shows. false paints them at once. |
| `activeIndex` | string | `null` | Written with the selected item's id, or its index when the item has no id. Nothing reads it. Selection is item.active. |
| `aria` | object | `{}` | Screen-reader attributes for the group.<br>`label?` string — The group name. Empty keeps Meter. |
| `tooltip` | string | `''` | Hover text on the track. Empty shows none. |

## Events

| Name | Data |
| --- | --- |
| `meter-group:select` | `id: string, item: object, index: number` |

## Notes

Intro scale-in on mount; live value writes animate flex-grow. showIcon swaps the legend mark from a color circle to <ui-icon>. orientation: horizontal | vertical (track axis). labelPosition: top | bottom | start | end (legend vs track). Aliases: block-start→top, block-end→bottom, left→start, right→end. Default bottom. labelOrientation: horizontal | vertical (legend wrap). variant: multiple (one shared track, default) | linear (one rail per item). TONE_CYCLE is exported, so a table listing the same items paints a toneless item the same.

## Related

- `ui-usage-table`
- `ui-bar-list`
- `ui-progress-bar`

</i0-component-readme>
