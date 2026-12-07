<i0-component-readme name="agent-icon" tag="ui-agent-icon" version="1.1.1">

# agent-icon — `ui-agent-icon`

| Field | Value |
| --- | --- |
| **Tag** | `ui-agent-icon` |
| **Class** | `UIAgentIcon` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One face per AI agent, drawn by ui-avatar. The glyph is a ui-icon from a fixed list of animals, a robot, and emotes. The same agent id always picks the same glyph: FNV-1a 32-bit over the id's code units, unsigned, modulo the list length. status is the avatar activity. tintIcon paints the glyph and its corner mark, and tintBorder the ring, in the status tone. radius is circle, rounded or square, as on ui-button. The ring, the corner mark, and tooltip live on ui-avatar.

## Installation / Usage

### Basic

```html
  <ui-agent-icon .state.agentId=${'ada'} .state.status=${'coding'}></ui-agent-icon>
```

```js
  import { UIAgentIcon } from './index.js';
  const host = new UIAgentIcon({ agentId: 'ada', status: 'coding' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agentId` | string | `''` | Seed for the face. FNV-1a 32-bit over the string's code units, unsigned, modulo the identity list. The same id always returns the same ui-icon name. |
| `icon` | string | `''` | Pins a ui-icon name and ignores agentId. Empty follows the seed. |
| `status` | string | `'idle'` | The ring and the corner mark. The identity glyph does not change. Empty, and any other word, paint idle.<br>Values: `'idle'`, `'busy'`, `'dead'`, `'thinking'`, `'coding'`, `'starting'`, `'destroying'`, `'done'`, `'error'`, `'warning'`, `'closing'` |
| `tintIcon` | boolean | `false` | Paints the glyph and its corner mark in the status tone: accent while working, success for done, warning, danger for dead, destroying and error, muted ink for idle and closing. Off, both are ink. |
| `tintBorder` | boolean | `false` | Paints the ring in the status tone. Off, the ring is ink. Idle and closing keep their faint ink ring. |
| `radius` | string | `'circle'` | circle is a disc, rounded uses a rounded frame and square is none. The ring follows the corners. On rounded and square, busy walks round the frame instead of turning. Empty, and any other word, are circle.<br>Values: `'circle'`, `'rounded'`, `'square'` |
| `size` | string | `'md'` | The face size, forwarded to the identity glyph. Empty, and any other word, are md.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--agent-icon-size` | `2.5rem` | Box of the face, including the ring. |

## Seed

The identity list is animals (bird, bug, cat, dog, fish, panda, rabbit, rat, shrimp, snail, squirrel, turtle, worm), robots (bot, bot-message-square), then emotes (smile, laugh, meh, frown, angry), in that order. The index is FNV-1a 32-bit (offset 2166136261, prime 16777619) over each UTF-16 code unit, forced unsigned, then modulo the list length. An empty id still hashes, and that hash is stable.

## Status colour

Off by default, the glyph, the ring and the corner mark are ink, and each status keeps its own ring style, so the eleven stay apart without colour. tintIcon and tintBorder take the status tone from the core [data-tone] map, so they follow the theme.

## Related

- `ui-avatar`
- `ui-ai-worker`

</i0-component-readme>
