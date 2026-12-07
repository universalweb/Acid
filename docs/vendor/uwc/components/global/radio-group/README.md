<i0-component-readme name="radio-group" tag="ui-radio-group" version="1.2.7">

# radio-group — `ui-radio-group`

| Field | Value |
| --- | --- |
| **Tag** | `ui-radio-group` |
| **Class** | `UIRadioGroup` |
| **Version** | 1.2.7 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-radio-group — A set of radio buttons for picking one option. It is a managed wrapper over native radio inputs. The whole point vs ui-toggle-group (a segmented JS selector) is that this leans on the platform: native single-select grouping + arrow-key roving + a11y come free, scoped inside this one shadow root, so a constant `name` is safe. layout tile floats each option as a metro part in a grid that reflows, with a 16rem minimum column. The checked tile fills with --metro-hue and draws in --metro-ink. One glide ring follows the pointer and the keys, and a press scales it with the tile.

## Installation / Usage

### Basic

```html
<ui-radio-group
  .state.name=${'plan'}
  .state.legend=${'Plan'}
  .state.value=${this.state.plan}
  .state.items=${this.state.plans}
  @radio-group:change=${this.handlePlan}></ui-radio-group>
```

```js
// radio-group:change detail.data is value.
// Each item is one ui-radio-option. The group draws the rows.
static state = {
  plan: 'pro',
  plans: [
    {
      value: 'free',
      label: 'Free',
    },
    {
      value: 'pro',
      label: 'Pro',
      description: 'For a team',
    },
  ],
};
handlePlan(domEvent) {
  this.state.plan = domEvent.detail.data.value;
}
```

## Examples

### Horizontal

```html
<ui-radio-group
  .state.orientation=${'horizontal'}
  .state.value=${this.state.plan}
  .state.items=${this.state.plans}
  @radio-group:change=${this.handlePlan}></ui-radio-group>
```

```js
// radio-group:change detail.data is value.
static state = {
  plan: 'free',
  plans: [
    {
      value: 'free',
      label: 'Free',
    },
    {
      value: 'pro',
      label: 'Pro',
    },
  ],
};
handlePlan(domEvent) {
  this.state.plan = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Choices. Each is { value, label, description?, disabled? }. The group draws one ui-radio-option per item.<br>`value` string — Choice value.<br>`label` string — The choice.<br>`description?` string — A line under the label.<br>`disabled?` boolean — The choice cannot be picked. |
| `value` | string | `''` | The picked choice. A change writes it and emits radio-group:change. |
| `legend` | string | `''` | Text above the choices. Empty draws none. |
| `orientation` | string | `'vertical'` | vertical stacks the choices. horizontal puts them on one row. Anything else is vertical. layout tile ignores it and uses the grid.<br>Values: `'vertical'`, `'horizontal'` |
| `layout` | string | `''` | Empty is the list. tile floats each option as a metro part in a grid that reflows, with a 16rem minimum column. Anything else is the list. The checked tile fills with --metro-hue and draws in --metro-ink. One glide ring follows the pointer and the keys, and a press scales the ring with the tile.<br>Values: `''`, `'tile'` |
| `disabled` | boolean | `false` | Every choice ignores input. |
| `size` | string | `'md'` | sm, md or lg. Anything else is md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `tone` | string | `'info'` | Color of the picked control. These set the fill. Anything else leaves the info fill.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `mark` | string | `'ring'` | ring is the hollow circle and its dot. solid fills the whole circle. Any other value is ring.<br>Values: `'ring'`, `'solid'` |
| `motion` | string | `'settle'` | settle springs the dot in place. fly carries one filled thumb to the option you pick and lands it on that circle, the size of the ring's own dot. pop shrinks the disc where it is, then springs it open on the new option. Any other value is settle.<br>Values: `'settle'`, `'fly'`, `'pop'` |
| `name` | string | `''` | Form name. The radios inside the group already share one name. |
| `required` | boolean | `false` | The form rejects an empty choice. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `radio-group:change` | `value: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--radio-size` | `1.25rem` | Box of the round control. sm is 1.1rem. lg is 1.55rem. layout tile sets 1.5rem. |
| `--metro-hue` | `var(--chart-series-1)` | Fill of the checked tile. The owner sets it. Unset, the tile reads the first chart series. |
| `--metro-ink` | `oklch(0.2 0.02 250)` | Ink drawn on the checked tile, including the mark. |
| `--radio-hit` | `var(--hit-minimum, max(2.75rem, 44px))` | Minimum box of each choice, independent of the control size. |

## Form

Extends FormControl. A pick writes state.value, and a named group publishes that string. Nothing picked submits nothing, and required then sets valueMissing. The anchor is the checked radio, or the first. Each option input name stays opt inside this shadow.

## Tile

layout tile puts each option in a grid (data-grid, minimum column 16rem). The option is a metro part. The checked tile carries data-lit solid, fills with --metro-hue and draws in --metro-ink. One glide ring follows the pointer and the keys. A press scales the ring with the tile. The list layout hides the ring.

## Motion

Picking an option animates both radios. The new ring takes the tone and its dot springs past full size and settles. The old dot sinks and fades. A press dips the ring. mark solid fills the circle instead of drawing a dot. motion fly carries one thumb between the circles. motion pop shrinks the disc, then expands it on the option you picked. After the reader's first pick the host carries data-interacted, and each pick from then on sends a ring of the tone out from the control. An option checked when the page loads stays still. Reduced motion shows the states without movement.

## Notes

Rows are ui-radio-option children (light DOM, so every native input stays in THIS shadow root and groups by `name`). Selection is CONTROLLED but render-light: `value` is NOT a render dependency, so user clicks don't rebuild the inputs (no focus loss). A programmatic `.value` change is reconciled imperatively via `syncChecked`; only an `items` change re-renders the list.

</i0-component-readme>
