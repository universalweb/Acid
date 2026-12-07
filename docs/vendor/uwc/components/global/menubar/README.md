<i0-component-readme name="menubar" tag="ui-menubar" version="1.3.1">

# menubar — `ui-menubar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-menubar` |
| **Class** | `UIMenubar` |
| **Version** | 1.3.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-menubar — a horizontal application menu bar (File / Edit / View …). Extends ui-menu to reuse its item layer. N triggers feed one shared auto-popover; PaneTrack slides the live panes. ui-menubar-pane stays a sibling file.

## Installation / Usage

### Basic

```html
  <ui-menubar .state.menus=${[
    { label: 'File', items: [{ label: 'New', value: 'new', keyboard: '⌘N' }, { separator: true }, { label: 'Quit', value: 'quit', danger: true }] },
    { label: 'Edit', items: [{ label: 'Undo', value: 'undo', keyboard: '⌘Z' }, { label: 'Redo', value: 'redo' }] },
  ]} @menu:select=${this.run}></ui-menubar>
```

```js
  import { UIMenubar } from './index.js';
  const host = new UIMenubar();
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `menus` | array | `[]` | The bar. Each entry is one menu. items and columns are the two ways to give it rows. A columns list is published onto items.<br>`label?` string — The bar words.<br>`icon?` string — A ui-icon name.<br>`tooltip?` string — Hover words. An icon-only item uses this, else its label, as its name.<br>`display?` string — icon, label or icon-label. Empty infers the face from the icon and the label.<br>Values: `'icon'`, `'label'`, `'icon-label'`<br>`items?` array — The menu's rows, the same records ui-menu takes.<br>`columns?` array — Columns of rows. Each is { heading?, items }. The heading becomes a disabled row, and the rows are published onto items. |
| `align` | string | `'start'` | Cross-axis alignment of the open panel under its bar item. The menu reads it.<br>Values: `'start'`, `'center'`, `'end'` |
| `offset` | number | `4` | Pixels between the bar item and the open panel. |

## Events

| Name | Data |
| --- | --- |
| `menu:select` | `value: string, item: object, index: number, href: string, path: array, menu: number` |

## Menu faces

Each menus entry is { label?, icon?, tooltip?, display?, items | columns }. A label alone is a text item. An icon and a label show both. An icon with no label is a square icon-only item: its tooltip, else its label, is the accessible name and shows on hover, and it names that menu's panel. display ('icon', 'label' or 'icon-label') overrides the inference, so display icon keeps a labelled menu icon-only. The rule is faceDisplay from ui-button, the same one ui-tab-button and ui-nav-trigger read.

## Presses

A click on a bar item opens its menu, or closes it when it is the open one. A click on another item switches the open menu: the panel stays shown and slides to the new pane. One press is one of those, never a close followed by an open.

Each bar item names the panel as its popover target, with the show action, so a press on an item is not a press outside the panel. The click is cancelled, so the bar's handler is the one toggle.

While a menu is open, a mouse or a pen over another item switches to it. A touch does not: it lands as a press, and its click switches. The panel wears the shared popover motion (core/dom/popover-motion.css): it grows out of its anchor on a spring and leaves quicker on --ease-in, held in the top layer through the leave. It is placed before it is revealed, and is-open after that placement is the gate through data-reveal; the open pane and the viewport size reset after the leave through deferCloseReset and resetAfterClose, and a reopen during the leave flushes that reset first.

## Submenus

ArrowRight opens the focused row's submenu, and otherwise moves to the next menu. ArrowLeft closes the innermost open submenu and focuses its parent row, and otherwise moves to the previous menu. Opening a pane closes open submenus first. Escape in a nested level closes that level. Escape on the pane closes the pane and returns focus to the bar item. A nested pick emits menu:select with path and the open menu's index.

## Nested menu

File → New is a nested ui-menu. submenuMode auto is a flyout at md and an inline accordion below it. ArrowRight opens a submenu or moves to the next menu. ArrowLeft closes one level or moves to the previous menu. Escape closes one level (WAI-ARIA APG), not the whole submenu chain. command receives the select event or the keydown. Selection mode ignores nested items. Hierarchical picking is ui-cascade-select. nav-section stays a disclosure of nav-link rows.

## Open menu rows

state.items is a read-only alias of the open menu's rows (menus[openMenu].items). While no menu is open it is one shared empty array. A write through state.items[index] and a write through state.menus[i].items[index] touch the same row objects. Assigning state.items is ignored.

</i0-component-readme>
