<i0-component-readme name="toggle-option" tag="ui-toggle-option" version="1.0.3">

# toggle-option — `ui-toggle-option`

| Field | Value |
| --- | --- |
| **Tag** | `ui-toggle-option` |
| **Class** | `UIToggleOption` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-toggle-option — one option of a ui-toggle-group: a value and label, shown pressed while active. A press emits toggle-group:select.

## Installation / Usage

### Basic

```html
<ui-toggle-group
  .state.value=${this.state.mode}
  .state.items=${this.state.modes}
  @toggle-group:change=${this.handleMode}></ui-toggle-group>
```

```js
// ui-toggle-group draws one ui-toggle-option per item. A page does not place the row.
// toggle-group:change detail.data is value, values, source.
static state = {
  mode: 'on',
  modes: [
    {
      value: 'off',
      label: 'Off',
    },
    {
      value: 'on',
      label: 'On',
    },
  ],
};
handleMode(domEvent) {
  this.state.mode = domEvent.detail.data.value;
}
```

## Examples

### Disabled

```html
<ui-toggle-group
  .state.value=${this.state.mode}
  .state.items=${this.state.modes}
  @toggle-group:change=${this.handleMode}></ui-toggle-group>
```

```js
// A disabled item ignores its own press. The group still owns the value.
// toggle-group:change detail.data is value, values, source.
static state = {
  mode: 'off',
  modes: [
    {
      value: 'off',
      label: 'Off',
    },
    {
      value: 'on',
      label: 'On',
      disabled: true,
    },
  ],
};
handleMode(domEvent) {
  this.state.mode = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `''` | The choice key. toggle-group:select carries it. The group matches the row by this. |
| `label` | string | `''` | The choice words. Empty shows value. |
| `active` | boolean | `false` | The row is the picked one. The group writes it. |
| `disabled` | boolean | `false` | This choice ignores presses. |

## Events

| Name | Data |
| --- | --- |
| `toggle-group:select` | `value: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--toggle-option-font` | `var(--text-sm)` | Type size of the choice. |
| `--toggle-option-padding` | `0.4rem 0.8rem` | Padding inside the choice. |
| `--toggle-option-pressed-bg` | `transparent` | Fill of the picked choice. |

</i0-component-readme>
