<i0-component-readme name="progress-bar" tag="ui-progress-bar" version="1.1.11">

# progress-bar — `ui-progress-bar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-progress-bar` |
| **Class** | `UIProgressBar` |
| **Version** | 1.1.11 |
| **Author** | Universal Web |
| **Date** | 2026-12-01 |

Linear progress bar. Determinate fill, segmented tracks, and indeterminate motion. ProgressLoader contract. With showValue off the bar reserves no room for a readout and draws at its own height. ramp heat warms the fill as the value climbs, and valueTooltip puts the exact percent in the track tooltip. label is the painted caption and the default accessible name, or Progress when the caption is empty. aria.label overrides the name. valuemin, valuemax, valuenow and valuetext stay owned.

## Installation / Usage

### Basic

```html
  <ui-progress-bar .state.value=${62} .state.label=${'Upload'}></ui-progress-bar>
```

```js
  import { UIProgressBar } from './index.js';
  const host = new UIProgressBar({
    value: 62,
    label: 'Upload',
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | number | `0` | The fill, between min and max. A value that is not a number reads as empty. null is indeterminate. |
| `min` | number | `0` | The low end of value. A value that is not a number reads as 0. |
| `max` | number | `100` | The high end of value. A value that is not a number reads as 100. A max that is not above min becomes min plus 1. |
| `indeterminate` | boolean | `false` | The bar sweeps and reports no value. value null does the same. |
| `animated` | boolean | `true` | The fill and an indeterminate sweep move. false paints them still. |
| `running` | boolean | `true` | An indeterminate sweep runs. false holds it. |
| `tone` | string | `'accent'` | The fill. Empty is accent. cyan is accent. Any other word is set and paints the default fill, the same cyan.<br>Values: `''`, `'primary'`, `'accent'`, `'success'`, `'danger'`, `'warning'`, `'info'`, `'neutral'` |
| `size` | string | `'md'` | The track height. xs is a hairline. Empty and any other word are md.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `variant` | string | `'solid'` | The fill's motion. Empty and any other word are solid.<br>Values: `'solid'`, `'striped'`, `'glow'`, `'pulse'`, `'liquid'` |
| `segmentShape` | string | `'none'` | none is one continuous bar. The other shapes are a row of segments. Empty and any other word are none.<br>Values: `'none'`, `'circle'`, `'round'`, `'square'`, `'triangle'` |
| `segments` | number | `12` | How many segments a shaped track draws. The bar uses 1 to 48. |
| `showValue` | boolean | `true` | The percent readout. false reserves no room for it and the bar draws at its own height. |
| `valuePosition` | string | `'auto'` | Where the readout sits. follow rides above the fill. inside-follow rides inside it. Empty and any other word are auto. showValue false reserves no place.<br>Values: `'auto'`, `'center'`, `'start'`, `'end'`, `'above'`, `'follow'`, `'inside-follow'` |
| `trackFit` | string | `'content'` | A shaped track hugs its segments, or fill stretches them. Empty and any other word are content. A continuous bar always fills.<br>Values: `'content'`, `'fill'` |
| `label` | string | `` | Painted caption. Also the accessible name when aria.label is empty. |
| `aria` | object | `{}` | Screen-reader attributes. aria.label overrides the caption name. valuemin, valuemax, valuenow and valuetext stay owned.<br>`label?` string — The bar name. Empty keeps the caption, or Progress. |
| `ramp` | string | `''` | heat warms the fill as the value climbs: the text colour up to half, then blue, yellow and orange, and red from 90%. The colour eases with the fill. Segments take the same colour. Empty and any other word keep the tone.<br>Values: `''`, `'heat'` |
| `tooltip` | string\|ComponentPartialTemplate\|ComponentHTMLTemplate\|Element | `''` | Hover hint on the track. Text, or rich content for a hover card. |
| `valueTooltip` | boolean | `false` | Adds the exact percent, to one decimal, to the track tooltip: 36.4% alone, or Context · 36.4% after tooltip text. Rich content and an indeterminate bar are left as they are. Pair it with showValue false to move the readout off the bar. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--ramp-color-0` |  | With ramp heat: the colour below the first stop. --ramp-color-1 to --ramp-color-4 and --ramp-stop-0 to --ramp-stop-4 move the rest of the ramp. Set them on the bar or an ancestor. The ramp lives in util-surface.css; see docs/library/styles/heat-ramp.md. |

## Heat ramp

ramp heat sets data-ramp on the bar and the fill ratio as --ramp-level, so the core ramp in util-surface.css computes the fill. The defaults hold the text colour up to 50%, reach blue at 60%, yellow at 70%, orange at 80%, and red at 90%, and stay red to 100%. --ramp-level is a registered number, and the bar transitions it on the fill's own curve, so a jump from 40% to 95% runs through blue, yellow and orange on the way rather than cutting straight to red. Reduced motion drops the transition. The tone is ignored while the ramp is on.

</i0-component-readme>
