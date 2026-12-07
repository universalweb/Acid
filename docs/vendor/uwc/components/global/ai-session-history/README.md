<i0-component-readme name="ai-session-history" tag="ui-ai-session-history" version="1.3.0">

# ai-session-history — `ui-ai-session-history`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-session-history` |
| **Class** | `UIAiSessionHistory` |
| **Version** | 1.3.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-02 |

Read-only chronological replay of a structured AI session. ui-ai-session-entry dispatches message, tool-call, error, usage, terminal, changed-files, plan, sources, approval, artifact, and inquire. A missing kind is a message, and so is html or text. Parser contract: SCHEMA.md.

## Installation / Usage

### Replay a parsed session

```html
<ui-ai-session-history .state=${this.state.history}></ui-ai-session-history>
```

```js
static state = {
  history: {
    session: {
      title: 'Ship the row',
      provider: 'local',
      model: 'note',
      startedAt: '2026-10-13T12:00:00Z',
    },
    entries: [
      {
        id: 'm1',
        kind: 'message',
        data: {
          author: 'user',
          content: 'Hello',
        },
      },
    ],
  },
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `aria` | object | `{}` | Screen-reader attributes. The article name is the session title, or AI session. aria.label overrides it.<br>`label?` string — The article's accessible name. Empty keeps the session title, or AI session. |
| `schema` | number | `1` | The schema version the caller supplies. The replay does not branch on it. |
| `session` | object | `{}` | The session head. title, provider, model, project, startedAt and endedAt. An empty title hides the title line. A missing head hides the header.<br>`title?` string — The article title. Empty hides the title line.<br>`provider?` string — The provider name in the meta line. Empty hides it.<br>`model?` string — The model name in the meta line. Empty hides it.<br>`project?` string — The project name in the meta line. Empty hides it.<br>`startedAt?` string\|number — When the session started. With endedAt it paints the range.<br>`endedAt?` string\|number — When the session ended. |
| `totals` | object | `{}` | Passed to ui-ai-usage. The footer shows when prompt, completion or total tokens, or cost, is above zero.<br>`promptTokens?` number — Prompt tokens. Above zero shows the footer.<br>`completionTokens?` number — Completion tokens. Above zero shows the footer.<br>`totalTokens?` number — Total tokens. Above zero shows the footer.<br>`cost?` number — The session cost. Above zero shows the footer. |
| `entries` | array | `[]` | Envelopes in order. Each is { id, kind, time?, data }. A missing kind is a message, and so is html or text.<br>`id?` string — The envelope id. The list keeps the row by it.<br>`kind?` string — message, tool-call, error, usage, terminal, changed-files, plan, sources, approval, artifact, inquire, or edit. Empty, html and text are a message. Any other word paints the fallback.<br>`time?` number — When the entry happened.<br>`data?` object — The child component's state, forwarded as .state. |

## Schema

The i0 parser contract lives in SCHEMA.md beside this file — do not duplicate it. data is the child component's state verbatim (.state=${entry.data} for every kind, no field mapping). That is also what keeps entry.kind from colliding with ui-ai-error.kind. author, never role.

## Row adapter

list() assignState-s each envelope onto ui-ai-session-entry. One this.html template per kind forwards data through .state=, so a data change patches the same child and only a kind change rebuilds it. No kind is a message, and so is html or text: envelope.js exports that rule as isMessageEntry, with messageTurn for a message's role and content, and ui-ai-chat and ui-ai-export read turns through the same two functions. html is forwarded so ui-ai-message can paint markup. An unknown kind paints a readable fallback, its kind and time over a ui-json-inspector tree of data, and does not throw. Do not pass a keyFn — entries carry id.

## Windowed rows

The entries list takes ui-ai-transcript's list options (TRANSCRIPT_LIST in ai-transcript/listOptions.js): only the rows in and near the view of the box that scrolls the replay are mounted, padding stands in for the rest, and a message row is sized from its words before it is drawn. A short replay mounts every row.

</i0-component-readme>
