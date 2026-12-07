<i0-component-readme name="ai-feedback" tag="ui-ai-feedback" version="1.2.0">

# ai-feedback — `ui-ai-feedback`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-feedback` |
| **Class** | `UIAiFeedback` |
| **Version** | 1.2.0 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Thumbs-up and thumbs-down rating for one assistant turn. The first pick wins and locks the pair. Each thumb is a ui-icon-button toggle; the pick is pressed in its tone.

## Installation / Usage

### Basic

```html
  <ui-ai-feedback .state.messageId=${'m1'}></ui-ai-feedback>
```

```js
  import { UIAiFeedback } from './index.js';
  const host = new UIAiFeedback();
  host.state.messageId = 'm1';
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `messageId` | string | `''` | The turn being rated. It rides on ai-feedback:rate. |
| `value` | string | `''` | Empty is no pick. up and down press that thumb and lock the pair. Any other word locks both without pressing either. A host can seed it; a seeded value locks the pair like a pick. el.value reads and writes it; a write from code sends no event.<br>Values: `''`, `'up'`, `'down'` |
| `disabled` | boolean | `false` | Disables both thumbs. |

## Events

| Name | Data |
| --- | --- |
| `ai-feedback:rate` | `value: string, messageId: string` |

## Pick and lock

Both thumbs are ui-icon-button toggles (aria-pressed). A pick writes value, emits ai-feedback:rate once, and disables both thumbs. The picked thumb is pressed in primary (up) or danger (down) and keeps full strength with a tint of its tone; the other one dims like any disabled button.

## Related

- `ui-icon-button`
- `ui-ai-message`

</i0-component-readme>
