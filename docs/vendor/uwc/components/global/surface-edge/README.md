<i0-component-readme name="surface-edge" tag="ui-surface-edge" version="1.2.1">

# surface-edge — `ui-surface-edge`

| Field | Value |
| --- | --- |
| **Tag** | `ui-surface-edge` |
| **Class** | `UISurfaceEdge` |
| **Version** | 1.2.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-surface-edge — A coloured bar along one side of a box, in one of the status tones or any colour. The box is its positioned parent. tone is accent, success, warning, danger, info or neutral, and paints the shared tone fill. color paints any CSS colour in place of the tone. With neither, it paints nothing. side is top, bottom, start or end.

## Installation / Usage

### Basic

```html
<div style="position: relative">
  <ui-surface-edge .state.tone=${this.state.tone} .state.side=${'top'}></ui-surface-edge>
</div>
```

```js
// A bar along the top of a positioned parent.
static state = {
  tone: 'accent',
};
```

## Examples

### The end side

```html
<div style="position: relative">
  <ui-surface-edge .state.tone=${'success'} .state.side=${this.state.side}></ui-surface-edge>
</div>
```

```js
// A success bar on the end side.
static state = {
  side: 'end',
};
```

### Any colour

```html
<div style="position: relative">
  <ui-surface-edge .state.color=${'oklch(0.72 0.17 330)'} .state.side=${'top'}></ui-surface-edge>
</div>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `tone` | string | `''` | accent, success, warning, danger, info or neutral. Empty and any other word paint nothing unless color is set.<br>Values: `''`, `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `color` | string | `''` | Any CSS colour. It paints the bar in place of the tone's fill, so it wins when both are set. The span carries data-color and the colour as --surface-edge-color. Empty uses the tone. |
| `side` | string | `'top'` | top, bottom, start or end. Any other word draws no bar.<br>Values: `'top'`, `'bottom'`, `'start'`, `'end'` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--surface-edge-size` | `2px` | Thickness of the bar. The block sides use it as block-size; the inline sides use it as inline-size. |
| `--surface-edge-color` | `the tone's fill` | The bar's colour. color writes it on the bar; unset, the bar paints the tone's fill. |

## Parent

The host is position: absolute with no pointer events. The parent must be positioned, or the bar is placed against a further ancestor. The colour is a side border on a layer that spans the frame, so the edge follows the parent's corner radius. The parent is not clipped. ui-task-card and ui-task-column use this for priority.

## Motion

A tone or colour change eases the bar's colour on the lead clock (--stretch-lead), so a ui-ai-worker phase or a ui-alert tone moves to its new colour instead of cutting to it. An owner that draws the bar in or out scales the host itself.

## Related

- `ui-surface`
- `ui-card`
- `ui-panel`
- `ui-ai-worker`
- `ui-alert`

</i0-component-readme>
