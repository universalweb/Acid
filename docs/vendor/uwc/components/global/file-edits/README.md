<i0-component-readme name="file-edits" tag="ui-file-edits" version="2.4.3">

# file-edits — `ui-file-edits`

| Field | Value |
| --- | --- |
| **Tag** | `ui-file-edits` |
| **Class** | `UIFileEdits` |
| **Version** | 2.4.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

The files an edit touched, one compact row per file with its path and line counts, under a summary total. Each row shows the action as an icon whose tooltip names it, the file's language glyph, and the path cut at its start. The file name is bold; an index file's folder is bold with it (modal/index.js), since index.js alone names nothing. One file is its row alone, in place of the summary, with no list to open. A rename shows the old path, an arrow and the new name; a move, the new folder too. A list taller than maxHeight scrolls under its summary, which is glass. A press on a row copies its path, the new one for a rename or a move, and sends file-edits:copy. With openable, an open button beside it sends file-edits:open and the owner opens the file.

## Installation / Usage

### Basic

```html
<ui-file-edits .state.items=${this.state.files} .state.expanded=${true}></ui-file-edits>
```

```js
static state = {
  files: [
    { path: 'src/app.js', action: 'edited', added: 12, removed: 3 },
    { path: 'src/app.css', action: 'created', added: 40, removed: null },
  ],
};
```

## Examples

### One file

```html
<ui-file-edits .state.items=${this.state.files}></ui-file-edits>
```

```js
static state = {
  files: [
    { path: 'src/app.js', action: 'edited', added: 12, removed: 3 },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Each entry is { path, action, added, removed, from?, tool? }. Paths render as text. A null count is skipped in the totals; a side that is null on every row is omitted.<br>`path` string — Where the file is.<br>`action` string — created, edited, deleted, renamed, or moved. A renamed file whose folder changed is shown as moved. Empty says Changed. Any other word is shown as given, with a plain file glyph.<br>`added?` number — Lines added. Null is skipped in the total.<br>`removed?` number — Lines removed. Null is skipped in the total.<br>`from?` string — Where the file was, for a rename or a move.<br>`tool?` string — The tool that made the edit.<br>`openable?` boolean — True shows Open on the row. |
| `title` | string | `''` | Optional summary heading. Empty uses "N files changed", or "No files changed" when items is empty. One file has no summary, so it shows its row and not the title. |
| `expanded` | boolean | `false` | Opens the file list. Empty items stay closed. The body is inert while closed and its block size measures 0. One file is its own row with no list to open, so expanded applies once a second file arrives: an open list then opens from closed, and a closed one stays a summary. |
| `maxHeight` | string\|number | `'18rem'` | Bound on the open list, the summary included. A CSS length, or a number of pixels. A longer list scrolls under the summary. Empty leaves the list as tall as its rows, for an owner that already scrolls. One file has nothing to bound. |
| `openable` | boolean | `false` | True puts an open button beside each row's copy. A press on that button sends file-edits:open, and the owner opens the file. A deleted row keeps the button, unseen and out of reach, so the copy glyphs stay in one column. False hides every open button. A row press only copies. |

## Events

| Name | Data |
| --- | --- |
| `file-edits:open` | `path: string, action: string` |
| `file-edits:copy` | `path: string, action: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--file-edits-added` | `var(--color-success, oklch(0.78 0.16 155))` | Colour of added-line counts and the created action icon. |
| `--file-edits-removed` | `var(--color-danger, oklch(0.68 0.2 25))` | Colour of removed-line counts and the deleted action icon. |
| `--file-edits-head-shadow` | `a hairline and a soft shadow` | The shadow the summary casts on the rows while some are beneath it. none removes it. |
| `--file-edits-head-fill` | `var(--strip-fill)` | The shade an open summary lays over its glass, so the header reads apart from the list. transparent leaves the summary the colour of the rows. |
| `--file-edits-head-rule` | `var(--strip-rule)` | The hairline between an open summary and the list at rest. |
| `--header-glass-alpha` | `0.6` | How solid the glass summary is, the core token. Lower shows more of the rows passing under it. |

## Rows

The summary is prose in a span. Its floor is the spacing standard's header floor, --surface-header-min-block-size, which every AI block header shares, so a chat log stays even. Rows are standard interactive rows (--row-min-block-size, --row-padding-*), and the body pad gives back the row padding so a row's text keeps the header's edge. Each row is one line: the action icon in its colour, whose tooltip names it, the file icon, the path, the tool, the counts, and the copy glyph at the end. With openable, an open button follows the copy glyph. The file icon is file-kind.js fileIcon: the brand glyph of the language or tool the file is written in (JavaScript, TypeScript, React, CSS, Sass, HTML, Markdown, JSON, YAML, Python, Rust, Go, Java, Kotlin, Swift, Ruby, PHP, C, C++, shell, Docker, git, .env, npm, Vue, Svelte, GraphQL, Lua, Dart, TOML), else the Lucide icon for its kind, painted in the muted text colour like every brand glyph. The path is a .truncate-start line: a long one loses its start, so its last folders and the file name stay, with the whole path as the tooltip, shown as written (tooltipVerbatim). That tooltip shows only while the path is cut. A rename or a move names both paths in it, so it always shows. The folder is dimmed and the name is bold. With from, the row shows the old path, an arrow, and then the new name alone when the folder is the same (a rename), or the new path when it changed (a move, which reads Moved even when the action says renamed, as git reports it; the open payload keeps the action as given). A move cuts both paths alike, so where the file was stays in view; a rename keeps its new name whole and the old path takes the cut. The grid is the shared util [data-collapse] / [data-collapse-inner]. chat-row keeps the header, toggle, chevron, and pad hooks (data-chat-row, data-chat-summary, data-chat-toggle, data-chat-chevron, data-chat-pad). Padding stays on the pad so a closed body measures 0, and the body is inert while closed. The component never opens a path. The open button sends file-edits:open, and the owner opens the file.

## One file

With exactly one item the row is the whole block. The summary, its title, its totals and the toggle are gone, and data-single on the frame shows the row where the summary would be, edge to edge: it takes the header floor (--file-edits-head-size, so the tap floor on touch too), the header padding (--surface-header-padding-block, --surface-padding-inline) and the frame's inner corners (--chat-row-inner-radius). A one-file block is as tall as a closed list and every other header in a chat log, and its text starts on the header's edge. It is the same list row: a press copies its path and sends file-edits:copy. With openable, the open button beside it sends file-edits:open. While that button shows, the lone row keeps a list row's end insets, so the button stands in from the frame as the words do from the start. title, expanded and maxHeight apply once a second file arrives. Then the block becomes the list and the first row stays mounted. In an open list the body opens from closed on the collapse clock; a closed list stays a summary. Back to one file, the summary goes and the row stands alone again. REJECTED: a second template or an ifThen branch for one file (a second row implementation, and the row would remount when a file arrives); the row drawn in the summary through a filtered list (a second list spot over the same items, and the body would hold a second, inert copy of the row).

## Scroll

The open list is bounded by maxHeight and scrolls in a ui-scroll-area. The summary is the core .header-glass and lies over the top of the list: the rows start one summary down, so nothing is under the glass at first, and scrolled they pass under it and show through the frost. While rows are beneath it the summary casts --file-edits-head-shadow on them. The end of the list fades while there is more below and clears at the end. A row focused with the keyboard scrolls in clear of the summary. The glass sits on the row's own ground (--background-panel), so a closed row matches the other blocks of a chat log; --header-glass-alpha tunes it. Open, the summary is a strip: --file-edits-head-fill lies over that ground and the hairline --file-edits-head-rule parts it from the rows, so the header reads a shade apart from the list before anything has scrolled. The first row starts as far below the strip as the last row ends above the frame. The summary's corners are the frame's inner corners, which chat-row.css sets on every header, so its fill and its frost never show past the frame's radius. Under reduced motion the frost goes and the summary takes the solid popup fill, as .header-glass does everywhere. maxHeight empty leaves the list as tall as its rows, with nothing to scroll, for an owner that wants every row in its own scroll. ui-ai-worker keeps the default, so a long list scrolls inside the open card. The steps are the ones in docs/library/styles/glass.md.

## Copy

Each row is a ui-copy-button whose value is the item's path, so a press anywhere on the row, or Enter or Space on it, copies that path. path is where the file is now: a rename or a move copies the new path, never from. The clipboard write, the check that replaces the copy glyph for a moment and the announcement (Path copied) are ui-copy-button's. file-edits:copy { path, action } follows a write that landed; a refused write sends nothing and shows no check. A row press sends no file-edits:open. With openable, an open button sits after the copy control. Its tooltip says Open and its name is Open followed by the path. A press on it sends file-edits:open { path, action }, and the owner opens the file. A deleted file's button stays in the row, unseen and out of reach, so every copy glyph stays in one column. Both events carry the action as the item gave it. The copy button's label is the row's name for a screen reader, in place of the row's content, so it says what a press does and then what the row shows: Copy path src/app.js. Edited, +12 −3, or Copy path src/names.js. Renamed from src/legacy-names.js. REJECTED: a clipboard call in this component with its own flash and live region (ui-copy-button is the one copy control); a copy button beside each row (the row is the target); copying the old path of a rename.

## Related

- `ui-copy-button`
- `ui-icon-button`
- `ui-scroll-area`
- `ui-ai-worker`

</i0-component-readme>
