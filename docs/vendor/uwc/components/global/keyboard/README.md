<i0-component-readme name="keyboard" tag="ui-keyboard" version="1.1.3">

# keyboard — `ui-keyboard`

| Field | Value |
| --- | --- |
| **Tag** | `ui-keyboard` |
| **Class** | `UIKeyboard` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-keyboard — a keyboard-shortcut hint. Each entry in values renders as one key cap; a modifier name maps to its glyph (cmd → ⌘, shift → ⇧, …) and any other string passes through as given. The separator between caps is CSS, fed from state.separator. Pure presentation with no events; it drives help panels and menu hints.

## Installation / Usage

### Basic

```html
  <ui-keyboard .state.values=${['cmd', 'k']}></ui-keyboard>
  <ui-keyboard .state.values=${['ctrl', 'shift', 'p']}></ui-keyboard>
  <ui-keyboard .state.values=${['esc']} .state.separator=${' '}></ui-keyboard>
```

```js
  import { UIKeyboard } from './index.js';
  const host = new UIKeyboard({ values: ['cmd', 'k'] });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `values` | Array<string> | `[]` | Each token maps its own modifier-name → glyph (cmd→⌘, shift→⇧, enter→↵, single chars upper-cased); an unmapped token passes through. |
| `separator` | string | `'+'` | Join between caps. Pure CSS; does not emit a character node. |
| `tooltip` | string | `''` | Hover words on the group. Empty shows none. |
| `size` | string | `'md'` | md, or sm for a compact hint short enough to sit inside an interactive row's floor. Any other word is md.<br>Values: `'sm'`, `'md'` |

## Tokens

`<ui-keyboard .state.values=${['cmd', 'k']} .state.separator=${'+'}>`. Pure presentation, no events. Replaces the hand-rolled `<kbd>` / `buildKeysMarkup` joiner.

</i0-component-readme>
