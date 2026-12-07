<i0-component-readme name="compare" tag="ui-compare" version="1.1.8">

# compare — `ui-compare`

| Field | Value |
| --- | --- |
| **Tag** | `ui-compare` |
| **Class** | `UICompare` |
| **Version** | 1.1.8 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

A before and after pair. A wipe clips the after image, or a fade blends the two.

## Installation / Usage

### Basic

```html
<ui-compare
  .state.before=${'/images/compare/before.svg'}
  .state.after=${'/images/compare/after.svg'}
  .state.value=${this.state.split}
  @compare:change=${this.handleChange}></ui-compare>
```

```js
// compare:change detail.data is value.
// compare:input detail.data is value, while the handle is moving.
static state = {
  split: 50,
};
handleChange(domEvent) {
  this.state.split = domEvent.detail.data.value;
}
```

## Examples

### Vertical

```html
<ui-compare
  .state.before=${'/images/compare/before.svg'}
  .state.after=${'/images/compare/after.svg'}
  .state.orientation=${'vertical'}
  .state.value=${this.state.split}
  @compare:change=${this.handleChange}></ui-compare>
```

```js
// compare:change detail.data is value.
static state = {
  split: 50,
};
handleChange(domEvent) {
  this.state.split = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | number | `50` | Split from 0 to 100. A drag writes it. el.value reads and writes it, clamped to that range. A write from code sends no event. |
| `orientation` | string | `'horizontal'` | horizontal splits left and right. vertical splits top and bottom. Any other word is horizontal.<br>Values: `'horizontal'`, `'vertical'` |
| `variant` | string | `'wipe'` | wipe clips the after image. transparency fades it and hides the handle. Any other word is wipe.<br>Values: `'wipe'`, `'transparency'` |
| `before` | string | `''` | Address of the before image. A path the app serves. beforeSrc writes this same key. Empty hides the image. |
| `after` | string | `''` | Address of the after image. A path the app serves. afterSrc writes this same key. Empty hides the image. |
| `beforeAlt` | string | `'Before'` | Alt text for the before image. |
| `afterAlt` | string | `'After'` | Alt text for the after image. |
| `aria` | object | `{}` | Screen-reader attributes on the handle. The name defaults to Compare. aria.label overrides it. orientation, valuemin, valuemax, and valuenow are the handle's own. |
| `slideOnHover` | boolean | `false` | The pointer moves the wipe without a press. Off for transparency. |
| `disabled` | boolean | `false` | The handle ignores pointer and keys. |
| `dragging` | boolean | `false` | True while the handle is pressed. The pointer writes it. A page does not bind it. |

## Slots

| Name | Description |
| --- | --- |
| `before` | Replaces the before image. Empty uses the before address. |
| `after` | Replaces the after image. Empty uses the after address. |

## Events

| Name | Data |
| --- | --- |
| `compare:input` | `value: number` |
| `compare:change` | `value: number` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--compare-position` | `50%` | Written from value as the wipe position. A page sets value. |
| `--compare-opacity` | `0.5` | Written from value as the fade. A page sets value. |

## Notes

`orientation` matches ui-tabs / ui-splitter / ui-slider: horizontal = drag left/right (vertical separator); vertical = drag up/down (horizontal separator). One pointer engine serves both.

</i0-component-readme>
