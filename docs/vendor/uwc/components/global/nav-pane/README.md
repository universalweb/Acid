<i0-component-readme name="nav-pane" tag="ui-nav-pane" version="1.2.3">

# nav-pane — `ui-nav-pane`

| Field | Value |
| --- | --- |
| **Tag** | `ui-nav-pane` |
| **Class** | `UINavPane` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One sliding content pane inside ui-nav-section. Owns built-in links via list(ui-nav-link), columns of links via list(ui-nav-group), and a default slot for rich views, all inside a ui-section. A wide pane runs its panel's width and holds its content to the measure.

## Installation / Usage

### Basic

```html
<ui-nav-pane
  .state.aria=${this.state.aria}
  .state.links=${this.state.links}
  @nav-pane:select=${this.handleSelect}></ui-nav-pane>
```

```js
// nav-pane:select detail.data is id, item, index, href, panelId.
static state = {
  aria: {
    label: 'Menu',
  },
  links: [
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
  picked: '',
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.href;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `panelId` | string | `''` | Stable pane id. list() items that carry id are bridged into panelId (id is a forbidden Element prototype state key). Parent stamps this from the item id/label. |
| `id` | string | `''` | Reads and writes panelId. A list item's id uses this getter, because id is a forbidden Element prototype state key. |
| `aria` | object | `{}` | Screen-reader attributes. The region name defaults to panelId, then Menu. aria.label overrides it.<br>`label?` string — The region name. Empty keeps panelId, then Menu. |
| `panelIndex` | number | `0` | Index among panel-capable items. Parent stamps at item-sync time. |
| `links` | array | `[]` | Built-in rows, painted with list(ui-nav-link). Empty leaves the list out. Each row takes its linkId (the link's id) and itemIndex as row state; the link objects are not written to.<br>`linkId?` string — The row id.<br>`id?` string — Bridged into linkId. id is a forbidden state key.<br>`label?` string — The row label.<br>`description?` string — A second line. Empty draws none.<br>`href?` string — The address. Empty is #.<br>`icon?` string — A glyph. Empty draws none.<br>`tooltip?` string — A tooltip that differs from the label. Empty uses the label while it is cut.<br>`disabled?` boolean — Blocks the press.<br>`active?` boolean — The current page.<br>`count?` number — A badge. 0 draws none.<br>`native?` boolean — An unmodified click keeps the browser navigation. |
| `groups` | array | `[]` | Columns of links, each { id, label, items }, painted with list(ui-nav-group) and collapsible false: the label an overline heading over every row. Empty leaves the columns out. Columns keep 11rem and fill from the start edge, so a panel of a few lists leaves the tracks it does not use empty at its end.<br>`id?` string — The column id.<br>`label?` string — The overline heading.<br>`items` array — The column links. |
| `wide` | boolean | `false` | ui-nav-section stamps it while its panel opens wide (panelWidth strip, bar or full). The host takes data-wide and runs the panel's width, and its ui-section holds the content to the measure with sm padding. Each link's inline padding hangs past the content edge, so the words of every column start on it. Otherwise the section fills, unpadded. |
| `active` | boolean | `false` | Open pane. Parent stamps at open/switch time; reflected onto the host via applySlideFlags. |
| `slideOffset` | number | `0` | Distance from the open panel in pane-track units (0 = active). Parent stamps. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Rich view. Named light-DOM children on ui-nav-section (slot='products') are moved into the matching pane's default slot. |

## Events

| Name | Data |
| --- | --- |
| `nav-pane:select` | `id: string, item: object, index: number, href: string, panelId: string` |

## Compose / do not confuse

Child of `ui-nav-section` (filter of panel-capable items). Forwards `nav-link:select` from the built-in links list, the columns, AND slotted rich views that contain `ui-nav-link`.

Do not reuse this pane for `ui-menubar`. Menubar panes own `ui-menu-item` rows; this pane's policy is nav-links + a default slot.

## Related

- `ui-nav-section`
- `ui-nav-group`
- `ui-section`

</i0-component-readme>
