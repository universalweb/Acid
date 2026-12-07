<i0-component-readme name="plus-minus" tag="ui-plus-minus" version="1.1.1">

# plus-minus — `ui-plus-minus`

| Field | Value |
| --- | --- |
| **Tag** | `ui-plus-minus` |
| **Class** | `UIPlusMinus` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-plus-minus — plus/minus glyph. Two ui-icon minus bars share one cell: the second rotates 90deg out of the first (plus) and back onto it (minus). Rest 90deg = plus; 0deg = minus. Minus on `.state.minus`, an ancestor's `--ui-plus-minus-turn: 0deg`, or a hover where the pointer can hover (touch waits for the press). motion picks fold, spin or close.

## Installation / Usage

### Basic

```html
<ui-plus-minus .state.minus=${this.state.collapsed}></ui-plus-minus>
```

```js
static state = {
  collapsed: false,
};
```

## Examples

### Minus

```html
<ui-plus-minus .state.minus=${this.state.collapsed}></ui-plus-minus>
```

```js
static state = {
  collapsed: true,
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `minus` | boolean | `false` | Off draws a plus. On draws a minus. |
| `size` | string | `'sm'` | The ui-icon steps. Empty is sm. Any other word is set on the icon and draws no step.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `motion` | string | `'fold'` | fold lays the second bar down. spin also turns the whole glyph half over. close keeps the bars crossed and turns the plus an eighth into a cross, for add-and-dismiss buttons. Rides as data-motion. Every motion is a transform. Empty and any other word are fold.<br>Values: `'fold'`, `'spin'`, `'close'` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--ui-plus-minus-turn` |  | How far the second bar stands: 90deg is the plus, 0deg the minus. A parent that owns the open state sets 0deg on itself. |
| `--plus-minus-duration` |  | The turn's length. Defaults to --duration-slower. |
| `--plus-minus-ease` |  | The turn's curve. Defaults to --ease-spring-subtle. |

</i0-component-readme>
