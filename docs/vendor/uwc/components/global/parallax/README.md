<i0-component-readme name="parallax" tag="ui-parallax" version="1.0.3">

# parallax — `ui-parallax`

| Field | Value |
| --- | --- |
| **Tag** | `ui-parallax` |
| **Class** | `UIParallax` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-parallax — Content that shifts at its own pace as the page scrolls. It is a declarative host for core Parallax. Slots default content onto a surface that translate-shifts with scroll. factor · axis (y|x). Uses this.parallax() (auto-cleaned on disconnect).

## Installation / Usage

### Basic

```html
<ui-parallax .state.factor=${0.18}>
  <p>Ridge</p>
</ui-parallax>
```

## Examples

### Across

```html
<ui-parallax .state.axis=${'x'} .state.factor=${0.3}>
  <p>Ridge</p>
</ui-parallax>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `factor` | number | `0.18` | How far the surface shifts relative to scroll. A non-finite value is read as 0.18. |
| `axis` | string | `'y'` | y shifts vertically. x shifts horizontally. Anything else is y.<br>Values: `'y'`, `'x'` |

## Slots

| Name | Description |
| --- | --- |
| `default` | The surface that shifts with scroll. |

</i0-component-readme>
