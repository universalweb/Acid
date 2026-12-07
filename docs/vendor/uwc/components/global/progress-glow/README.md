<i0-component-readme name="progress-glow" tag="ui-progress-glow" version="1.1.4">

# progress-glow — `ui-progress-glow`

| Field | Value |
| --- | --- |
| **Tag** | `ui-progress-glow` |
| **Class** | `UIProgressGlow` |
| **Version** | 1.1.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Progress-tracking halo behind a center mark. Mini ProgressLoader for boot-screen chrome. The accessible name defaults to Loading. aria.label overrides it. valuemin, valuemax and valuenow stay owned. label is not a state key.

## Installation / Usage

### Basic

```html
  <ui-progress-glow .state.value=${72} .state.logo=${'I0'}></ui-progress-glow>
```

```js
  import { UIProgressGlow } from './index.js';
  const host = new UIProgressGlow({
    value: 72,
    logo: 'I0',
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | number | `0` | Determinate progress on the min..max scale. |
| `min` | number | `0` | Inclusive lower bound. |
| `max` | number | `100` | Inclusive upper bound. |
| `indeterminate` | boolean | `false` | Mid-strength halo with a breathe pulse while running. |
| `animated` | boolean | `true` | Boot-screen can disable motion. Halo still tracks value. |
| `running` | boolean | `true` | An indeterminate sweep runs. false holds it. |
| `logo` | string | `'I0'` | Center mark. Left out when the default slot is filled. |
| `aria` | object | `{}` | Screen-reader attributes. The name defaults to Loading. aria.label overrides it. valuemin, valuemax and valuenow stay owned.<br>`label?` string — The bar name. Empty keeps Loading. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Optional center content. Replaces the I0 mark. |

## Events

| Name | Data |
| --- | --- |
| `progress-loader:change` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--progress-glow-size` |  | Box size. Default 5.5rem. Nested in ui-progress-loader: 50%. |
| `--loader-ratio` |  | 0..1 glow strength. Written by the component from progress. |

</i0-component-readme>
