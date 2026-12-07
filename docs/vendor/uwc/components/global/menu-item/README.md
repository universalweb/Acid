<i0-component-readme name="menu-item" tag="ui-menu-item" version="1.3.1">

# menu-item — `ui-menu-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-menu-item` |
| **Class** | `UIMenuItem` |
| **Version** | 1.3.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

One row of a ui-menu, ui-context-menu, ui-menubar or ui-split-button dropdown. Order is the check column, the row's own lead icon, the label and its description, the hotkey, and the row's own end icon. iconTone colours the lead glyph. Empty keeps the row's ink. A real <a> when href is set, else a button. Emits menu-item:select for one container listener on the parent. The row's own buttons (actions) sit beside its control, over its end: a press emits menu-item:action and leaves the row unpicked.

## Installation / Usage

### Basic

```html
  <ui-menu .state.items=${[
    { label: 'Rename', value: 'rename', keyboard: '⌘R' },
    { label: 'Euro', value: 'eur', icon: 'currency-eur', iconTone: 'success', checkable: true, checked: true },
    { label: 'Docs', value: 'docs', href: '#docs' },
  ]}></ui-menu>
```

```js
  import { UIMenuItem } from './index.js';
  const host = new UIMenuItem({ label: 'Rename', value: 'rename' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `description` | string | `''` | Second line under the label. Empty leaves it out. |
| `icon` | string | `''` | The row's own lead glyph (any ui-icon name, currency-<code> included). It stays when the row is picked unless activeIcon is set. It is not the selection mark. |
| `iconTone` | string | `''` | The lead glyph's ui-icon tone: muted, subtle, success, warning, danger, info, or accent. The label keeps its ink. Empty is the row's own ink. A ui-menu single selection reads it for the value lead and for the iconFace button. A multiple iconFace stays neutral.<br>Values: `'muted'`, `'subtle'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'` |
| `activeIcon` | string | `''` | The row's own lead glyph while the row is checked or active. It does not replace the check column. |
| `leadText` | string | `''` | A text lead (a sign, an initial) instead of a glyph. Wins over icon. |
| `avatar` | string\|boolean | `''` | A person's face as the lead: a photo address, or true for the label's initials. A photo that fails shows the initials. It wins over leadText and icon. Built only for a row that has one. |
| `tooltip` | string\|ComponentPartialTemplate\|ComponentHTMLTemplate\|Element | `''` | The row's hover text, or a rich card (a template or an element) that says more than the label. It always shows. Empty, or the label itself, shows the label only while the row cuts it: a column of a grid panel narrower than its words ends the label in an ellipsis. |
| `actions` | Array<{ id, icon, label }> | `[]` | The row's own buttons at its end, beside the control and never inside it. Each is an icon button named by its label, out of the Tab order. They show while the pointer is on the row or focus is in it, and always on a touch screen. A press emits menu-item:action { id, value } and leaves the row unpicked. Enter and Space stay with the button. The deeper arrow walks on through the buttons, and the back arrow walks back, then to the row. A disabled row draws none.<br>`id` string — What a press names in menu-item:action.<br>`icon` string — The button's glyph.<br>`label` string — The button's name and tooltip. |
| `checkIdle / checkActive` | string | `'' / ''` | Menu-owned. The menu list sets these on the row. A host never sets them on the item. An empty name hides the check column. |
| `checkFilled` | boolean | `false` | Menu-owned. When true and the row is picked, the idle circle check fills. The menu list sets it from activeCheckFilled. A host never sets it on the item. The fill uses the check column's success colour. |
| `checkEnd` | boolean | `false` | Menu-owned. When true the check column is mounted after the row's own end icon. The menu list sets it from checkPosition end. |
| `rowRole` | string | `''` | Menu-owned control role. menuitem or menuitemcheckbox in a menu. option is the selection role: the row then sets aria-selected and omits aria-checked. A host never sets it on the item. |
| `closeOnSelect` | boolean\|null | `null` | null follows the menu. false keeps the panel open when this row is picked, and on a group row it keeps a pick inside that list open. true closes even when the menu would stay open. The split button uses the same row field. It is not a split-button setting. |

## Events

| Name | Data |
| --- | --- |
| `menu-item:select` | `value: string, href: string` |
| `menu-item:action` | `id: string, value: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `openSubmenu(fromKeyboard)` | `void` | Open the nested menu. A click that light-dismissed it does not reopen it. A row with no submenu does nothing.<br>`fromKeyboard` boolean — True when a key opened it. |
| `closeSubmenu()` | `void` | Close the nested menu. An accordion stays mounted and hides. A row with no submenu does nothing. |
| `relaySubmenuPick(data)` | `void` | Emit menu-item:select with value, href, item, index, path, choice, level and immediate copied off the argument. path is that array, or empty when it is not one, so the owner takes the relay. choice and immediate are booleans. level is the given level, or null when it is missing. This row does not prepend itself.<br>`data` object — The pick the nested menu forwarded. |

</i0-component-readme>
