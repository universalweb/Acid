<i0-component-readme name="aura" tag="ui-aura" version="2.0.0">

# aura — `ui-aura`

| Field | Value |
| --- | --- |
| **Tag** | `ui-aura` |
| **Class** | `UIAura` |
| **Version** | 2.0.0 |
| **Author** | Universal Web |
| **Date** | 2026-11-25 |

A light on the element it holds: a ring of light that circles its edge (flowingBorder), or a soft light just outside it (glow), each in a style of its own.

## Installation / Usage

### Basic

```html
  <ui-aura></ui-aura>
```

```js
  import { UIAura } from './index.js';
  const host = new UIAura();
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | string | `'flowingBorder'` | The light. flowingBorder is a ring of light that circles the edge. glow is a soft light just outside the element. A ring style given here (beam, dual, rainbow, holo, gold or silver) is a flowingBorder in that style. Anything else is flowingBorder.<br>Values: `'flowingBorder'`, `'glow'` |
| `style` | string | `''` | The look the variant draws. flowingBorder takes beam (its default, one tail), dual (two tails across from each other), pair, rainbow, holo, gold or silver. glow takes soft (its default, one colour), pair, rainbow, holo, gold or silver. Empty, and a word the variant does not draw, give the variant's default.<br>Values: `''`, `'beam'`, `'dual'`, `'pair'`, `'rainbow'`, `'holo'`, `'gold'`, `'silver'`, `'soft'` |
| `size` | string | `'md'` | How thick the band is and how far a glow reaches. Anything else is md.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `tone` | string | `''` | A status tone for the light. Empty, and anything else, leaves the light untinted.<br>Values: `''`, `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `lit` | string | `'always'` | When the light shows. hover shows it under a pointer or while focus is inside, and off hides it. Anything else is always.<br>Values: `'always'`, `'hover'`, `'off'` |
| `duration` | number | `0` | One turn of the ring, or one orbit of the glow, in milliseconds. 0, and anything that is not a number above 0, keeps the style's own pace. |
| `ring` | string | `'beam'` | The ring style the band last showed. The aura writes it, so a ring fades out in its own style as the variant turns to glow.<br>Values: `'beam'`, `'dual'`, `'pair'`, `'rainbow'`, `'holo'`, `'gold'`, `'silver'` |

## Slots

| Name | Description |
| --- | --- |
| `(default)` | The element the light circles or glows around: a button, a card, any one element. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--aura-color` |  | One colour for the light. It wins over tone and the theme's colours in the beam, dual and pair rings and the soft and pair glows. |
| `--aura-radius` | `var(--radius-md, 0.5rem)` | The corner the light follows. Match the held element's own. |
| `--aura-size` |  | How thick the ring's band is, over the size step. |
| `--aura-spread` |  | How far the glow reaches, over the size step. |
| `--aura-fill` |  | The ground under the beam, dual and pair tails. Unset, a faint track. |

## Variants and styles

variant picks the light and style picks its look. Both lights are core recipes any box can carry, data-flow-border and data-glow. The ring sits in a band just outside the element and the glow is drawn past its edge, so the aura takes no room. The glow orbits the element and breathes, and nothing scales. prefers-reduced-motion holds the light still.

</i0-component-readme>
