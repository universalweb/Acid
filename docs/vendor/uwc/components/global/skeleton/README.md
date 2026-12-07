<i0-component-readme name="skeleton" tag="ui-skeleton" version="1.0.4">

# skeleton — `ui-skeleton`

| Field | Value |
| --- | --- |
| **Tag** | `ui-skeleton` |
| **Class** | `UISkeleton` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Placeholder bars while content loads. text draws lines. rect and circle draw one block.

## Installation / Usage

### Basic

```html
<ui-skeleton .state.lines=${3}></ui-skeleton>
```

## Examples

### A block

```html
<ui-skeleton
  .state.variant=${'rect'}
  .state.height=${'4rem'}
  .state.radius=${'0.5rem'}></ui-skeleton>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | string | `'1em'` | Block size of each bar. |
| `lines` | number | `1` | How many lines the text variant draws. The last line is shorter. |
| `radius` | string | `'0.25rem'` | Corner radius of each bar. |
| `variant` | string | `'text'` | text draws one line for each count and shortens the last. circle is a disc. rect uses the radius token. Any other word is one bar at the text line's own radius.<br>Values: `'text'`, `'circle'`, `'rect'` |
| `width` | string | `'100%'` | Inline size of a bar. The last text line stays at 70%. |
| `lineItems` | array | `[]` | Written from lines and variant. A page does not bind it.<br>`id` number — The line place. The list keys by it.<br>`taper` boolean — True draws the last line of a multi-line text skeleton shorter. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--skeleton-base` | `color-mix(in oklab, var(--text-main) 6%, transparent)` | The bar fill. |

</i0-component-readme>
