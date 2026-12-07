<i0-component-readme name="gauge" tag="ui-gauge" version="1.0.11">

# gauge — `ui-gauge`

| Field | Value |
| --- | --- |
| **Tag** | `ui-gauge` |
| **Class** | `UIGauge` |
| **Version** | 1.0.11 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-gauge — A semicircular dial with its reading under the arch. The readout is centred under the arch by default; below places it after the dial. The arcs carry the built-in tooltip. Distinct from ui-progress-ring. Real SVG template + bound attrs (sparkline pattern) — no ^html string builder. Live: .state.value eases via chartMotion. aria-valuenow stays on the target value (not mid-tween paint).

## Installation / Usage

### Basic

```html
  <ui-gauge .state.value=${72} .state.label=${'CPU'} .state.unit=${'%'}
    .state.thresholds=${[{ at: 80, tone: 'danger' }]}></ui-gauge>
```

```js
  import { UIGauge } from './index.js';
  const host = new UIGauge({ value: 72, label: 'CPU', unit: '%' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | number | `0` | The reading; a change eases the arc to it. |
| `min` | number | `0` | Range floor. |
| `max` | number | `100` | Range ceiling. |
| `label` | string | `''` | Caption under the value when showLabel is on. The accessible name defaults to this, or Gauge. |
| `aria` | object | `{}` | Screen-reader attributes. aria.label overrides the caption name. valuemin, valuemax and valuenow stay owned. Zero is a real reading.<br>`label?` string — The accessible name. It replaces the caption, or Gauge. The value keys stay owned. |
| `unit` | string | `''` | Suffix on the value text. |
| `tone` | string | `'accent'` | The arc tone when no threshold matches. Any other word is accent.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `thresholds` | array | `[]` | [{ at, tone }]: the highest `at` the value reaches picks the tone. |
| `readoutPosition` | string | `'overlay'` | overlay centres the value and the label under the arch. below places them after the dial. Any other word is overlay.<br>Values: `'overlay'`, `'below'` |
| `showTip` | boolean | `true` | Hover tooltip on the arcs: label, value, and percent of the range. False leaves it empty, which shows none. |
| `showValue` | boolean | `true` | The reading under the arch, or after the dial. false hides it. |
| `showLabel` | boolean | `true` | The caption under the reading. false hides it, and an empty label hides it too. |
| `animate` | boolean | `true` | Tweens a value change. false paints the next reading at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `selectedId` | string | `''` | 'value' while the value arc is selected, '' when none. A click on the arcs toggles it. |

## Events

| Name | Data |
| --- | --- |
| `gauge:select` | `id: 'value', item: null, label: string, value: number (the target, not a mid-tween paint), min: number, max: number, pct: number (0-100 of the range), index: 0, mark: 'value', selected: boolean` |

## Keyboard

There is no key walk. The gauge is one role="meter" value, and an application role would stop screen readers reading the value.

</i0-component-readme>
