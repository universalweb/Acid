<i0-component-readme name="typewriter" tag="ui-typewriter" version="1.1.3">

# typewriter — `ui-typewriter`

| Field | Value |
| --- | --- |
| **Tag** | `ui-typewriter` |
| **Class** | `UITypewriter` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-typewriter — Text that types itself out, one character at a time. It is a char-stream text effect (zero-dep, no build). Types a phrase out one character at a time; with several phrases it pauses, deletes, and types the next, and rests on the last unless loop starts the list over. A phrase that changes on screen is edited in place: the line deletes back to the words both share and types the rest.

## Installation / Usage

### Basic

```html
<ui-typewriter .state.text=${'Ship the docs.'}></ui-typewriter>
```

## Examples

### Several phrases

```html
<ui-typewriter
  .state.phrases=${this.state.lines}
  .state.pause=${1200}></ui-typewriter>
```

```js
static state = {
  lines: [
    'Ship the docs.',
    'Ship the tests.',
    'Ship it.',
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | string | `''` | One phrase. It is typed once and stays on screen unless loop is true. phrases wins when it has entries. A new value is typed over the old one at any time, after the line deletes back to the words both share. |
| `phrases` | Array<string> | `[]` | Several phrases. Each is typed, held for pause, and deleted, then the next is typed. The last one stays on screen unless loop is true. A phrase that changes while it is on screen is edited in place; one added after the line rested is typed next. |
| `loop` | boolean | `false` | True goes back to the first phrase after the last, and deletes and retypes a single phrase, without end. Turned on while the line rests, it starts the cycle again. |
| `speed` | number | `55` | Milliseconds per typed character. |
| `deleteSpeed` | number | `30` | Milliseconds per deleted character. |
| `pause` | number | `1600` | Milliseconds a finished phrase stays before it is deleted. |
| `startDelay` | number | `250` | Milliseconds between mount and the first character. Reduced motion shows the phrase at once, and a later text or phrase too. |
| `cursor` | boolean | `true` | Shows the cursor after the text. It is hidden from screen readers. |
| `displayed` | string | `''` | The text on screen, rewritten by the stream. A page does not bind it. |

## Notes

One component timer drives it (cleared on disconnect), so typing, deleting, and the hold each get their own cadence. Every step edits the shown line toward its goal: while the line is not the start of the goal it loses its last character, then the goal's next character is typed. A finished phrase holds for pause and is deleted before the next one. A line that rests has no timer; a new text, phrases, or loop starts the stream again. Motion-sensitive users get the final text at once, with no stream.

</i0-component-readme>
