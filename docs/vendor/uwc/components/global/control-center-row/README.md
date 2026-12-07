<i0-component-readme name="control-center-row" tag="ui-control-center-row" version="1.3.4">

# control-center-row — `ui-control-center-row`

| Field | Value |
| --- | --- |
| **Tag** | `ui-control-center-row` |
| **Class** | `ControlCenterRow` |
| **Version** | 1.3.4 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-control-center-row — switch-row for secondary control-center settings. The row has no frame, and a press on it flips its switch. A disabled row fades to its dim.

## Installation / Usage

### Basic

```html
<ui-control-center-row
  .state.itemId=${'focus'}
  .state.label=${'Focus'}
  .state.icon=${'radio'}
  .state.description=${'Silence alerts'}
  .state.checked=${this.state.on}
  @control-center-row:change=${this.handleChange}></ui-control-center-row>
```

```js
// control-center-row:change detail.data is id, item, and checked.
// The center holds each row.
static state = {
  on: false,
};
handleChange(domEvent) {
  this.state.on = domEvent.detail.data.checked;
}
```

## Examples

### Disabled

```html
<ui-control-center-row
  .state.itemId=${'focus'}
  .state.label=${'Focus'}
  .state.icon=${'radio'}
  .state.description=${'Silence alerts'}
  .state.checked=${true}
  .state.disabled=${true}></ui-control-center-row>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `itemId` | string | `''` | The id change reports. The center copies a tile or row id onto this key. |
| `label` | string | `''` | The row caption, and the switch name unless aria.label replaces it. |
| `icon` | string | `''` | An icon name beside the caption. |
| `description` | string | `''` | A second line under the caption. Empty hides it. |
| `checked` | boolean | `false` | Whether the switch is on. The switch writes it and emits control-center-row:change. |
| `disabled` | boolean | `false` | True disables the switch. The row fades to its dim. |
| `shape` | string | `'pinch'` | The ui-switch track. pinch, the default, is two round lobes joined by a waist: the thumb stretches across and gathers back into the other lobe. pill is the stadium. A center row takes it from its item.<br>Values: `'pinch'`, `'pill'` |
| `aria` | object | `{}` | Screen-reader attributes for the switch. aria.label replaces the name the caption gives it. The caption stays on the row.<br>`label?` string — The accessible name of the switch. It replaces the caption. The caption stays on the row. |
| `glideHover` | boolean | `false` | The owner draws the hover behind the row. |
| `group` | string | `''` | The name of the row's group. The first row of a group paints it above itself. |
| `groupStart` | boolean | `false` | Set by the owner. Whether this row opens its group. |

## Events

| Name | Data |
| --- | --- |
| `control-center-row:change` | `id: string, item: object, checked: boolean` |

## Naming

The switch is named by the row's `label`. `aria.label` replaces that name. The caption stays on the row. The row has no frame. Its padding-inline is the tile inset, so the icon and the switch line up with the tiles. A press anywhere on the row flips the switch and emits control-center-row:change. A press on the switch is the switch's own. controlElement() is the row box. focus() focuses the switch.

</i0-component-readme>
