<i0-component-readme name="ai-edit" tag="ui-ai-edit" version="1.1.0">

# ai-edit — `ui-ai-edit`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-edit` |
| **Class** | `UIAiEdit` |
| **Version** | 1.1.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

One file review on ui-ai-approval. Shows a unified diff. Accept and Reject use that gate's lock and outcome, and review false leaves them out. Open is an icon button at the end of the path line and stays after a decision. The path is cut at its start. The host applies the patch.

## Installation / Usage

### Basic

```html
  <ui-ai-edit .state.path=${'src/app.js'} .state.action=${'edited'} .state.patch=${'@@ -1 +1 @@\n-old\n+new'}></ui-ai-edit>
```

```js
  import { UIAiEdit } from './index.js';
  const host = new UIAiEdit({ path: 'src/app.js', action: 'edited', patch: '' });
  document.body.append(host);
```

## Examples

### Change already made

```html
  <ui-ai-edit .state.path=${'src/legacy/route.js'} .state.action=${'deleted'} .state.review=${false} .state.removed=${2} .state.patch=${'@@ -1,2 +0,0 @@\n-export const route = 1;\n-export default route;'}></ui-ai-edit>
```

```js
  import { UIAiEdit } from './index.js';
  const host = new UIAiEdit({ path: 'src/legacy/route.js', action: 'deleted', review: false, removed: 2, patch: '' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `path` | string | `''` | File path, cut at its start when the line is short of room, with the whole path on hover. Open emits it and does not open the file. |
| `action` | string | `'edited'` | The word in the head, such as created, edited, deleted, or renamed. Any word is shown. |
| `patch` | string | `''` | Unified diff text. Empty shows No diff. |
| `added` | number | `null` | Added-line count. Null hides that side. |
| `removed` | number | `null` | Removed-line count. Null hides that side. |
| `lines` | array | `[]` | Written from patch: one { id, text, change } per line. change is add, remove, hunk, meta, or context. A page does not bind it. |
| `showSession` | boolean | `false` | false hides Allow for session. A decided gate hides it either way. |
| `approveText` | string | `'Accept'` | Label of the accept button. |
| `approveValue` | string | `'accepted'` | decided value written by the accept button, and the decision field of ai-edit:accept. |
| `decided` | string | `''` | Empty waits. accepted, approved, rejected, and session are the outcomes the gate paints. The accept button writes accepted. Any other word locks the gate.<br>Values: `''`, `'accepted'`, `'approved'`, `'rejected'`, `'session'` |
| `review` | boolean | `true` | false leaves out Accept and Reject: a change already made, or one with nothing to decide. The diff and Open stay. |

## Events

| Name | Data |
| --- | --- |
| `ai-edit:accept` | `path: string, action: string` |
| `ai-edit:reject` | `path: string, action: string` |
| `ai-edit:open` | `path: string, action: string` |

## Notes

Session kind edit forwards this state verbatim through ui-ai-session-entry. The working set stays ui-file-edits. Open is an icon button at the end of the path line, as on a ui-file-edits row, so it stays after a decision. The action row holds Accept and Reject: it hides once decided, and always while review is false. emitDecision sends ai-edit:accept or ai-edit:reject instead of the approval event.

## Related

- `ui-ai-approval`

</i0-component-readme>
