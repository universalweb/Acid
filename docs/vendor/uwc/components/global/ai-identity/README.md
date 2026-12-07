<i0-component-readme name="ai-identity" tag="ui-ai-identity" version="1.2.3">

# ai-identity — `ui-ai-identity`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-identity` |
| **Class** | `UIAiIdentity` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

An author chip: an avatar and a label, with an optional caption under it. An empty label becomes YOU, AI, or SYSTEM from the author. Any other author is shown in capitals. The face can be a photo, initials, a glyph or an agent's seeded glyph, and it can carry an activity ring or a presence dot.

## Installation / Usage

### Basic

```html
<ui-ai-identity .state.author=${'assistant'}></ui-ai-identity>
```

## Examples

### A named person

```html
<ui-ai-identity
  .state.author=${'user'}
  .state.label=${'Ada'}
  .state.size=${'md'}></ui-ai-identity>
```

### A thinking assistant

```html
<ui-ai-identity
  .state.label=${'Claude'}
  .state.caption=${'opus 5.5'}
  .state.icon=${'sparkles'}
  .state.phase=${'thinking'}></ui-ai-identity>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `author` | string | `'assistant'` | user is YOU, assistant is AI, system is SYSTEM. Empty leaves the fallback blank. Any other word is shown in capitals. assistant and user also set the label colour.<br>Values: `''`, `'user'`, `'assistant'`, `'system'` |
| `label` | string | `''` | The visible name. Empty uses the author. |
| `caption` | string | `''` | A second line under the label, in its own case: the model, a role, a time. Empty keeps one line. |
| `src` | string | `''` | Avatar image address. Empty uses the name. |
| `icon` | string | `''` | A ui-icon name drawn as the face in place of the photo and the initials. |
| `agentId` | string | `''` | With no icon, picks the agent's glyph from the ui-agent-icon list, so the same id always gets the same face. |
| `phase` | string | `''` | The avatar's activity ring in its tone. Empty and any other word draw no ring. This is separate from status, the presence dot.<br>Values: `''`, `'idle'`, `'busy'`, `'dead'`, `'thinking'`, `'coding'`, `'starting'`, `'destroying'`, `'done'`, `'error'`, `'warning'`, `'closing'` |
| `status` | string | `''` | The avatar's presence dot. online is success, away warning, busy danger and offline neutral. Empty and any other word draw none.<br>Values: `''`, `'online'`, `'away'`, `'busy'`, `'offline'` |
| `radius` | string | `'circle'` | circle is a disc, rounded uses --radius-md and square is none. Empty and any other word are circle. A ring follows them.<br>Values: `'circle'`, `'rounded'`, `'square'` |
| `size` | string | `'sm'` | Passed through to the avatar: 1.5, 2, 2.5, 3.25 and 4.5rem. Empty and any other word are md.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |

## Author label

authorLabel(author) is exported: user is YOU, assistant is AI, system is SYSTEM, any other author in capitals, and no author is blank. ui-ai-message names its header with it.

## Face

The face is a ui-avatar. icon wins over agentId, and either wins over the photo and the initials. phase rings the face in the phase's tone, so a chat header can say its author is thinking or done. status is presence, a dot, and is separate from phase.

## Related

- `ui-avatar`
- `ui-agent-icon`
- `ui-ai-message`

</i0-component-readme>
