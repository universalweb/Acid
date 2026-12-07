<i0-component-readme name="toggle" tag="ui-toggle" version="1.0.6">

# toggle — `ui-toggle`

| Field | Value |
| --- | --- |
| **Tag** | `ui-toggle` |
| **Class** | `UIToggle` |
| **Version** | 1.0.6 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-toggle — A button that stays pressed until it is pressed again. Not a switch (binary track) and not toggle-group. Emits toggle:change { pressed }.

## Installation / Usage

### Basic

```html
<ui-toggle
  .state.label=${'Bold'}
  .state.pressed=${this.state.bold}
  @toggle:change=${this.handleBold}></ui-toggle>
```

```js
// toggle:change detail.data is pressed.
static state = {
  bold: false,
};
handleBold(domEvent) {
  this.state.bold = domEvent.detail.data.pressed;
}
```

## Examples

### An icon

```html
<ui-toggle
  .state.variant=${'ghost'}
  .state.icon=${'italic'}
  .state.label=${'Italic'}
  .state.pressed=${this.state.italic}
  @toggle:change=${this.handleItalic}></ui-toggle>
```

```js
// toggle:change detail.data is pressed.
static state = {
  italic: false,
};
handleItalic(domEvent) {
  this.state.italic = domEvent.detail.data.pressed;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `pressed` | boolean | `false` | The button is on. A press flips it and emits toggle:change. |
| `value` | string | `'on'` | Token submitted while pressed. Empty submits on. |
| `disabled` | boolean | `false` | The button ignores presses. |
| `variant` | string | `'outline'` | outline, ghost, or solid, the filled face. Any other word draws the resting face.<br>Values: `'outline'`, `'ghost'`, `'solid'` |
| `size` | string | `'md'` | sm, md or lg. Any other word is drawn at md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `label` | string | `''` | Words on the button. Empty leaves them out. |
| `icon` | string | `''` | Glyph before the words. Empty draws none. |
| `name` | string | `''` | Form name. A pressed control publishes value. |
| `required` | boolean | `false` | The form rejects an unpressed control. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Extra content after the label. |

## Events

| Name | Data |
| --- | --- |
| `toggle:change` | `pressed: boolean` |

## Form

Extends CheckableControl. checkedKey is pressed. value is the token, default on. Unpressed submits nothing. Reset and restore return pressed. The button is the anchor.

</i0-component-readme>
