<i0-component-readme name="nav-trigger" tag="ui-nav-trigger" version="1.4.5">

# nav-trigger — `ui-nav-trigger`

| Field | Value |
| --- | --- |
| **Tag** | `ui-nav-trigger` |
| **Class** | `UINavTrigger` |
| **Version** | 1.4.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One top-level control in ui-nav-section. Real child CE so list() routes state, ui-icon works via .state, and the row emits by name (no closest() across the bar).

## Installation / Usage

### Basic

```html
  <ui-nav-trigger .state.label=${'File'}></ui-nav-trigger>
```

```js
  import { UINavTrigger } from './index.js';
  const host = new UINavTrigger({ label: 'File' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `itemId` | string | `''` | Stable trigger id. list() items that carry id are bridged into itemId (id is a forbidden Element prototype state key). |
| `id` | string | `''` | Reads and writes itemId. A list item's id uses this getter, because id is a forbidden Element prototype state key. |
| `label` | string | `''` | Visible label. Left out when the item is icon-only: an icon with no label, or display icon. |
| `href` | string | `''` | When set and the item has no panel, the control is an <a>. Otherwise it is a <button>. |
| `icon` | string | `''` | Lead ui-icon name. Empty skips the icon. |
| `display` | string | `''` | icon, label, or icon-label. Empty infers: an icon and a label show both, an icon alone is the icon, and anything else is the label. Any other word infers the same way.<br>Values: `''`, `'icon'`, `'label'`, `'icon-label'` |
| `tooltip` | string | `''` | Shows only when it says more than what shows: a labelled trigger shows a tooltip that differs from its label, and never repeats the label. An icon-only trigger shows its tooltip, else its label. |
| `disabled` | boolean | `false` | Blocks activate and hover emits. |
| `panel` | boolean | `undefined` | Shared itemHasPanel policy: true forces a dropdown, false forbids one. Unset → links or groups not empty, else no href. |
| `chevron` | boolean | `undefined` | false hides the invert-arrow. Icon-only triggers never show it. Otherwise shown when itemHasPanel is true. |
| `links` | array | `[]` | Pane links for this item. Presence (length > 0) is one itemHasPanel true path.<br>`linkId?` string — The row id.<br>`id?` string — Bridged into linkId. id is a forbidden state key.<br>`label?` string — The row label.<br>`description?` string — A second line. Empty draws none.<br>`href?` string — The address. Empty is #.<br>`icon?` string — A glyph. Empty draws none.<br>`tooltip?` string — A tooltip that differs from the label. Empty uses the label while it is cut.<br>`disabled?` boolean — Blocks the press.<br>`active?` boolean — The current page.<br>`count?` number — A badge. 0 draws none.<br>`native?` boolean — An unmodified click keeps the browser navigation. |
| `groups` | array | `[]` | Columns of links for a wide panel, each { id, label, items }. Presence (length > 0) is another itemHasPanel true path.<br>`id?` string — The column id.<br>`label?` string — The column heading.<br>`items` array — The column links. |
| `itemIndex` | number | `0` | Index in the parent items list. Emitted on select and hover. |
| `expanded` | boolean | `false` | Open flag stamped by the parent when this trigger's panel is showing. |
| `tabStop` | boolean | `false` | true → tabindex 0, else -1. Parent owns roving tab stop. |
| `glideHover` | boolean | `false` | true when the owner's glide pill draws the hover and the open fill. The control takes data-glide-hover and paints neither. ui-nav-section sets it on every trigger of its strip. |
| `hasPanel` | boolean | `false` | Optional stamp. hasPanel() recomputes from itemHasPanel(this.state) and is what select/hover emit. |
| `panelTarget` | Element | `null` | The owner's panel element. A trigger with a panel names it as its control's popover target, with the show action, so a press on the trigger is not a press outside that panel. The panel is outside this shadow root, so the control takes the element and not an id. The owner sets it. |
| `aria` | object | `{}` | Screen-reader attributes. A visible label names the control. An icon-only control is named by aria.label, else a text tooltip, else its label. A rich tooltip is not a name.<br>`label?` string — The control name. An icon-only control uses it before the tooltip. |

## Events

| Name | Data |
| --- | --- |
| `nav-trigger:select` | `id: string, index: number, href: string, hasPanel: boolean` |
| `nav-trigger:hover` | `id: string, index: number, hasPanel: boolean` |

## Naming

A visible `label` names the control. An icon-only trigger leaves that label out and is named by `aria.label`, or by a text tooltip, or by the label when the tooltip is empty. A rich tooltip is not a name.

A tooltip shows only when it says more than the trigger shows. A label that shows in full is never repeated as a tooltip, so a tooltip equal to the label shows nothing. An icon-only trigger shows its tooltip, else its label.

## Compose / do not confuse

Row child of `ui-nav-section` (`list('items', UINavTrigger)`). Exists so `list()` can route state and the row can emit by name — the bar listens once (`@nav-trigger:select` / `@nav-trigger:hover`).

`href` on the select payload is omitted when empty.

nav-trigger:hover is for a pointer that hovers, a mouse or a pen. A touch enters where it lands, as the start of a press, so it emits no hover and the click's nav-trigger:select answers it (pointerHovers).

Do not use `ui-nav-link` here — that is an href row inside a pane or rail group. Do not use `ui-menu-item` — that is the command row inside `ui-menu` / `ui-menubar`.

</i0-component-readme>
