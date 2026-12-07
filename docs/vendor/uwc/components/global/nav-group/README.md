<i0-component-readme name="nav-group" tag="ui-nav-group" version="1.3.3">

# nav-group — `ui-nav-group`

| Field | Value |
| --- | --- |
| **Tag** | `ui-nav-group` |
| **Class** | `UINavGroup` |
| **Version** | 1.3.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One collapsible group of links in a navigation rail, or one column of a wide navigation panel, under its label. The rail is a vertical ui-nav-rail; with collapsible false it is a column of a ui-nav-section wide panel, and its label is an overline heading over every row. Composes ui-collapsible + list() of ui-nav-link, or of nested ui-nav-group when an item itself carries items.

## Installation / Usage

### Basic

```html
<ui-nav-group
  .state.label=${'Library'}
  .state.items=${this.state.items}
  @nav-group:toggle=${this.handleToggle}></ui-nav-group>
```

```js
// nav-group:toggle detail.data is id, open.
// nav-group:flyout detail.data is id.
static state = {
  open: false,
  items: [
    {
      id: 'home',
      label: 'Home',
      href: '/home',
    },
    {
      id: 'notes',
      label: 'Notes',
      href: '/notes',
    },
  ],
};
handleToggle(domEvent) {
  this.state.open = domEvent.detail.data.open;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | Group id. Emitted on nav-group:toggle and nav-group:flyout. |
| `label` | string | `''` | Heading passed to the inner ui-collapsible. With collapsible false, the column's overline heading; empty draws none. |
| `icon` | string | `''` | Icon name passed to the inner ui-collapsible. |
| `open` | boolean | `false` | Expanded. Closed groups filter() their children out of the tree; opening notifies items so the keep predicate remounts this group only. |
| `aria` | object | `{}` | Screen-reader attributes forwarded to the inner summary. aria.description replaces the count description, so a rail can say how many rows the badge stands for.<br>`description?` string — Replaces the count as the summary description. |
| `count` | number | `0` | Count badge on the collapsible heading. The badge is hidden from the summary's name. aria.description replaces the count as the summary's description. |
| `items` | array | `[]` | Child rows. A row whose items is an array is a folder, drawn as a nested ui-nav-group. Any other row is a ui-nav-link. A level may mix both: its folders come first, then its links, each in the order they were given. Keyed by linkId ?? id ?? index. A link row takes its linkId and itemIndex as row state, so a pick reports the link's own id and position; the link objects are not written to. A nested group takes the rail, guides and a depth one deeper, through rowState. The rows sit in a column with gap sm, 2xs in a column.<br>`linkId?` string — The row id.<br>`id?` string — Bridged into linkId. id is a forbidden state key.<br>`label?` string — The row label.<br>`description?` string — A second line. Empty draws none.<br>`href?` string — The address. Empty is #.<br>`icon?` string — A glyph. Empty draws none.<br>`tooltip?` string — A tooltip that differs from the label. Empty uses the label while it is cut.<br>`disabled?` boolean — Blocks the press.<br>`active?` boolean — The current page.<br>`count?` number — A badge. 0 draws none.<br>`native?` boolean — An unmodified click keeps the browser navigation.<br>`open?` boolean — A folder is expanded.<br>`items?` array — Child rows. Present, the row is a nested group.<br>`collapsible?` boolean — False draws a folder as an overline. |
| `collapsible` | boolean | `true` | false draws no disclosure: the label is an overline heading over every row, which shows whether open is set or not. ui-nav-pane sets it on each column of a wide panel. |
| `rail` | string | `''` | The rail this group sits in: full or slim, empty outside one. ui-nav-rail sets it. Empty leaves data-rail off the inner ui-collapsible and passes rail '' to each row. full and slim set data-rail on that collapsible and on each row, including a nested group. Any other word is set on that collapsible.<br>Values: `''`, `'full'`, `'slim'` |
| `guides` | boolean | `false` | Draws a guide down each open level, under the icon of the group that holds it. A parent hands guides down through rowState, and this group hands them to each nested group the same way. |
| `depth` | number | `0` | How deep the group sits. 0 at the top. A parent group sets it through rowState, one deeper than its own. The open level reads it as data-depth, which picks the guide colour. |

## Events

| Name | Data |
| --- | --- |
| `nav-group:toggle` | `id: string, open: boolean` |
| `nav-group:flyout` | `id: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--nav-link-padding-inline` | `0.75rem` | The links' inline padding. A column's heading starts this far in, where the link words do. |
| `--nav-guide-indent` | `1.05rem` | How far an open level's rows step in. The guide runs down that room, centred under the holding group's icon. |
| `--nav-guide-width` | `1px` | Thickness of the guide. |
| `--nav-guide-color` | `color-mix(in oklab, var(--text-main) 14%, transparent)` | Guide colour past the sixth level, and for any level whose own colour is left unset. |
| `--nav-guide-color-1` | `var(--nav-guide-color, color-mix(in oklab, var(--text-main) 14%, transparent))` | Guide colour under a top group, depth 0. |
| `--nav-guide-color-2` | `var(--nav-guide-color, color-mix(in oklab, var(--text-main) 14%, transparent))` | Guide colour at depth 1. |
| `--nav-guide-color-3` | `var(--nav-guide-color, color-mix(in oklab, var(--text-main) 14%, transparent))` | Guide colour at depth 2. |
| `--nav-guide-color-4` | `var(--nav-guide-color, color-mix(in oklab, var(--text-main) 14%, transparent))` | Guide colour at depth 3. |
| `--nav-guide-color-5` | `var(--nav-guide-color, color-mix(in oklab, var(--text-main) 14%, transparent))` | Guide colour at depth 4. |
| `--nav-guide-color-6` | `var(--nav-guide-color, color-mix(in oklab, var(--text-main) 14%, transparent))` | Guide colour at depth 5. |
| `--nav-guide-active-color` | `color-mix(in oklab, var(--cyan, var(--teal)) 65%, transparent)` | Guide colour of the level that holds the active link. A direct link of that group. |

## Compose / do not confuse

Lives inside `ui-nav-rail`, where it owns one `ui-collapsible`, or inside `ui-nav-pane` as a column (`collapsible` false), where it owns none. Nested collapse is per-group `open` — a child toggle does not write this group's open.

`nav-group:flyout` fires when `rail` is slim. A slim click reads `state.rail`.

Do not use `ui-nav-section` for a vertical accordion rail — that is the horizontal hover mega-nav.

## Guides

With `guides` on, each open level's rows step in by `--nav-guide-indent` and a guide runs down that room, centred under the icon of the group that holds them. The line is `--nav-guide-width`. Colour is per level: `--nav-guide-color-1` under a top group, through `--nav-guide-color-6`, and `--nav-guide-color` past that and for any level left unset. The level whose own link is active takes `--nav-guide-active-color`. Set the colours on the rail or any ancestor. The room and the line ease out with `--nav-fold`, so a slim rail shows neither. A parent hands `guides` and `depth` to each nested group through `rowState`. A level may mix folders and links: folders first, then links, each in the order they were given. A column (`collapsible` false) lists its rows and hands the guides down, and draws no guide of its own.

</i0-component-readme>
