<i0-component-readme name="nav-link" tag="ui-nav-link" version="1.4.8">

# nav-link — `ui-nav-link`

| Field | Value |
| --- | --- |
| **Tag** | `ui-nav-link` |
| **Class** | `UINavLink` |
| **Version** | 1.4.8 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One href-centric link row. Own CE so list() routes assignState, icons use ui-icon via .state, and the row emits nav-link:select for ONE container listener on the pane, section, or rail.

## Installation / Usage

### Basic

```html
  <ui-nav-link .state.label=${'Home'} .state.href=${'/'}></ui-nav-link>
```

```js
  import { UINavLink } from './index.js';
  const host = new UINavLink({ label: 'Home', href: '/' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `linkId` | string | `''` | Stable row id. list() items that carry id are bridged into linkId (id is a forbidden Element prototype state key). |
| `id` | string | `''` | Reads and writes linkId. A list item's id uses this getter, because id is a forbidden Element prototype state key. |
| `label` | string | `''` | Visible row label. |
| `description` | string | `''` | Secondary line under the label. Empty leaves it out. |
| `href` | string | `'#'` | Anchor href. Unmodified click preventDefault + emit; modifier click leaves native navigation alone. |
| `icon` | string | `''` | ui-icon name. Empty skips the icon. |
| `tooltip` | string | `''` | An author tooltip that differs from the label always shows. Otherwise the tooltip is the label, and it shows only while the label is cut: on a slim rail, or past the row's end. |
| `disabled` | boolean | `false` | Blocks click and sets aria-disabled. |
| `itemIndex` | number | `-1` | Index in the parent list. Used as emit id fallback when linkId is empty. |
| `active` | boolean | `false` | Current-page flag. Sets aria-current='page' and data-active. |
| `count` | number | `0` | Badge amount. At 0 the badge is left out; labels 99+ above 99. |
| `native` | boolean | `false` | An unmodified click keeps the browser's navigation, which the router's intercept may still take over, as a plain ui-nav-trigger link does. nav-link:select still emits. ui-nav-section's collapsed menu sets it on the strip's plain links. |
| `rail` | string | `''` | The rail this link sits in: full or slim, empty outside one. ui-nav-rail and ui-nav-group set it. Empty removes data-rail from the host. full and slim set data-rail to that word. Any other word is set on the host and uses the full rail's paint. The sheet reads :host([data-rail]) and :host([data-rail='slim']).<br>Values: `''`, `'full'`, `'slim'` |
| `data-rail` | string | `''` | The host attribute the sheet reads. The link writes it from rail. Empty removes it. full and slim are the rail's two densities. Any other word is set on the host.<br>Values: `''`, `'full'`, `'slim'` |

## Events

| Name | Data |
| --- | --- |
| `nav-link:select` | `id: string, item: object, index: number, href: string` |
| `nav-link:active` | `active: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--nav-link-padding-inline` | `0.75rem` | The row's inline padding. A ui-nav-group column heading starts this far in, and a wide ui-nav-pane hangs it past its content edge, so the words of every column start on that edge. |

## Compose / do not confuse

Row child of `ui-nav-pane` (built-in `links` list or a slotted rich view), of `ui-nav-group` (a rail section or a wide panel's column), and of `ui-nav-rail` itself for its top-level `items`. Exists so `list()` can route state and the row can emit by name — the parent listens once (`@nav-link:select`).

`item` on the emit is `{ id, label, description, href, icon }` — not the whole state object.

Do not use `ui-menu-item` for an href row. Menu items are the command / kbd / danger row. Do not use `ui-nav-trigger` — that is a top-level control in `ui-nav-section`.

## Tooltip

The anchor's tooltip shows an author tooltip that says more than the label. Otherwise it shows the label, and only while the label is cut: on a slim rail, or past the row's end. The tooltip service measures the label as the tooltip shows (tooltipCut).

## Alignment

A link that is its icon and its label is centred on one line, whichever of the two is taller, so a large icon never leaves the words above its middle. With a `description` the words are two lines: the row is top-aligned and the icon sits on the label's line.

## Active fill

Outside a rail the active link paints its own fill and emits nothing. In a rail, `rail` full or slim, it emits `nav-link:active` with `{ active }` when it becomes or stops being the active one, and paints no fill of its own. `ui-nav-rail` listens and slides its one glide pill onto that link. In a rail the link paints no hover, focus or press fill either: the rail's hover pill glides to it. `UINavLink.is(node)` is the test the rail finds its links by.

## List key

`navItemKey(item, index)` is the `list()` key for nav rows: `linkId`, else `id`, else the position. `ui-nav-group` and `ui-nav-rail` key their rows with it.

## Folder

`isNavFolder(item)` is true when the row's `items` is an array, including an empty one. `ui-nav-group` uses it to draw that row as a nested group, and the rail's slim flyout uses the same test. Any other row is a link.

</i0-component-readme>
