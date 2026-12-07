<i0-component-readme name="tri-state-checkbox" tag="ui-tri-state-checkbox" version="1.1.6">

# tri-state-checkbox — `ui-tri-state-checkbox`

| Field | Value |
| --- | --- |
| **Tag** | `ui-tri-state-checkbox` |
| **Class** | `UITriStateCheckbox` |
| **Version** | 1.1.6 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-tri-state-checkbox — three-state box. Cycle is null (empty) → false (X) → true (check) → null. Icons swap per state via `unsetIcon` / `falseIcon` / `trueIcon` (ui-icon names) or slots `unset` / `false` / `true`.

## Installation / Usage

### Basic

```html
<ui-tri-state-checkbox
  .state.label=${'Reviewed'}
  .state.value=${this.state.flag}
  @tri-state-checkbox:change=${this.handleFlag}></ui-tri-state-checkbox>
```

```js
// tri-state-checkbox:change detail.data is value.
// From unset, a press goes to false, then true, then back to unset.
static state = {
  flag: null,
};
handleFlag(domEvent) {
  this.state.flag = domEvent.detail.data.value;
}
```

## Examples

### Rejected

```html
<ui-tri-state-checkbox
  .state.label=${'Rejected'}
  .state.value=${this.state.flag}
  @tri-state-checkbox:change=${this.handleFlag}></ui-tri-state-checkbox>
```

```js
// tri-state-checkbox:change detail.data is value.
static state = {
  flag: false,
};
handleFlag(domEvent) {
  this.state.flag = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | boolean\|null | `null` | null is unset, false is off, true is on. From unset, a press goes to false, then true, then back to unset. |
| `disabled` | boolean | `false` | Presses are ignored. |
| `invalid` | boolean | `false` | The invalid stroke. |
| `size` | string | `'md'` | sm, md or lg. Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `label` | string | `''` | Words beside the box. Empty leaves them out. |
| `description` | string | `''` | A second line. Empty leaves it out. |
| `unsetIcon` | string | `''` | Glyph for null. Empty draws the unset face. |
| `falseIcon` | string | `'x'` | Glyph for false.<br>Values: `'x'`, `'check'`, `'minus'`, `'circle'` |
| `trueIcon` | string | `'check'` | Glyph for true.<br>Values: `'check'`, `'x'`, `'minus'`, `'circle'` |
| `name` | string | `''` | Form name. |
| `required` | boolean | `false` | The form rejects an unset box. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Slots

| Name | Description |
| --- | --- |
| `unset` | Replaces the null face. |
| `false` | Replaces the off face. |
| `true` | Replaces the on face. |

## Events

| Name | Data |
| --- | --- |
| `tri-state-checkbox:change` | `value: boolean|null` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--tri-state-checkbox-size` | `1.125rem` | Box of the face. sm is 1rem. lg is 1.35rem. |
| `--tri-state-checkbox-radius` | `0.25rem` | Corner of the face. |
| `--tri-state-checkbox-border` | `color-mix(in oklch, var(--text-muted) 42%, transparent)` | Stroke of the unset face. |
| `--tri-state-checkbox-background` | `color-mix(in oklch, var(--background-panel, var(--background-body)) 70%, transparent)` | Fill of the unset face. |
| `--tri-state-checkbox-on-background` | `var(--text-main, oklch(0.2 0 0))` | Fill of the on face. |
| `--tri-state-checkbox-on-foreground` | `var(--background-body, oklch(0.98 0 0))` | Glyph color on the on face. |
| `--tri-state-checkbox-false` | `var(--color-danger, oklch(0.58 0.2 25))` | Color of the off face. |
| `--tri-state-checkbox-invalid` | `var(--color-danger, oklch(0.58 0.2 25))` | Stroke when invalid is on. |

## Form

Extends FormControl. The model is null, false, or true. Null submits nothing and is not filled. False is filled and submits the string false. Required and null sets valueMissing.

## Motion

Each value's icon arrives with the ui-icon entrance made for its glyph: the check is ticked, the x grows out from where its strokes meet, and any other glyph wipes in. An animation- name keeps its own recipe.

## Notes

ARIA: role=checkbox. aria-checked is only true|false — never mixed. mixed means partially checked, not empty. Unset and explicit false both announce unchecked. The named position (unset | false | true) is a light-DOM node (same tree as the host) wired with ariaDescribedByElements. Host Element IDL silently drops targets inside this component's shadow; IDREFs also cannot cross that boundary. No aria-description. Do not fold the state into aria-label.

</i0-component-readme>
