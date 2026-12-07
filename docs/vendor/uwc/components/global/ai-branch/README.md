<i0-component-readme name="ai-branch" tag="ui-ai-branch" version="1.0.2">

# ai-branch — `ui-ai-branch`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-branch` |
| **Class** | `UIAiBranch` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-ai-branch — message-version navigator (n/total) for regenerated responses. Hidden when count is less than 2.

## Installation / Usage

### Basic

```html
  <ui-ai-branch .state.index=${1} .state.count=${3}></ui-ai-branch>
```

```js
  import { UIAiBranch } from './index.js';
  const host = new UIAiBranch({ index: 1, count: 3 });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `index` | number | `0` | 0-based active version. Previous and next write it. A value past the last version is pulled back to it. |
| `count` | number | `0` | Total versions. The host hides when count is less than 2. |

## Events

| Name | Data |
| --- | --- |
| `ai-branch:change` | `index: number` |

</i0-component-readme>
