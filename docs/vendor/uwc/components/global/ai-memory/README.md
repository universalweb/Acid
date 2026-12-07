<i0-component-readme name="ai-memory" tag="ui-ai-memory" version="2.8.3">

# ai-memory — `ui-ai-memory`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-memory` |
| **Class** | `UIAiMemory` |
| **Version** | 2.8.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

One memory record. The face is the type glyph, the heading, a two-line snippet and a ui-meta-list meta line (type, domain, importance, a non-project scope, a recall score, the stamp). The stamp row says how long ago the memory was updated, else created. A press morphs the card open in place onto the body, the reason a recall matched, the record fields, the tags, the keywords, the anchors, the links and the aliases, which scroll under a glass head (glassHeader). Open is an icon. A session note (kind ephemeral) adds promote. The row ends with its icons: promote, open, then the chevron last. display detail lays the whole record out flat for a host that frames it, such as a modal.

## Installation / Usage

### Record

```html
  <ui-ai-memory .state=${{ id: 'l4kv7l7s', heading: 'Button corner radius', tags: ['type:gotcha', 'buttons'], domain: 'diagnostics', importance: 0.8, body: 'A theme must not set the per-control radius.' }}></ui-ai-memory>
```

```js
  import { UIAiMemory } from './index.js';
  const host = new UIAiMemory({ id: 'l4kv7l7s', heading: 'Button corner radius', tags: ['type:gotcha'], domain: 'diagnostics' });
  document.body.append(host);
```

## Examples

### The whole record in a modal

```html
  <ui-ai-memory .state=${this.state.memory} @ai-memory:open=${this.handleMemoryOpen}></ui-ai-memory>
  <ui-modal .state.open=${this.state.opened} .state.heading=${this.state.memory.heading} .state.showClose=${true} .state.showMaximize=${true} @modal:close=${this.handleModalClose}>
    <ui-ai-memory .state=${this.state.memory} .state.display=${'detail'}></ui-ai-memory>
  </ui-modal>
```

```js
  // ai-memory:open detail.data is id and item.
  static state = {
    opened: false,
    memory: {
      id: 'l4kv7l7s',
      heading: 'Button corner radius',
      tags: ['type:gotcha', 'buttons'],
      domain: 'diagnostics',
      importance: 0.8,
      body: 'A theme must not set the per-control radius.',
      links: ['i0://engram/todo/01a1d8b9-71d2-700a-ba8a-cd6094918614'],
    },
  };
  handleMemoryOpen() {
    this.state.opened = true;
  }
  handleModalClose() {
    this.state.opened = false;
  }
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | The record title, on the face and the surface head. The atom calls it title; title is an HTMLElement property, so the host maps title to heading. Every other key has the atom's name. |
| `description` | string | `''` | The heading when heading is empty. A session note's summary arrives here. |
| `kind` | string | `''` | atom, a stored record, or ephemeral, a session note. ephemeral draws the zap glyph and shows the promote icon. |
| `tags` | string[] | `[]` | The atom tags. The type: tag picks the glyph, its tone and the type word: rule, gotcha, fact, decision, preference, todo, note. No type: tag is a neutral Memory glyph. The other tags are chips in the detail. |
| `body` | string | `''` | The record body, shown whole in the detail. The face snippet is snippet, or the body's first line. A recall hit's content maps to body. |
| `importance` | number\|null | `null` | 0..1. The face shows ★ and one decimal, the detail two decimals. null hides it; 0 is shown. confidence and score read the same way. |
| `scope` | string | `''` | project, global or skill. The face names it only when it is not project. The detail row joins scope and project. |
| `masterRepo` | string | `''` | The repo the project's memories live in. A Repo row in the detail, only when it is not the project. |
| `filePath` | string | `''` | The record's file on disk. A File row in the detail, mono, with a copy button. |
| `status` | string | `''` | A badge on the surface head: active is success, superseded warning, anything else neutral. Empty hides it. |
| `created` | string\|number | `''` | An ISO string, as the atom has it, or epoch milliseconds. updated and modified read the same way. The stamp row says how long ago the memory was updated, else created. Details keeps the exact Created and Updated. modified, the file's last write, has a detail row only when it is not the updated stamp. |
| `anchors` | array | `[]` | Code anchors, one mono row each: a string, or an object as file#symbol. links are other records, one row each: an engram deep link reads as what it points at and its id (i0://engram/todo/01a1d8b9 shows todo 01a1d8b9), and any other link string as its last segment, the record id (memory://record/p2xq7vbm shows p2xq7vbm). |
| `aliases` | string[] | `[]` | Other names the record answers to, one mono row each under Aliases. |
| `keywords` | string[] | `[]` | A session note's keywords, as chips in the detail. |
| `why` | string | `''` | Why a recall matched. A callout under the body. score is the recall score, on the face meta and in the detail. |
| `openable` | boolean | `true` | Shows the open icon. The click emits ai-memory:open and does not toggle the card. |
| `display` | string | `card` | card: the face, which a press morphs open in place. detail: the whole record laid out flat (the type glyph, the meta line, the status and promote, then the detail), for a host that frames it and names it, such as a modal's heading or a page head. detail draws no face, no heading and no open icon.<br>Values: `'card'`, `'detail'` |
| `typeName` | string | `''` | Read from kind and the type: tag, not set by a host. chips (tags without the type: tag), details (the detail rows) and metaItems (the ui-meta-list items) are read the same way, when a record field changes. |
| `maximizable` | boolean | `false` | From ui-expandable-card: the head's maximize, just inside its close, lays the open card over the viewport and back. maximized is the state; a press emits ai-memory:maximize. |
| `movable` | boolean | `false` | From ui-expandable-card: true makes the open record a window the user drags by its head, or moves with the arrow keys from the head's Move window handle. A landed close puts it back over the card. |
| `resizable` | boolean | `false` | From ui-expandable-card: true lets the user resize the open record from its edges and corners, or with the arrow keys from its bottom-right grip. |

## Events

| Name | Data |
| --- | --- |
| `ai-memory:maximize` | `maximized: boolean` |
| `ai-memory:open` | `id: string, item: object` |
| `ai-memory:promote` | `id: string, item: object` |

## Built on open

Everything inside the expanded surface (the head, the body, the detail rows, tags, keywords, anchors and links) is built when the card opens, as one div.morph-surface-built root, and released once it has closed, so a closed memory keeps only its face in the DOM. state.open is true at once and the surface is shown once that content has mounted. A host or a test that reads a part of the surface opens the card first: await card.runOpen().

## Row

The card row reads the face, then the action icons, then the chevron: promote (a session note only), open, and the chevron last. All three sit on the heading's line. The chevron is outside the face button, in a box the size of the icon buttons beside it, so the three keep one rhythm and it is as easy to hit; a press on it opens the card as the face does, it turns while the card is open, and a disabled record dims it and ignores the press. It is decoration for a pointer: the face is the one keyboard and screen-reader control.

## Item

item carries the record fields under these keys: id, heading, description, body, snippet, kind, typeName, domain, memory, scope, project, masterRepo, status, tags, importance, confidence, origin, provider, sessionId, filePath, created, updated, modified, anchors, links, aliases, keywords, score and why. importance, confidence and score are null when they are not finite numbers. Promote emits only while kind is ephemeral.

## Detail

The detail list rows are Id (copyable), Type, Domain, Memory, Scope, Repo, Importance, Confidence, Origin, Provider, Session, File (copyable), Created, Updated, Modified and Score; an empty field has no row. The card builds on ai-record-card, a ui-expandable-card: the overlay, the surface, its head, the close control and the body are that card's, shared with ui-ai-task.

## Detail display

The detail is written once (detailBody) and placed twice: under the open surface's head, and in display detail under a head of the type glyph, the meta line, the status badge and promote. A host shows a whole record by framing a detail display, such as a ui-modal titled with the heading that it opens from ai-memory:open. The host owns what it shows there: it may read the full record first and pass it as state.

## Related

- `ui-ai-task`
- `ui-expandable-card`
- `ui-meta-list`
- `ui-detail-list`
- `ui-icon-button`
- `ui-badge`
- `ui-chip`

</i0-component-readme>
