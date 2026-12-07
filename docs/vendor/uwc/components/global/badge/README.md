<i0-component-readme name="badge" tag="ui-badge" version="1.4.0">

# badge — `ui-badge`

| Field | Value |
| --- | --- |
| **Tag** | `ui-badge` |
| **Class** | `UIBadge` |
| **Version** | 1.4.0 |
| **Author** | Universal Web |
| **Date** | 2026-11-24 |

A short status or count label. Tone, size, and surface set the face. A dot is a mark beside the label. A long label is cut with an ellipsis, so the badge never grows past its box, and while it is cut its tooltip holds the whole label; a tooltip of its own says more and always shows. It does not animate unless asked: intro plays a core intro once, and pulseOnChange pulses a changed label.

## Installation / Usage

### Basic

```html
<ui-badge .state.label=${'New'} .state.tone=${'info'}></ui-badge>
```

## Examples

### A count

```html
<ui-badge
  .state.dot=${true}
  .state.label=${'3'}
  .state.size=${'sm'}
  .state.tone=${'danger'}></ui-badge>
```

### A live count that springs in and pulses

```html
<ui-badge
  .state.label=${'12'}
  .state.tone=${'info'}
  .state.intro=${'spring-in'}
  .state.pulseOnChange=${true}></ui-badge>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `dot` | boolean | `false` | Draws a mark beside the label. With no label the badge is the mark itself: a round dot one em across, filled in its tone. |
| `label` | string | `''` | The text. A label wider than the badge's box ends in an ellipsis and never grows the box; hovering a cut label shows the whole text. |
| `tooltip` | string | `''` | Words on hover that say more than the label, always shown. Empty makes the badge repeat its label on hover, and only while the label is cut. |
| `size` | string | `'md'` | Any other word sets no size step.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `tone` | string | `'neutral'` | Any other word sets no tone.<br>Values: `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'` |
| `surface` | string | `'solid'` | solid is the tone's see-through tint. glass is the popup glass with a shadow. opaque is a dark grey plate that reads over any fill (a hue that changes under it, a tint, a photo): nothing shows through, so it takes no blur. The plate is a picture ground (data-picture-ground): its neutral ink is light and a tone takes its picture step in every theme, and a tone keeps its rim. bold is a solid fill in a palette hue, written in the palette's one dark ink, the face of a launcher tile: a tone picks its palette step, and neutral or any other tone takes a light grey. contrast is bold whose neutral follows the theme: the theme's text colour as the fill and its page colour as the ink, so a light theme gets a dark plate and a dark theme a light one. A hue keeps its bold step. Empty is solid. Any other word draws the solid face.<br>Values: `'solid'`, `'glass'`, `'opaque'`, `'bold'`, `'contrast'` |
| `intro` | string | `''` | A core intro animation, named without its animation- prefix, played once on first paint. spring-in is the badge's springy pop. Empty plays none. Any other animation- name works.<br>Values: `''`, `'spring-in'`, `'pop-in'`, `'fade-in'`, `'zoom-in'` |
| `pulseOnChange` | boolean | `false` | A later change of a label that was not empty pulses the badge once. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--badge-neutral-bg` | `color-mix(in oklab, var(--text-main) 8%, transparent)` | Fill of the neutral tone. |
| `--badge-neutral-border` | `color-mix(in oklab, var(--text-main) 15%, transparent)` | Border of the neutral tone. |
| `--badge-neutral-text` | `currentColor` | Text of the neutral tone. |
| `--badge-opaque-bg` | `oklch(0.23 0 0)` | The plate of surface opaque. |
| `--badge-opaque-border` | `oklch(0.34 0 0)` | The rim of a neutral opaque badge. A tone keeps its own rim. |
| `--badge-opaque-text` | `var(--text-main)` | The ink of a neutral opaque badge. Unset, it is the picture ground's light ink, because it cannot borrow the colour under it. |
| `--badge-bold-fill` | `the tone's palette step` | The fill of surface bold. An owner hands its own hue down through it, as a launcher tile does. |
| `--badge-bold-ink` | `oklch(0.2 0.02 250)` | The ink of surface bold. Every palette step shares one lightness, so this one ink reads on each. |
| `--badge-contrast-fill` | `var(--text-main)` | The fill of a neutral contrast badge: the theme's text colour. |
| `--badge-contrast-ink` | `var(--background-body)` | The ink of a neutral contrast badge: the theme's page colour. |
| `--badge-glass-filter` | `blur(3px)` | The backdrop filter on the face. Every tone is a see-through tint, so what shows through it is slightly blurred. styles/variables.css sets it from --slight-glass-filter; a heavier blur frosts it more (a mark over a still sets blur(0.5rem)), and none turns it off. The glass surface keeps the popup frost. Reduced motion leaves the frost. |

</i0-component-readme>
