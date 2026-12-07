<i0-component-readme name="overlay-badge" tag="ui-overlay-badge" version="1.3.2">

# overlay-badge — `ui-overlay-badge`

| Field | Value |
| --- | --- |
| **Tag** | `ui-overlay-badge` |
| **Class** | `UIOverlayBadge` |
| **Version** | 1.3.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A badge on the corner of other content, such as an avatar, that grows in and folds away. It positions a composed ui-badge over slotted content. The badge grows in from its corner when it has a label or a dot, and folds away when both are gone. decorative hides it from assistive tech. It places the badge and does not restyle it.

## Installation / Usage

### Basic

```html
<ui-overlay-badge .state.label=${this.state.label} .state.tone=${this.state.tone}
  .state.position=${this.state.position}>
  <ui-icon .state.name=${'bell'}></ui-icon>
</ui-overlay-badge>
```

```js
static state = {
  label: '3',
  tone: 'danger',
  position: 'top-right',
};
```

## Examples

### Decorative

```html
<ui-overlay-badge .state.label=${this.state.label} .state.decorative=${this.state.decorative}
  .state.position=${this.state.position}>
  <ui-icon .state.name=${'bell'}></ui-icon>
</ui-overlay-badge>
```

```js
static state = {
  label: '3',
  decorative: true,
  position: 'top-right',
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | string | `''` | Forwarded to ui-badge. Empty, and not a dot, folds the badge away. |
| `tone` | string | `'neutral'` | Forwarded to ui-badge. Neutral follows the theme. A hue is for a count that is itself a warning. Any other word sets no tone.<br>Values: `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'` |
| `size` | string | `'sm'` | Forwarded to ui-badge. Any other word sets no size step.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `dot` | boolean | `false` | Forwarded to ui-badge. A dot with no label still shows, as ui-badge's round mark. |
| `surface` | string | `'contrast'` | Forwarded to ui-badge. contrast paints neutral in the theme's own text and page colours, and a hue in its bold step. solid is the tone's see-through tint. glass is the popup glass. opaque is a dark plate. bold is a solid palette fill. Empty is solid. Any other word draws the solid face.<br>Values: `'solid'`, `'glass'`, `'opaque'`, `'bold'`, `'contrast'` |
| `position` | string | `'top-right'` | The corner the badge centres on. It names a screen corner, so right to left the badge stays there. Empty is top-right. Any other word sets the attribute and places no corner.<br>Values: `'top-right'`, `'top-left'`, `'bottom-right'`, `'bottom-left'` |
| `pulseOnChange` | boolean | `false` | Forwarded to ui-badge. A later label change pulses the badge. |
| `decorative` | boolean | `false` | Hides the badge from assistive tech, for a count the content already names. Off, the badge is a live status. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Content the badge overlays (icon, avatar, button). |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--overlay-badge-offset-block` | `--overlay-badge-offset` | How far the badge sits in from the block edge of its corner. Falls back to --overlay-badge-offset, then 0. |
| `--overlay-badge-offset-inline` | `--overlay-badge-offset` | How far the badge sits in from the inline edge of its corner. Falls back to --overlay-badge-offset, then 0. |

## Scope

The badge rests folded in its corner. A label or a dot grows it in on the lead clock. Clearing both folds it away on the trail clock, and visibility flips only once that trail has landed. The last label and dot stay painted while it folds, so a cleared count does not empty the pill first and a cleared dot does not turn back into a pill. decorative sets aria-hidden on the badge. Position is one of the four corners, top-right by default. The corners are physical: right to left, the badge stays on the corner it names. --overlay-badge-offset pulls the badge in along both edges. --overlay-badge-offset-block and --overlay-badge-offset-inline set one edge each, and each falls back to --overlay-badge-offset.

## Convergence

MUST compose ui-badge. REJECTED: restyling a span as a badge, duplicating badge.css, a second badge renderer. Bindings are .state.key on the child (label/tone/size/dot/surface) — no fabricated render-local state bundle.

</i0-component-readme>
