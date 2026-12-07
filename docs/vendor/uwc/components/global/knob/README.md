<i0-component-readme name="knob" tag="ui-knob" version="2.2.1">

# knob — `ui-knob`

| Field | Value |
| --- | --- |
| **Tag** | `ui-knob` |
| **Class** | `UIKnob` |
| **Version** | 2.2.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

A round dial you turn by dragging or with the keys to set a number, with its value on the hub and an arc around it. The hub is solid with a triangular pointer moulded onto its edge, the value arc is a thin 270°, and an optional ring of selectable ticks sits around it. Boundary mode pins a mid origin at 12 o'clock. role=slider with arrows, Home/End, PageUp/PageDown.

## Installation / Usage

### Basic

```html
  <ui-knob .state.value=${40} .state.min=${0} .state.max=${100}
    .state.step=${1} @knob:change=${this.onLevel}></ui-knob>
```

```js
  import { UIKnob } from './index.js';
  const host = new UIKnob({ value: 40, min: 0, max: 100 });
  document.body.append(host);
  host.stepUp();
```

## Examples

### Selectable ticks

```html
  <ui-knob .state.min=${0} .state.max=${100} .state.step=${10}
    .state.ticks=${true} .state.valueTemplate=${'{value}%'}></ui-knob>
  <ui-knob .state.ticks=${[{ value: 0, label: 'Off' }, { value: 50, label: 'Half' }, { value: 100, label: 'Max' }]}></ui-knob>
```

### Boundary mode

```html
  <ui-knob .state.min=${-50} .state.max=${50} .state.mid=${0}
    .state.value=${-20} .state.step=${5} .state.ticks=${true}></ui-knob>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | number | `0` | Current value. Snapped onto the step grid and clamped at connect. |
| `min` | number | `0` | Lower bound. Sits at the start of the sweep (7 o'clock). |
| `max` | number | `100` | Upper bound. Sits at the end of the sweep (5 o'clock). |
| `mid` | number\|null | `null` | Boundary origin. A finite value STRICTLY between min and max turns boundary mode on: the mid pins to 12 o'clock, min takes the left half of the sweep and max the right, and the value arc fills outward from the mid. null / undefined / out of range leaves boundary mode off. |
| `step` | number | `1` | Value grid. Drag, keys, stepUp/stepDown and tick values all snap to it. |
| `ticks` | boolean\|number\|array | `false` | The selectable tick ring. true = one tick per step, thinned by a whole-step stride once the grid exceeds 61 ticks. A number = that many evenly spaced ticks. An array of { value, label? } = explicit ticks; every value is quantized onto the step grid and deduped, and label rides as the tick's tooltip.<br>`value` number — The tick. It snaps onto the step grid.<br>`label?` string — The hover text. Empty shows none. |
| `size` | number | `100` | Diameter in CSS px-equivalent, applied as rem. Hub, pointer, ticks and the readout all scale from it. |
| `strokeWidth` | number | `6` | Arc thickness in viewBox units (the dial is a 100-unit box), clamped to 2–10. The ceiling is geometry, not taste: the band is centred on the ring radius, so a fatter stroke eats inward past the pointer triangle's apex and outward into the tick ring. |
| `valueTemplate` | string | `'{value}'` | Hub readout. {value} is replaced. Also drives aria-valuetext. |
| `showValue` | boolean | `true` | Paint the readout over the hub. |
| `valueColor` | string | `''` | Optional arc and pointer colour, any CSS colour or token, written through to --visualization. Empty keeps the theme. |
| `rangeColor` | string | `''` | Optional track and tick colour, written through to --knob-track. Empty keeps the theme. |
| `textColor` | string | `''` | Optional readout colour, written through to --knob-text-color. Empty keeps the theme. |
| `label` | string | `''` | aria-label on the host slider. |
| `labelledBy` | string | `''` | aria-labelledby on the host slider. |
| `name` | string | `''` | Reflected to a host name attribute so an app's own form serialization can find the control. Native form submission is not implemented. |
| `tabindex` | number | `0` | Host tab index. Forced to -1 while disabled. |
| `readonly` | boolean | `false` | Display the value; ignore drag, keys, ticks and the stepper. Stays focusable. |
| `disabled` | boolean | `false` | Non-interactive and out of the tab order. |
| `editable` | boolean | `true` | A press on the value in the hub, or Enter on the knob, opens a field that takes a typed number. false keeps the readout still. See Typing a value. |
| `typing` | boolean | `false` | True while the typed-value field is open. The knob writes it. |
| `words` | object | `{}` | Host words over the defaults, one key at a time.<br>`typeValue?` string — The typed-value field's accessible name. The default is Type a value. |

## Events

| Name | Data |
| --- | --- |
| `knob:input` | `value: number` |
| `knob:change` | `value: number` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `stepUp()` | `boolean` | Move one step toward the maximum and emit knob:change when the value changes. False when the knob is locked or the value stays. |
| `stepDown()` | `boolean` | Move one step toward the minimum and emit knob:change when the value changes. False when the knob is locked or the value stays. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--visualization` |  | Value arc + pointer colour. The shared viz-colour channel (same name ui-progress-ring uses); valueColor writes it inline. |
| `--knob-track` |  | Range arc + resting tick colour; rangeColor writes it inline. |
| `--knob-text-color` |  | Hub readout colour; textColor writes it inline. |
| `--knob-hub-bg` |  | Solid hub fill behind the readout. |
| `--knob-size` |  | Dial diameter, written inline from the size state key. Every overlay ratio below multiplies it. |
| `--knob-angle` |  | Current value as a CSS angle, written inline. Rotates the pointer. |
| `--knob-ring-radius` |  | Arc radius as a ratio of --knob-size (0.37). Mirrors RING_RADIUS in index.js — change one, change both. |
| `--knob-hub-size` |  | Hub diameter as a ratio of --knob-size. |
| `--knob-pointer-length` |  | Pointer triangle height (hub edge to apex) as a ratio of --knob-size. |
| `--knob-pointer-width` |  | Pointer triangle base width as a ratio of --knob-size. |
| `--knob-pointer-inset` |  | How far the triangle's base sinks into the hub edge, as a ratio of --knob-size, so the two read as one moulded piece with no seam. There is deliberately no orbit-radius variable: the offset is derived from hub size, inset and length inside the transform, so retuning the hub cannot detach the pointer. |
| `--knob-tick-radius` |  | Tick ring radius as a ratio of --knob-size. |
| `--knob-tick-length` |  | Tick mark length as a ratio of --knob-size. |
| `--knob-tick-width` |  | Tick mark width as a ratio of --knob-size (floored at 1px). |
| `--knob-tick-hit` |  | Transparent tick hit box as a ratio of --knob-size — sized for a finger while the mark stays hairline. |
| `--knob-origin-length` |  | Boundary-mode origin detent length as a ratio of --knob-size. |

## Form

Extends FormControl. The model is a number and it publishes as a string. Zero is filled. A fieldset disable blocks the drag and the keys.

## Not a variant of ui-progress-ring or ui-gauge

ui-progress-ring is display-only (role=progressbar, optional spinner, no pointer or keyboard to SET a value). ui-gauge is a semi-circular chart with eased paint — also display-only. ui-knob is an INPUT: role=slider, aria-valuenow/min/max, drag maps angle to a stepped number, arrows/Home/End/Page and stepUp()/stepDown() mutate value, and every commit emits knob:change. Wrapping either display component would put a progressbar inside a slider and still leave the input contract unsolved.

## Geometry

A 270° sweep with a 90° dead gap at the bottom, symmetric about 12 o'clock. The sweep is a module constant, NOT a prop: boundary mode pins the mid origin to top-centre, which only holds while the sweep stays symmetric.

The gap is inert during a drag — a pointer that wanders into it holds the last value instead of snapping min↔max. Only the opening press clamps to the nearer end.

The SVG paints in a 0 0 100 100 viewBox and the HTML overlay (hub, pointer, ticks, origin detent) is positioned from --knob-size by the ratio custom properties above. RING_RADIUS in index.js and --knob-ring-radius in index.css are the same number twice — change one, change both.

The pointer is a CSS clip-path triangle, not a floating bar: its base sinks --knob-pointer-inset into the hub's edge and its apex points out at the arc, so hub and pointer read as one moulded piece the way a hardware knob does. Its orbit radius is derived from the hub size rather than hand-set, so retuning the hub cannot detach it. The arc is deliberately thin (default stroke 6 of 100 units) and capped at 10 — past that the band reaches the apex on the inside and the ticks on the outside.

## Boundary mode

Give mid a finite value strictly between min and max and boundary mode turns itself on — there is no separate flag. The mid sits at 12 o'clock, min owns the left half of the sweep, max the right, and the value arc grows out of the top centre in whichever direction the value went. The two halves are equal in SWEEP, not in value: min 0 / max 20 / mid 5 puts 2.5 at -67.5° and 12.5 at +67.5°.

mid is a visual origin, never a bound: aria-valuemin and aria-valuemax keep reporting min and max, Home still goes to min and End to max.

## Ticks are selectable

Each tick is a transparent, finger-sized hit box carrying a hairline mark; pressing one commits that exact value and emits knob:change. Tick values are quantized onto the step grid when the ring is built, so a tick can never produce an illegal value, and an array entry that lands on an occupied slot is deduped away.

Ticks are tabindex="-1" and aria-hidden: the host is the single keyboard interface, and 61 unlabeled buttons in front of it would be hostile. An array entry's label rides as the tick's tooltip rather than as inline text, so a dense ring never disturbs the dial's layout.

Ticks are a static scale — they do not repaint per value. The arc, the pointer and the readout carry the live value, which keeps a drag at O(1) DOM writes.

## Scope

min, max, step, size, strokeWidth, valueTemplate, showValue, editable, readonly, disabled, name, tabindex, aria-label / aria-labelledby, and the keyboard slider contract.

valueColor / rangeColor / textColor are pass-through custom properties rather than hard-coded fills, so a theme still owns the default. Also: mid boundary mode, the selectable tick ring, stepUp() / stepDown(), and a live knob:input beside the committed knob:change.

## Convergence

Reuses the framework's own machinery rather than re-inventing it: this.partial light rows + list('tickItems') for the tick ring (the ui-legend row shape, which is also where the (domEvent, item) handler signature comes from), the built-in tooltip= behavior for tick labels, --visualization as the viz colour channel (ui-progress-ring), and the slider's reconfigure()/normalizeSeed()/render-buffer shape for the tick grid.

REJECTED: importing polarToCartesian from global/charts/chartMath.js — after the ticks and pointer moved to CSS rotation the only polar consumer left is two arc endpoints inside one local arcPath(), which is not worth coupling a form control to the chart module, and chartMath has no analog for the piecewise mid mapping. REJECTED: donutArcPath — it builds a FILLED wedge with butt ends, not a round-capped stroked arc. REJECTED: naming the ring "marks" to match ui-slider — slider marks are decorative, knob ticks are selectable, so only the { value, label? } SHAPE is shared. REJECTED: a per-tick "on/off" fill — a light row only re-runs when its list key is written, so lighting ticks would mean rewriting the whole array on every drag move.

## Typing a value

While editable, a press on the readout, or Enter on the knob, swaps in a field holding the value. It keeps only digits, one decimal point and a leading minus, typed or pasted. Enter or leaving the field sets the number on the step grid inside min and max, and emits knob:input and knob:change when the value changes. Escape keeps the old value. Enter and Escape hand focus back to the knob. Keys stay in the field, so the arrows move the caret and not the dial. A readonly or disabled knob, or one with showValue false, opens no field. The numberDraft(text) export of the module is the character filter.

</i0-component-readme>
