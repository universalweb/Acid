<i0-component-readme name="empty-state" tag="ui-empty-state" version="1.2.2">

# empty-state — `ui-empty-state`

| Field | Value |
| --- | --- |
| **Tag** | `ui-empty-state` |
| **Class** | `UIEmptyState` |
| **Version** | 1.2.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-empty-state — the placeholder for a view with no content: an icon, a heading ('Nothing here yet' by default), a hint, and an optional action. The action is a ui-button (primary, small) that emits empty-state:action. Each optional part is in the DOM only while its text is set.

## Installation / Usage

### Heading, hint and an action

```html
  <ui-empty-state
    .state.heading=${'No results'}
    .state.hint=${'Try a different search.'}
    .state.actionLabel=${'Reset filters'}
    @empty-state:action=${this.onReset}></ui-empty-state>
```

```js
  import { UIEmptyState } from './index.js';
  const host = new UIEmptyState({ heading: 'No results', actionLabel: 'Reset filters' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `'Nothing here yet'` | The title line. |
| `hint` | string | `''` | A sentence under the heading. Empty leaves it out. |
| `icon` | string | `''` | What is drawn above the heading, hidden from screen readers. A lowercase name from the icon set, such as inbox or message-circle, is drawn by ui-icon. Any other text, such as an emoji, is painted as it is. Empty leaves it out. |
| `actionLabel` | string | `''` | The words on the action button. Empty leaves the button out. |

## Events

| Name | Data |
| --- | --- |
| `empty-state:action` | `label: string` |

## Related

- `ui-button`
- `ui-icon`

</i0-component-readme>
