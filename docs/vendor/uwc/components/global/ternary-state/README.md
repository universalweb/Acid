<i0-component-readme name="ternary-state" tag="ui-ternary-state" version="2.1.2">

# ternary-state — `ui-ternary-state`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ternary-state` |
| **Class** | `UITernaryState` |
| **Version** | 2.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A three-way choice between positive, negative and neutral, shown as one segmented control. It is a pick built on ui-tabs (pill, toggleActive). Positive / negative / neutral map to tab ids. There is no separate arbitrary-N ternary tag — ui-tabs already handles arbitrary N.

## Installation / Usage

### Basic

```html
  <ui-ternary-state
    .state.display=${'icon-label'}
    .state.positiveLabel=${'Pass'}
    .state.negativeLabel=${'Fail'}
    .state.neutralLabel=${'Flag'}
    .state.value=${this.state.review}
    @ternary-state:change=${this.handleReview}></ui-ternary-state>
```

```js
  import { UITernaryState } from './index.js';
  const host = new UITernaryState({
    positiveLabel: 'Pass',
    negativeLabel: 'Fail',
    neutralLabel: 'Flag',
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `null` | Selected plate id, or null when a second press has collapsed the strip. el.value reads and writes it; a write sends no event. |
| `size` | string | `'md'` | sm, md or lg. Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `positiveLabel` | string | `''` | Words on the positive plate. Empty keeps positiveValue. |
| `negativeLabel` | string | `''` | Words on the negative plate. Empty keeps negativeValue. |
| `neutralLabel` | string | `''` | Words on the neutral plate. Empty keeps neutralValue. |
| `positiveValue` | string | `'positive'` | The id a positive pick writes. The plate shows it when positiveLabel is empty. |
| `negativeValue` | string | `'negative'` | The id a negative pick writes. The plate shows it when negativeLabel is empty. |
| `neutralValue` | string | `'neutral'` | The id a neutral pick writes. The plate shows it when neutralLabel is empty. |
| `positiveColor` | string | `''` | A CSS colour for the positive plate. Empty keeps the success tone. |
| `negativeColor` | string | `''` | A CSS colour for the negative plate. Empty keeps the danger tone.<br>Values: `''`, `'var(--color-success)'`, `'var(--color-danger)'`, `'var(--color-accent)'`, `'oklch(0.78 0.12 230)'` |
| `neutralColor` | string | `''` | A CSS colour for the neutral plate. Empty keeps the warning tone.<br>Values: `''`, `'var(--color-success)'`, `'var(--color-danger)'`, `'var(--color-accent)'`, `'oklch(0.78 0.12 230)'` |
| `display` | string | `'label'` | label shows the words. icon hands each plate to the pill tab's icon circle: the same room round the glyph, and the pill on the picked one is that circle. icon-label shows both. Any other word is label.<br>Values: `'label'`, `'icon'`, `'icon-label'` |
| `colorTarget` | string | `'fill'` | Where a plate colour lands. fill paints the indicator. icon paints the glyph and leaves the indicator. Any other word is fill.<br>Values: `'fill'`, `'icon'` |
| `positiveIcon` | string | `''` | Glyph on the positive plate when display is not label. Empty keeps the positive mark.<br>Values: `''`, `'check'`, `'x'`, `'minus'`, `'circle'` |
| `negativeIcon` | string | `''` | Glyph on the negative plate when display is not label. Empty keeps the negative mark.<br>Values: `''`, `'check'`, `'x'`, `'minus'`, `'circle'` |
| `neutralIcon` | string | `''` | Glyph on the neutral plate when display is not label. Empty keeps the partial mark.<br>Values: `''`, `'check'`, `'x'`, `'minus'`, `'circle'` |
| `indicatorMotion` | string | `'slide'` | Handed to the inner ui-tabs. slide moves the pill as one box. stretch leads with the edge the plate travels toward. Any other word is slide. The tone still eases.<br>Values: `'slide'`, `'stretch'` |
| `name` | string | `''` | Form name. A named strip publishes the selected plate id, and nothing while value is null. |
| `required` | boolean | `false` | The form rejects a strip with no plate selected. |
| `disabled` | boolean | `false` | Blocks every plate. A disabled fieldset does the same through formDisabled. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `ternary-state:change` | `value: string` |

## ui-tabs mapping

There is no separate arbitrary-N ternary tag. `ui-ternary-state` is three labeled plates on `ui-tabs` (`variant:'pill'`, `toggleActive`, `contentMode:'remote'`). Positive / negative / neutral map to tab ids (override via `*Value` keys). For N ≠ 3, use `ui-tabs` directly.

## CYCLE vs PICK

These controls look similar (a box or a chip that holds a value) and are not the same machine.

- **CYCLE** — one control; click advances an ordered pointer. The other states are hidden. `ui-checkbox` (`cycle: 'binary' | 'tri' | 'quad'`) is this machine. `ui-switch` is a paint/role preset of it. `ui-tri-state-checkbox` is a second cycle with a different 3-set (`null → false → true`), not `cycle:'tri'`.
- **PICK** — N options stay visible; click selects one. `ui-tabs` is this machine for arbitrary N. `ui-ternary-state` is the 3-key preset on `ui-tabs` (pill, `toggleActive`). `ui-radio-group` / `ui-toggle-group` are also pick, with different ARIA hosts.

There is no shared root component. An undocumented equivalence reads as a missing tag — it is not. Anyone wanting "an arbitrary-state component like ternary" wants `ui-tabs`.

## Form

Extends FormControl. A named strip publishes the selected plate id, and nothing while value is null; required then sets valueMissing. A reset puts back the value it held when it connected. The validity anchor is the active plate's button, else the first plate's.

</i0-component-readme>
