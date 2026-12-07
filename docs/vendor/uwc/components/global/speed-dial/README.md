<i0-component-readme name="speed-dial" tag="ui-speed-dial" version="1.2.4">

# speed-dial — `ui-speed-dial`

| Field | Value |
| --- | --- |
| **Tag** | `ui-speed-dial` |
| **Class** | `UISpeedDial` |
| **Version** | 1.2.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A button that fans out actions. The dial draws one ui-speed-dial-action per item and opens them toward the room around it. A press emits speed-dial:action.

## Installation / Usage

### Open

```html
<button type="button" @click=${this.handleOpen}>Open</button>
<ui-speed-dial
  .state.open=${this.state.open}
  .state.items=${this.state.actions}
  @speed-dial:action=${this.handleAction}></ui-speed-dial>
```

```js
// speed-dial:action detail.data is value.
// The trigger toggles the dial's own open and does not emit. This key is not written back.
static state = {
  open: false,
  picked: '',
  actions: [
    {
      icon: 'pencil',
      label: 'Edit',
      value: 'edit',
    },
  ],
};
handleOpen(domEvent) {
  this.state.open = true;
}
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.value;
  this.state.open = false;
}
```

## Examples

### Hover

```html
<ui-speed-dial
  .state.trigger=${'hover'}
  .state.direction=${'left'}
  .state.items=${this.state.actions}
  @speed-dial:action=${this.handleAction}></ui-speed-dial>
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
| `icon` | string | `'plus'` | The trigger glyph. |
| `tone` | string | `'primary'` | The trigger tone, passed to ui-button. Empty is neutral. Any other word is set on the face.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `items` | array | `[]` | Actions. Each is a ui-speed-dial-action: { icon, label, value, tone?, tooltip? }. value is the row key.<br>`icon` string — The action glyph. Empty is a text-only action.<br>`label` string — The action name.<br>`value` string — The row key a press reports.<br>`tone?` string — The action tone. Empty keeps neutral.<br>`tooltip?` string — Hover text. Empty keeps the label. |
| `direction` | string | `'up'` | The side the fan opens toward. A fan that would cross the edge of the view opens the other way when that side has room. Any other word is kept and does not flip.<br>Values: `'up'`, `'down'`, `'left'`, `'right'` |
| `resolvedDirection` | string | `'up'` | The side the open fan took. Written by the dial. A page does not bind it. |
| `labelSide` | string | `'auto'` | Where an up or down fan hangs its labels. auto takes the left when the widest label fits there, else the right. left or right moves across only when it would be cut off and the other side has room. Any other word is auto.<br>Values: `'auto'`, `'left'`, `'right'` |
| `resolvedLabelSide` | string | `'left'` | The side the labels took. Written by the dial. A page does not bind it. |
| `trigger` | string | `'click'` | click toggles on a press. hover opens on enter and closes on leave. On a touch the press alone opens and closes it. Any other word is click.<br>Values: `'click'`, `'hover'` |
| `position` | string | `'bottom-end'` | A corner pins the dial to the view at the --floating-inset-* seat. static keeps it in the page flow. Any other word leaves it unpinned.<br>Values: `'bottom-end'`, `'bottom-start'`, `'top-end'`, `'top-start'`, `'static'` |
| `rotateTrigger` | boolean | `true` | Spins the trigger glyph while the fan is open. |
| `open` | boolean | `false` | The fan is open. The trigger writes the dial's own copy and does not emit. A parent bind is not written back. |
| `layout` | string | `'linear'` | linear is a column or a row with each disc on the trigger's axis. radial rings the trigger. semi spreads over the half that faces direction. quarter spreads over a quarter: up is the upper left, right the upper right, down the lower right, left the lower left. Any other word draws no fan layout.<br>Values: `'linear'`, `'radial'`, `'semi'`, `'quarter'` |
| `radius` | string | `'5.5rem'` | How far a radial, semi or quarter fan sits from the trigger. Any CSS length; a number is px. |
| `mask` | boolean | `false` | A dim layer behind an open fan. |
| `hideOnClick` | boolean | `true` | An action press closes the fan. |
| `aria` | object | `{}` | Screen-reader attributes for the trigger. The name defaults to Actions. aria.label replaces it.<br>`label?` string — The trigger name. Empty keeps Actions. |

## Events

| Name | Data |
| --- | --- |
| `speed-dial:action` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--speed-dial-gap` | `var(--space-3)` | The one spacing step: between actions, from the trigger to the fan, and from a disc to its label. |
| `--floating-inset-block-end` | `--floating-inset plus the bottom safe area` | :root. The seat from the bottom edge for a bottom corner. Shared with ui-floating-button. An app whose dock or status bar sits there sets it to clear that bar. |
| `--floating-inset-block-start` | `--floating-inset plus the top safe area` | :root. The seat from the top edge for a top corner. An app with a top bar sets it to --top-bar-clearance. |
| `--floating-inset-inline-start` | `--floating-inset plus the left safe area` | :root. The seat from the start edge for a start corner. |
| `--floating-inset-inline-end` | `--floating-inset plus the right safe area` | :root. The seat from the end edge for an end corner. |

## Notes

`direction` and `labelSide` are the caller's requests and are never overwritten; the dial writes what it painted to `resolvedDirection` and `resolvedLabelSide`. Trigger by click (toggle) or hover. Each item is a real `ui-speed-dial-action` drawn with `list()`. The reveal animates transform and opacity only, staggered from the trigger outward.

## Room

Each time the fan opens, and when the view resizes while it is open, the dial measures the trigger, the fan and every label against the view, keeping 8px clear. A linear fan keeps its side or flips to the opposite one. A semi or quarter fan also tries the two sides across, so a quarter dial in any corner opens into the view. A radial fan has no side. When no side fits, the request stays. An up or down fan then puts its labels on the side `labelSide` asks for or on the side with room. A pinned dial treats the two edges of its corner as walls and never opens or hangs labels into them: a top corner opens down, a start corner hangs its labels on the right, and a quarter fan takes the quarter facing out of its corner. The room past a seat is often an app bar or a rail, which the view cannot tell apart from free space. A close keeps the resolved sides, so the fan does not jump while it fades.

## Naming

The trigger is an icon button named Actions. `aria.label` replaces that name. The trigger reports the open fan with `aria-expanded`.

</i0-component-readme>
