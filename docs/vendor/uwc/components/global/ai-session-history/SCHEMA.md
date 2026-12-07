# ui-ai-session-history — schema v1

Contract an i0 parser must emit. The component DISPLAYS only — ordering, merging, and normalisation are the parser's job.

```json
{
  "schema": 1,
  "session": { "id": "", "title": "", "provider": "claude", "model": "", "project": "", "startedAt": 0, "endedAt": 0 },
  "totals": { "promptTokens": 0, "completionTokens": 0, "totalTokens": 0, "cost": null, "currency": "USD" },
  "entries": [
    { "kind": "message",   "id": "e1", "time": 0, "data": { "author": "user|assistant|system", "content": "", "reasoning": "" } },
    { "kind": "tool-call", "id": "e3", "time": 0, "durationMs": 0, "data": { "name": "", "callId": "", "args": {}, "result": {}, "status": "ok|error|running" } },
    { "kind": "error",     "id": "e4", "time": 0, "data": { "message": "", "kind": "error|rate-limit|quota|offline", "retryable": true } },
    { "kind": "usage",     "id": "e5", "time": 0, "data": { "promptTokens": 0, "completionTokens": 0, "totalTokens": 0, "cost": null } },
    { "kind": "terminal",  "id": "e8", "time": 0, "data": { "command": "", "cwd": "", "output": "", "status": "approval|running|done|error|cancelled", "exitCode": null, "durationMs": null, "expanded": false, "callId": "" } },
    { "kind": "changed-files", "id": "e14", "time": 0, "data": { "title": "", "expanded": false, "items": [{ "path": "", "action": "created|edited|deleted|renamed", "added": null, "removed": null, "from": "", "tool": "" }] } },
    { "kind": "plan",      "id": "e9", "time": 0, "data": { "label": "Plan", "progress": false, "collapsible": false, "expanded": true, "items": [{ "id": "", "label": "", "status": "done|active|pending|error", "detail": "" }] } },
    { "kind": "sources",   "id": "e10", "time": 0, "data": { "label": "Sources", "items": [{ "id": "", "title": "", "url": "", "snippet": "" }] } },
    { "kind": "approval",  "id": "e11", "time": 0, "data": { "name": "", "callId": "", "summary": "", "args": null, "decided": "" } },
    { "kind": "artifact",  "id": "e12", "time": 0, "data": { "heading": "", "variant": "document|code|preview", "language": "", "text": "", "filename": "", "items": [], "activeIndex": "" } },
    { "kind": "inquire",   "id": "e13", "time": 0, "data": { "question": "", "mode": "choice|text", "items": [], "placeholder": "", "inputValue": "", "answered": "" } },
    { "kind": "edit",      "id": "e15", "time": 0, "data": { "path": "", "action": "created|edited|deleted|renamed", "patch": "", "added": null, "removed": null, "decided": "" } }
  ]
}
```

## Why this shape

- **Flat ordered `entries[]`, not nested.** A tool call cannot live inside a message. `ui-ai-message` shows `content` as the text it was given. Chronological order is the array order.
- **Envelope `{ kind, id, time, data }`.** The envelope is routing. `data` is the child component's state **verbatim**, so the row renderer is `.state=${entry.data}` for every kind — no per-kind field mapping, no renaming. That is also what keeps entry `kind` from colliding with `ui-ai-error`'s own `kind` (error | rate-limit | quota | offline).
- **`author`, never `role`.** `role` is a native Element ARIA-reflection property, so a `.role=` binding sets the host attribute and silently misses state. `ui-ai-message` documents this; `ui-ai-chat` keeps the split explicit (`role` feeds the model payload, `author` feeds the component). The parser maps once.
- **Stable per-entry `id`.** `list()`'s default keyFn is `key ?? id ?? index`. Without an id the list keys by position and re-diffs wrongly on insert. Do not pass a keyFn.
- **`time` is epoch ms**, matching `ui-ai-message.time` (0 = no timestamp shown). Envelope `time` is timeline metadata; put a display timestamp in `data.time` when the child should paint one.
- **`kind` is OPEN.** v1 defines `message` / `tool-call` / `error` / `usage` / `terminal` / `changed-files` / `plan` / `sources` / `approval` / `artifact` / `inquire` / `edit`. An unknown kind must render a readable fallback (kind, time, and a `ui-json-inspector` tree of `data`), never break the timeline or throw. Adding a kind later is additive. Existing rows stay valid. `changed-files` `data` is `ui-file-edits` state verbatim: `items` of `{ path, action, added, removed, from?, tool? }`, optional `title`, `expanded`. `plan` is also the chat todo: `progress` counts status `done` over `items` (not a second number), `collapsible` opts into the chat-row disclosure. VS Code not-started / in-progress / completed are pending / active / done.
- **No `kind` is a message, and so is `html` or `text`.** The rule is `isMessageEntry` in `envelope.js`, beside `messageTurn`, which reads a message's role and content from a bare item or from `data`. `ui-ai-session-entry` routes rows with it, `ui-ai-chat` builds its model payload with it, and `ui-ai-export` writes its markdown with it. Live chat items are bare objects (`id`, `role`, `author`, `content`, `reasoning`, `streaming`, `hidden`) with no envelope `kind` and no `data` wrapper; the entry forwards those fields to `ui-ai-message`. A body `kind` of `html` or `text` is forwarded too: `html` paints `content` as markup. A `kind: "message"` envelope still forwards `data` verbatim, so put `html` on `data.kind`. Do not normalise the items array in the chat.
- **`schema: 1`** so the parser and component can diverge safely.
- **`tool-call` `data.status`** is `ok | error | running`. `ui-ai-tool-call` also accepts its older `done` token as success; emit `ok`.

## Not this component

`ui-ai-chat` is the live client (endpoint, `/chat/completions` transport, `status: offline|checking|connecting|online`, prompt composer). Its log renders through `ui-ai-session-entry`, so tool-call, terminal, changed-files, plan, sources, approval, artifact, and inquire rows appear in the thread. Typed rows are UI, not model turns: `buildPayload()` sends only message items. This tag remains the static replay of a finished session.
