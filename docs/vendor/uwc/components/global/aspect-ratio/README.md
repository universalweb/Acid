<i0-component-readme name="aspect-ratio" tag="ui-aspect-ratio" version="1.0.2">

# aspect-ratio — `ui-aspect-ratio`

| Field | Value |
| --- | --- |
| **Tag** | `ui-aspect-ratio` |
| **Class** | `UIAspectRatio` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-aspect-ratio — Keeps its content at a fixed width-to-height ratio. ratio is a number (16/9 → 1.777…) or "W/H" string.

## Installation / Usage

### Basic

```html
<ui-aspect-ratio .state.ratio=${'16/9'}>
  <p>Frame</p>
</ui-aspect-ratio>
```

## Examples

### A square

```html
<ui-aspect-ratio .state.ratio=${1}>
  <p>Frame</p>
</ui-aspect-ratio>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `ratio` | string\|number | `'16/9'` | A positive number, or a W/H string such as 16/9, 4/3 or 1/1. Other such values work. Anything else falls back to 16/9. |

## Slots

| Name | Description |
| --- | --- |
| `default` | The framed content. |

</i0-component-readme>
