# Spacing standard (canonical)

**Source of truth for values:** `styles/variables.css`. The values live in two places there: the *Component anatomy* block (the role tokens) and the `--space-*` scale.
This file documents which **role** each part of a component plays, and the token or `data-gap` step that role takes.
Values follow the 16px reference: a surface at 1rem by 0.75rem, a menu item 2rem tall, an input 2.25rem tall.

## Why roles, not steps

When each component picks its own `--space` step, nothing ties the family together. The AI blocks shipped with 4px header padding and 2–4px gaps between items, while ui-pick-list used 7.5px / 11.6px.

A role token instead names the *part*: a block's body, a header, a row, a control. Every component with that part then sizes alike, and a later density change is one edit in `variables.css`.

## Anatomy

| Part | What it is | Examples |
| --- | --- | --- |
| **Surface** | A bordered or filled block | ui-ai-sources, ui-ai-tool-call, a ui-pick-list pane |
| **Header** | A surface's title row, or a disclosure summary | ui-terminal-output summary, pick-list pane head, ui-alert (a header's block padding by a surface's inline padding) |
| **Body** | The content region under a header | ui-terminal-output output, ui-ai-plan steps |
| **Well** | An inset area inside a body | the ui-terminal-output screen, ui-json-inspector |
| **Row** | One interactive item in a list, with its own hover and selected fill | menu item, listbox option, pick item, changed-files row |
| **Strip** | A bar set a shade apart from its block, edge to edge, with a hairline toward the body | the ui-ai-worker status strip and toolbar, the ui-ai-prompt top toolbar, the open ui-file-edits summary |
| **Control** | A field or a button | ui-ai-search, inputs, icon buttons |

## Tokens

| Token | Value (16px ref) | Use |
| --- | --- | --- |
| `--surface-padding-block` | `--space-4` (12px) | Block padding of a surface body, and of a surface that has no header |
| `--surface-padding-inline` | `--space-5` (16px) | Inline padding of **every** region of a surface, so header and body text share one edge |
| `--surface-header-padding-block` | `--space-3` (8px) | Block padding of a header. The floor below sets the height; this pad only matters when the header wraps |
| `--surface-header-min-block-size` | `2.5rem` (40px) | Header floor |
| `--well-padding-block` | `--space-3` (8px) | Block padding of a well |
| `--well-padding-inline` | `--space-4` (12px) | Inline padding of a well |
| `--row-padding-block` | `--space-2` (4px) | Block padding of a row |
| `--row-padding-inline` | `--space-3` (8px) | Inline padding of a row |
| `--row-min-block-size` | `2rem` (32px) | Row floor |
| `--control-size-xs` / `-sm` / `-md` / `-lg` | `1.375rem` / `2rem` / `2.25rem` / `2.5rem` | A text control's block size. xs is the size a menu text trigger and a framework button already used. On a coarse pointer each one rises to `max(its size, --hit-minimum)` together, in `styles/variables.css` |
| `--strip-fill` | `--text-main` at 4% | A strip's background. It reads as a shade apart in every theme, lighter on a dark block and darker on a light one. It frosts with `--strip-glass-filter` |
| `--strip-rule` | `--text-main` at 8% | The 1px hairline between a strip and the body |

An icon trigger keeps its own step. The ui-multi-select clear trail takes `--control-size-md` both ways, so its icon sits in a square.

A select and a field of one size share the text step at sm and lg. The unsized select inherits its context's font, and matching md is left open because it is a site-wide type change.

A fallback written beside one of these tokens must equal the token's value: `var(--surface-padding-inline, 1rem)`. `styles/tests/spaceFallback.test.js` pins this.

## Gaps by role

Gaps stay on the layout contract's `data-gap` scale. The role decides the step.

| Between | `data-gap` | Value (16px ref) |
| --- | --- | --- |
| Regions of a surface: header and body, sections of a body, the fields of a form | `md` | 12px |
| Items of a static list: sources, plan steps, blocks in a stack | `sm` | 8px |
| An icon and its label, or inline items in one row | `sm` | 8px |
| A tight cluster that reads as one value: `+12 −12`, a status icon and its word | `xs` | 4px |
| A title and its caption, or a label and its value | `2xs` | 2px |
| Interactive rows with a hover-only fill (menu items, options, changed-files rows) | `2xs` | 2px |
| Rows whose selected fill persists (a multi-select list such as ui-pick-list) | `sm` | 8px, so adjacent selections read as separate rows |
| A field's label and its control | `--field-gap` | 4px |

## Radius by role

| Part | Token |
| --- | --- |
| Top-level card, dialog, page panel | `--radius-lg` (a theme's corner identity: midnight 16px, dark 8px) |
| Surface nested in content, control, well | `--radius-md` (the framework `.surface` util uses it too) |
| Row, chip, badge | `--radius-sm` |

A corner that shares its frame's corner is `max(0px, outer radius − padding)`. `--chat-row-inner-radius` is that formula. Menu and select rows stay on `--select-option-radius` (`--radius-sm`): that is the row's own corner, not the frame's.

ui-item at size `xs` uses `--radius-sm`. Its default size and `sm` stay `--radius-md`. The selected fill `--row-active-fill` is on ui-item `current` (`data-current`, `aria-current`, wash omitted) and on ui-nav-link.

## Rules

1. **A component's padding reads the surface role tokens.** Never a raw `--space` step, and never px. `ui-surface` `data-padding` is the named scale in the gap table (`xs` `--space-2`, `sm` `--space-3`, `md` `--space-4`, `lg` `--space-6`, `xl` `--space-8`), so that one sheet reads `var(--space-N)`. It has no `base` step. `md` is the 12px surface step. `xl` is the named step above `lg`.
2. **Header and body share `--surface-padding-inline`,** so their text aligns on one edge.
3. **A row inside a surface body keeps that edge.** The body's inline padding becomes `calc(var(--surface-padding-inline) - var(--row-padding-inline))`, so the row's text lines up with the header's text.
4. **Every header takes the header floor.** That covers a `[data-chat-summary]` (`core/dom/chat-row.css`) and a `<details>` `<summary>` alike, so a stack of mixed blocks stays even. On a coarse pointer the floor is `max(header floor, --hit-minimum)` for every header at once, never for one component.
5. **A disclosure body has no divider under its header.** The header's block padding separates the two. The body is padded `0` at the top and `--surface-padding-block` at the bottom. On a chat-row body the padding sits on the inner pad element, never on the `0fr` grid item: padding there keeps a collapsed body from measuring 0. A header that is a strip while open (ui-file-edits) follows rule 8 instead: its body starts as far below the strip as it ends above the frame.
6. **An icon-only button is the framework's.** Use `data-variant="icon"` with `is-icon-only`, sized by `data-size`. A component never draws a background or border for one.
7. **Gaps are `data-gap` attributes** (the layout contract), with the step taken from the role table above.
8. **A strip runs edge to edge.** Its block has no padding of its own and clips the strip to its radius. The block's body takes the padding instead. A bar built on ui-region-bar reads the fill through `--bar-bg` and the frost through `--bar-glass-filter`. Every strip frosts what shows through it (`--strip-glass-filter`), so a strip at its block's edge also carries the block's inner corners as its own radius, because the clip does not reach a frost in every engine. `core/dom/chat-row.css` does that for every `[data-chat-summary]` from `--chat-row-inner-radius`: the top corners while the row is open, all four while it is closed.
9. **Padding stays in component CSS.** It is not a vocabulary attribute. Anything in the vocabulary lives in `uwc.util`, which beats component CSS by layer order, so a padding attribute would silently override per-state padding. Two examples are the ai-terminal stop-button end pad and the coarse-pointer hit floor.
10. **Inner under outer.** A gap inside a part is smaller than the gap between parts. Rows that wrap onto two lines sit further apart than a row's own lines, so each wrapped line reads with its own row: ui-task-edit source rows take `xs` inside a row and `sm` between rows. The same order runs up a board: the rows of a card, then the cards, then the lanes. A gap a setting changes is a token, not `data-gap`. Leave `data-gap` off and set `gap` to that token: a `[data-direction]` box with no `data-gap` takes it. A parent that sets the tokens on its `:host` (ui-task-board) is where they change. The child's fallback shows only on a bare child.

## Convergence candidates

- **Framework button heights. BLOCKED.** `elements-buttons.css` is a file we never edit. It sets `data-size` min-block-size to 1.375rem, 1.75rem, 2.125rem and 2.5rem. xs and lg match `--control-size-xs` and `--control-size-lg`. sm is 1.75rem against 2rem, and md is 2.125rem against 2.25rem. Every `<button data-size>` reads them. A menu text trigger and an input shell read the control scale instead.
- **Pressed toggle fill.** Rule 6 keeps icon-button fills in the framework, but the framework has no pressed look. A global `[data-variant][aria-pressed]` rule would also light native toggles such as the media mute buttons. Until it has one, a container paints the pressed segment through `ui-icon-button[data-pressed]::part(button)`. Two members read `--toolbar-pressed-fill`: the ui-task-column tools row, through ui-toolbar, and the ui-task-board column tools toggle, lit through `[data-active]` while its drawer is open, because a disclosure says `aria-expanded`, not `aria-pressed`.
