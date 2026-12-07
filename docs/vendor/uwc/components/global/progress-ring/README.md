<i0-component-readme name="progress-ring" tag="ui-progress-ring" version="1.2.7">

# progress-ring — `ui-progress-ring`

| Field | Value |
| --- | --- |
| **Tag** | `ui-progress-ring` |
| **Class** | `UIProgressRing` |
| **Version** | 1.2.7 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A circular progress ring, with an optional readout beside it. It is the circular ProgressLoader. Determinate arc, dashed/dots units, glow/spin/pulse, or an inline readout with the ring beside the number. The accessible name defaults to Progress. aria.label overrides it. valuemin, valuemax, valuenow and valuetext stay owned. label is not a state key.

## Installation / Usage

### Basic

```html
  <ui-progress-ring .state.value=${72}></ui-progress-ring>
```

```js
  import { UIProgressRing } from './index.js';
  const host = new UIProgressRing({
    value: 72,
  });
  document.body.append(host);
```

## Examples

### Small inline

```html
  <ui-progress-ring .state.value=${50} .state.size=${'sm'} .state.inline=${true}></ui-progress-ring>
```

```js
  import { UIProgressRing } from './index.js';
  const host = new UIProgressRing({
    value: 50,
    size: 'sm',
    inline: true,
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | number | `0` | Determinate progress on the min..max scale. |
| `min` | number | `0` | The low end of value. A value that is not a number reads as 0. |
| `max` | number | `100` | The high end of value. A value that is not a number reads as 100. A max that is not above min becomes min plus 1. |
| `indeterminate` | boolean | `false` | The ring sweeps and reports no value. value null does the same. The centre readout is left out. |
| `animated` | boolean | `true` | The sweep moves. false paints it still. |
| `running` | boolean | `true` | An indeterminate sweep runs. false holds it. |
| `size` | string | `'md'` | The box. sm is sized so 100% fits inside the hole. Empty and any other word are md. --ring-size overrides the box.<br>Values: `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `tone` | string | `'accent'` | The arc. cyan is accent. current takes the surrounding text colour for the arc and track. Empty and any other word are accent. A met threshold wins over tone.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'`, `'primary'`, `'current'` |
| `inline` | boolean | `false` | Place the ring beside the percentage on one line, size-matched to the text (50% ○). Same boolean as ui-field / ui-stack. CSS hook is data-ring-inline, not data-inline. |
| `variant` | string | `'solid'` | solid is one arc. dashed and dots are a ring of marks. glow, spin and pulse are motion on the arc. Empty and any other word are solid.<br>Values: `'solid'`, `'dashed'`, `'dots'`, `'glow'`, `'spin'`, `'pulse'` |
| `thickness` | number | `8` | Stroke width in SVG user units. |
| `showValue` | boolean | `true` | Centre (or inline) percentage readout. Left out while indeterminate. |
| `thresholds` | array | `[]` | Tone steps. Each is { at, tone }. The highest at the value has reached wins over tone. A rule with no tone cannot win. Ignored while indeterminate.<br>`at` number — The value this tone starts at.<br>`tone` string — The tone from here. Empty cannot win. |
| `unitCount` | number | `0` | How many dashes or dots that face draws. 0 uses 24 dashes or 18 dots. A finite count of 4 or more clamps to 4–48. Below 4 uses the face's own count. |
| `aria` | object | `{}` | Screen-reader attributes. The name defaults to Progress. aria.label overrides it. valuemin, valuemax, valuenow and valuetext stay owned.<br>`label?` string — The ring name. Empty keeps Progress. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Optional centre content. Hidden overlay when inline is false; sits with the readout when inline is true. |

## Events

| Name | Data |
| --- | --- |
| `progress-loader:change` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--ring-size` |  | Override the size-token box. Ignored when inline — the ring is 1lh. |

## Inline layout

state.inline (boolean, default false) — the house idiom shared with ui-field and ui-stack. When true the percentage sits in flow and the ring stands beside it at 1lh, reading 50% then the ring. The CSS flag is data-ring-inline so it cannot collide with layout-vocab data-inline. Size tokens no longer force a square. Most useful at size sm, valid at every size.

</i0-component-readme>
