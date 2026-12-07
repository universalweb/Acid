<i0-component-readme name="progress-loader" tag="ui-progress-loader" version="1.0.6">

# progress-loader — `ui-progress-loader`

| Field | Value |
| --- | --- |
| **Tag** | `ui-progress-loader` |
| **Class** | `UIProgressLoader` |
| **Version** | 1.0.6 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One progress and loading indicator in several kinds: a ring of dots by default, an arc, or a bar. It is the unified ProgressLoader. Default kind ring is twelve stationary dots that fill as pies; arc is a thin rounded-cap stroke. Also bar and loading. Center slot for glow. label is the caption: forwarded to a bar, and the default accessible name (Loading on the host, ring and loading child; Progress on the bar). aria is forwarded. The host owns valuemin, valuemax and valuenow.

## Installation / Usage

### Basic

```html
  <ui-progress-loader .state.value=${72}>
    <ui-progress-glow .state.logo=${'I0'}></ui-progress-glow>
  </ui-progress-loader>
```

```js
  import { UIProgressLoader } from './index.js';
  const host = new UIProgressLoader({
    value: 72,
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | number | `0` | Determinate progress on the min..max scale. |
| `min` | number | `0` | Inclusive lower bound. |
| `max` | number | `100` | Inclusive upper bound. |
| `indeterminate` | boolean | `false` | Short rounded arc that sweeps while running. |
| `animated` | boolean | `true` | Boot-screen can disable motion. Fill still follows value. |
| `running` | boolean | `true` | An indeterminate sweep runs. false holds it. |
| `kind` | string | `'ring'` | ring is 12 stationary dots with a pie at the frontier. arc is a thin rounded stroke. bar and loading are a bar. Any other word is ring.<br>Values: `'ring'`, `'arc'`, `'bar'`, `'loading'` |
| `thickness` | number | `3.5` | Arc/ring stroke width in SVG user units. |
| `tone` | string | `'accent'` | The fill. cyan is accent. Empty and any other word are accent.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'`, `'primary'` |
| `label` | string | `''` | Caption. Forwarded to a bar child. Default accessible name when aria.label is empty. |
| `aria` | object | `{}` | Screen-reader attributes. Forwarded to the child. aria.label overrides the caption name. The host owns valuemin, valuemax and valuenow.<br>`label?` string — The loader name. Empty keeps the caption, then Loading or Progress for that face. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Center content. Nested ProgressLoader children inherit progress state. |

## Events

| Name | Data |
| --- | --- |
| `progress-loader:change` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--progress-loader-size` |  | Box size. Default 10rem. Boot-screen sets min(12rem, 56vw). |
| `--loader-ratio` |  | 0..1 fill. Written by the component from progress. |

## Stationary dots

kind ring (the default circular loader, including boot-screen) composes ui-progress-ring variant dots at unitCount 12. Determinate progress fills whole disks behind the frontier and a pie wedge on the one disk that is currently crossing — the ring does not rotate. Indeterminate keeps a chase on the fixed disks. prefers-reduced-motion kills the chase. kind arc remains the thin rounded-cap stroke.

</i0-component-readme>
