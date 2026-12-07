<i0-component-readme name="svg-bands" tag="ui-svg-bands" version="1.0.1">

# svg-bands — `ui-svg-bands`

| Field | Value |
| --- | --- |
| **Tag** | `ui-svg-bands` |
| **Class** | `UISvgBands` |
| **Version** | 1.0.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A decorative edge. One path stretches across the box. Use it as a divider or a cap.

## Installation / Usage

### Basic

```html
<ui-svg-bands .state.shape=${'zigzag'} .state.tone=${'accent'}></ui-svg-bands>
```

## Examples

### A filled wave

```html
<ui-svg-bands
  .state.shape=${'wave'}
  .state.fill=${true}
  .state.flip=${true}></ui-svg-bands>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `shape` | string | `'zigzag'` | The silhouette. Any other word is zigzag.<br>Values: `'zigzag'`, `'battlement'`, `'steep'`, `'wave'`, `'scallop'`, `'cloud'`, `'bevel'`, `'diamond'`, `'ripple'`, `'notch'`, `'peaks'`, `'petal'`, `'steps'` |
| `segments` | number | `12` | How many repeats fit the width. A non-numeric value is read as 1. |
| `amplitude` | number | `0.7` | How tall the silhouette is, as a share of the view box. |
| `fill` | boolean | `false` | Closes the path so the band is a filled shape. |
| `flip` | boolean | `false` | Turns the silhouette over. |
| `tone` | string | `'accent'` | accent, success, warning, danger, info, neutral or current. Any other word keeps the accent colour.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'`, `'current'` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--band-height` | `1.5rem` | The block size of the band. |
| `--band-stroke` | `2` | Stroke width of an open path. |

</i0-component-readme>
