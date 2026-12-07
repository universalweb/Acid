<i0-component-readme name="ai-tool-call" tag="ui-ai-tool-call" version="1.3.4">

# ai-tool-call — `ui-ai-tool-call`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-tool-call` |
| **Class** | `UIAiToolCall` |
| **Version** | 1.3.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A card for one tool call. It shows the name, a status, the arguments, and the result. kind is tool, skill, mcp or suite: the glyph and a small kind word change, and icon replaces the glyph. The summary opens the body.

## Installation / Usage

### Basic

```html
<ui-ai-tool-call
  .state.name=${'sendFunds'}
  .state.status=${'done'}
  .state.args=${this.state.callArgs}
  .state.result=${this.state.callResult}></ui-ai-tool-call>
```

```js
static state = {
  callArgs: {
    to: 'ada',
  },
  callResult: {
    ok: true,
  },
};
```

## Examples

### Open

```html
<button type="button" @click=${this.handleOpen}>Open</button>
<ui-ai-tool-call
  .state.name=${'sendFunds'}
  .state.status=${'running'}
  .state.expanded=${this.state.expanded}></ui-ai-tool-call>
```

```js
// The disclosure writes its own expanded and does not emit it.
static state = {
  expanded: false,
};
handleOpen(domEvent) {
  this.state.expanded = true;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | string | `''` | The tool name. |
| `kind` | string | `'tool'` | tool is a wrench and shows no kind word. skill is a book, mcp a plug, suite a processor, and each shows its word. Empty is tool. Any other word keeps the wrench and shows that word.<br>Values: `'tool'`, `'skill'`, `'mcp'`, `'suite'` |
| `icon` | string | `''` | A ui-icon name for the glyph. Empty uses the kind's glyph. |
| `callId` | string | `''` | The id the host stores for this call. The row does not show it. |
| `args` | Record<string, unknown> | `null` | The call arguments, free JSON. Passed on unchanged to the ui-json-inspector in the body. |
| `result` | Record<string, unknown> | `null` | The call result, free JSON. Passed on unchanged to the ui-json-inspector in the body. Hidden while the status is still running and result is null. |
| `status` | string | `'running'` | Empty shows Running on a still loader in neutral. running spins in accent. Each listed word has its own mark. Any other word is a still loader with that word.<br>Values: `''`, `'running'`, `'active'`, `'pending'`, `'done'`, `'ok'`, `'error'`, `'approval'`, `'cancelled'` |
| `expanded` | boolean | `false` | Opens the body. The summary writes it. No event carries it. |

## Status table

status.js aiStatusView maps a status to its icon, label and spin, for ui-ai-tool-call, ui-terminal-output and the ui-ai-plan steps: running and active spin a loader, done and ok are a check, error an x, approval an alert, cancelled a ban, pending a dashed circle. Empty is Running without a spin, and any other token is a still loader with that word.

## Notes

Protocol-agnostic display: the AI chat maps the live `$VIAT.CMD[name, id, …]` / `$AI.CMD[…]` round-trip onto `.name` / `.args` / `.result` / `.status`. Emits nothing — it is a read-only surface. Drive with `.name`, `.kind`, `.icon`, `.callId`, `.args`, `.result`, `.status` (running | done | error), `.expanded`. kind tool is the plain call. kind skill, mcp and suite are the same card with their own glyph and a small kind word. icon replaces that glyph, for a suite call whose tool has its own mark.

</i0-component-readme>
