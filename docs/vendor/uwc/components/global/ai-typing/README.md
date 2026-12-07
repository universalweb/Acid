<i0-component-readme name="ai-typing" tag="ui-ai-typing" version="1.0.1">

# ai-typing — `ui-ai-typing`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-typing` |
| **Class** | `UIAiTyping` |
| **Version** | 1.0.1 |
| **Author** | Universal Web |
| **Date** | 2026-09-07 |

A thinking row shown while a turn has started and no token has arrived. active false hides it.

## Installation / Usage

### Basic

```html
<ui-ai-typing .state.label=${'Thinking…'}></ui-ai-typing>
```

## Examples

### Hidden

```html
<ui-ai-typing
  .state.author=${'Atlas'}
  .state.active=${false}></ui-ai-typing>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | string | `'Thinking…'` | The words beside the dots. |
| `author` | string | `'AI'` | The name before the dots. |
| `active` | boolean | `true` | false hides the row. |

</i0-component-readme>
