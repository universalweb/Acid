<i0-component-readme name="speed-dial-action" tag="ui-speed-dial-action" version="1.2.3">

# speed-dial-action — `ui-speed-dial-action`

| Field | Value |
| --- | --- |
| **Tag** | `ui-speed-dial-action` |
| **Class** | `UISpeedDialAction` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One action in a ui-speed-dial fan. The dial draws it from items. A press emits speed-dial-action:click, which the dial turns into speed-dial:action.

## Installation / Usage

### Basic

```html
<ui-speed-dial
  .state.items=${this.state.actions}
  @speed-dial:action=${this.handleAction}></ui-speed-dial>
```

```js
// speed-dial:action detail.data is value.
// The page does not place ui-speed-dial-action. The dial draws one per item.
static state = {
  picked: '',
  actions: [
    {
      icon: 'pencil',
      label: 'Edit',
      value: 'edit',
    },
  ],
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Examples

### A label

```html
<ui-speed-dial .state.items=${this.state.actions} @speed-dial:action=${this.handleAction}></ui-speed-dial>
```

```js
// speed-dial:action detail.data is value.
static state = {
  picked: '',
  actions: [
    {
      icon: 'share',
      label: 'Share',
      value: 'share',
      tone: 'accent',
    },
  ],
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | string | `''` | Glyph name. Empty draws no glyph. |
| `label` | string | `''` | The words beside the glyph. |
| `value` | string | `''` | Sent on speed-dial-action:click. The dial uses it as the row key. |
| `tone` | string | `'neutral'` | Fills the disc. neutral, and any other word, is the panel disc. Empty is neutral. primary matches the dial's trigger. success, warning, danger, info and accent read the tone map's --tone-fill, with the page colour as ink.<br>Values: `'primary'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'` |
| `tooltip` | string | `''` | Hover text. Empty uses the label when the action is an icon. |
| `aria` | object | `{}` | Screen-reader attributes. Set label when the action has no visible name.<br>`label?` string — The action name when it has no visible words. |

## Events

| Name | Data |
| --- | --- |
| `speed-dial-action:click` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `actionBox()` | `object` | The action box and its label box, in pixels, as laid out. width and height are the action. labelWidth and labelHeight are the label. solo is true when the action has no glyph. Transforms do not change the boxes. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--speed-dial-hit` | `var(--hit-minimum, max(2.75rem, 44px))` | Minimum tap size of the action. |
| `--speed-dial-size` | `var(--control-size-md)` | The action disc. |
| `--speed-dial-fan-display` | `flex` | How the glyph and label sit. Set by ui-speed-dial. |
| `--speed-dial-fan-gap` | `var(--speed-dial-gap, var(--space-3))` | Gap between the glyph and a label in line. Set by ui-speed-dial. |
| `--speed-dial-fan-size` | `auto` | Size of the action box. Set by ui-speed-dial. |
| `--speed-dial-label-position` | `static` | static keeps the label in line after the disc; absolute hangs it where the offsets and transform below put it. Set by ui-speed-dial. |
| `--speed-dial-label-offset-inline` | `auto` | Where a hung label starts across the action box. Set by ui-speed-dial. |
| `--speed-dial-label-offset-block` | `auto` | Where a hung label starts down the action box. Set by ui-speed-dial. |
| `--speed-dial-label-transform` | `none` | Moves a hung label beside the disc or out along an arc's ray. Set by ui-speed-dial. |
| `--speed-dial-label-solo-position` | `--speed-dial-label-position` | The label's position when the action has no icon and the label is the chip. Set by ui-speed-dial. |
| `--speed-dial-label-solo-transform` | `--speed-dial-label-transform` | The chip's transform when the action has no icon. Set by ui-speed-dial. |

## Naming

The visible label names the action. An icon with no label is named by `aria.label`, or by a text tooltip when that is empty. A rich tooltip is not a name.

## Placement

The dial places the action: its box is the disc at the tap floor, and a hung label is part of the same button, so a press on the label counts. `actionBox()` returns the laid-out width and height of the action and its label, and whether it is a text-only chip; the dial reads them to fit the fan into the view.

</i0-component-readme>
