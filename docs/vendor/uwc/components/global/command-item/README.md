<i0-component-readme name="command-item" tag="ui-command-item" version="1.3.4">

# command-item — `ui-command-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-command-item` |
| **Class** | `UICommandItem` |
| **Version** | 1.3.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-24 |

ui-command-item — one row of ui-command-palette and ui-search-palette. The ui-menu-item field shape (label, value, keyboard, disabled, separator) plus group, icon, badge and an optional description line. Its own element, so UICollection's list() routes assignState to it. role="option": a palette is a listbox, not a menu. Emits command-item:select { value } on a click, and command-item:point { value } when a pointer rests on it, so the palette's active pill follows the pointer.

## Installation / Usage

### Palette items

```html
<ui-button @button:click=${this.handleOpen}>Commands</ui-button>
<ui-command-palette
  .state.items=${this.state.items}
  .state.open=${this.state.open}
  @command-palette:close=${this.handleClose}></ui-command-palette>
```

```js
// command-palette:close carries no detail.data. Each item is one ui-command-item row.
static state = {
  open: false,
  items: [
    {
      label: 'Copy address',
      description: 'Copy the wallet address',
      value: 'copy',
      keyboard: 'mod+c',
      icon: 'copy',
      group: 'Edit',
    },
    {
      label: 'Release notes',
      value: 'notes',
      icon: 'file-text',
      badge: 'New',
      group: 'Help',
    },
  ],
};
handleOpen() {
  this.state.open = true;
}
handleClose() {
  this.state.open = false;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | string | `''` | The row's words. Empty falls back to value. |
| `description` | string | `''` | Optional muted second line under the label, and the option's aria-description. Search matches label and keywords, not this. |
| `badge` | string | `''` | A short word or count after the label, such as New or 12, on a bold ui-badge (size sm). It joins the option's aria-description after the description line. |
| `value` | string | `''` | Reported by command-item:select and command-item:point, and used for the option id. |
| `keyboard` | string\|Array<string> | `''` | Shortcut hint, painted as a compact ui-keyboard (size sm). 'mod+k' and 'g e' split into caps. A chord is also aria-keyshortcuts: modifiers, then one key. mod is the platform modifier. A sequence of keys is not written there. |
| `icon` | string | `''` | ui-icon name before the label. |
| `group` | string | `''` | Group name; the first row of a group (groupStart) paints it as a heading. |
| `disabled` | boolean | `false` | Dimmed, aria-disabled, and never selected. |
| `separator` | boolean | `false` | A rule instead of an option. |
| `active` | boolean | `false` | The palette's cursor row (aria-selected). The palette writes it. |
| `groupStart` | boolean | `false` | The first row of its group, which paints the group name above the row. The palette writes it as row state, never onto the caller's item. |
| `columnStart` | boolean | `false` | True on the first row of columns 2 and up in an expanded palette, where the column breaks. The palette writes it, and the row carries it as data-column-start. |
| `aria` | object | `{}` | Screen-reader attributes for the option. The label names it. aria.label replaces that name. The description is aria-description. aria.description replaces it. The shortcut is aria-keyshortcuts, not part of the name.<br>`label?` string — The accessible name. It replaces the label, else the value.<br>`description?` string — The accessible description. It replaces the second line and the badge. |

## Events

| Name | Data |
| --- | --- |
| `command-item:select` | `value: string` |
| `command-item:point` | `value: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--command-item-cursor-fill` | `var(--surface-tint, rgb(255 255 255 / 0.08))` | The fill of the active row and a hovered row. A palette that glides one active pill sets it transparent, so the pill is the only fill. |

## Naming

The option's name is its label, or its value when the label is empty. `aria.label` replaces that name. The description is `aria-description` on the host. `aria.description` replaces it. A separator and an empty description write none. The description and the shortcut hint stay out of the name. A chord is `aria-keyshortcuts`, modifiers first: `ctrl` is Control, `meta` is Meta, `alt` is Alt, `shift` is Shift. `mod` is the platform's modifier. A sequence of keys is not written there.

## Rows

Every row is an interactive row from the spacing standard: the --row-padding-* tokens and the --row-min-block-size floor. The shortcut is a compact ui-keyboard that fits inside that floor, so a row with a shortcut and a row without one are the same height. A description adds a second line.

## Width

The row is an inline-size container named command-item, so it answers its own width wherever it sits. The label keeps one line and is cut with an ellipsis. The description runs onto a second line before it is cut. Under 18rem the shortcut leaves the row; a chord stays named in aria-keyshortcuts.

## Pointer

controlElement() answers the row's own control: the box a palette's active pill lands on. The group name above a group's first row sits outside it. A pointer resting on the row emits command-item:point, so the palette makes it the active row and the pill follows the pointer. A touch has no hover, so its press asks instead, and the row it taps lights before it presses. The active row, a disabled row and a separator never ask. A pointer holding the row presses it to --press-scale on the spring, and the palette's pill presses with it. A mousedown on the row keeps focus in the palette's search field, which points at the active row through aria-activedescendant, so the next key still types into the query.

## Related

- `ui-command-palette`
- `ui-search-palette`
- `ui-keyboard`
- `ui-badge`

</i0-component-readme>
