<i0-component-readme name="stack" tag="ui-stack" version="1.1.1">

# stack — `ui-stack`

| Field | Value |
| --- | --- |
| **Tag** | `ui-stack` |
| **Class** | `UIStack` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-stack — flex layout primitive. The axis is orientation horizontal or vertical, and reverse flips it. All dims ride as data-* so they never collide with uwc.util class utilities (layer order: util BEATS components).

## Installation / Usage

### Basic

```html
<ui-stack .state.orientation=${this.state.orientation} .state.gap=${this.state.gap}>
  <p>First</p>
  <p>Second</p>
</ui-stack>
```

```js
static state = {
  orientation: 'vertical',
  gap: 'md',
};
```

## Examples

### A row

```html
<ui-stack
  .state.orientation=${this.state.orientation}
  .state.gap=${this.state.gap}
  .state.align=${this.state.align}>
  <p>Left</p>
  <p>Right</p>
</ui-stack>
```

```js
static state = {
  orientation: 'horizontal',
  gap: 'sm',
  align: 'center',
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | string | `'vertical'` | horizontal is a row. vertical is a column. Any other word is a column.<br>Values: `'vertical'`, `'horizontal'` |
| `reverse` | boolean | `false` | Flips the axis. |
| `gap` | string | `'md'` | A gap token. Any other word adds no gap.<br>Values: `'none'`, `'2xs'`, `'xs'`, `'sm'`, `'md'`, `'base'`, `'lg'`, `'xl'` |
| `align` | string | `'stretch'` | Cross-axis alignment. Any other word leaves it unset.<br>Values: `'start'`, `'center'`, `'end'`, `'stretch'`, `'baseline'` |
| `justify` | string | `'start'` | Main-axis alignment. Any other word leaves it unset.<br>Values: `'start'`, `'center'`, `'end'`, `'between'`, `'around'`, `'evenly'`, `'stretch'`, `'normal'` |
| `wrap` | boolean | `false` | Lets children wrap onto another line. |
| `inline` | boolean | `false` | The stack shrinks to its content instead of filling the row. |

## Slots

| Name | Description |
| --- | --- |
| `default` | The children laid out on the axis. |

</i0-component-readme>
