<i0-component-readme name="launcher-row" tag="ui-launcher-row" version="1.0.3">

# launcher-row — `ui-launcher-row`

| Field | Value |
| --- | --- |
| **Tag** | `ui-launcher-row` |
| **Class** | `UILauncherRow` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-18 |

One row in ui-launcher: a place to go or a thing to make, with a line under its label and an optional key hint. A navigate row with a safe link is an anchor. Everything else is a button. A press emits launcher-row:select.

## Installation / Usage

### Basic

```html
<ui-launcher-row
  .state.itemId=${'settings'}
  .state.label=${'Settings'}
  .state.icon=${'settings'}
  .state.description=${'Theme, keys and accounts'}
  .state.href=${'/settings'}
  @launcher-row:select=${this.handleSelect}></ui-launcher-row>
```

```js
// launcher-row:select detail.data is id, action, href, and item.
static state = {
  lastId: '',
};
handleSelect(domEvent) {
  this.state.lastId = domEvent.detail.data.id;
}
```

## Examples

### Spawn

```html
<ui-launcher-row
  .state.itemId=${'terminal'}
  .state.label=${'New terminal'}
  .state.icon=${'square-terminal'}
  .state.description=${'A shell in this folder'}
  .state.shortcut=${this.state.keys}
  @launcher-row:select=${this.handleSelect}></ui-launcher-row>
```

```js
// launcher-row:select detail.data is id, action, href, and item. action is spawn here.
static state = {
  keys: ['ctrl', 't'],
  lastMade: '',
};
handleSelect(domEvent) {
  this.state.lastMade = domEvent.detail.data.id;
}
```

### Current

```html
<ui-launcher-row
  .state.itemId=${'overview'}
  .state.label=${'Overview'}
  .state.icon=${'layout-dashboard'}
  .state.href=${'/overview'}
  .state.current=${true}></ui-launcher-row>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `itemId` | string | `''` | The id on launcher-row:select. The panel copies id onto itemId before paint. |
| `label` | string | `''` | The row caption. |
| `icon` | string | `''` | An icon name beside the caption. |
| `description` | string | `''` | A second line under the caption. Empty leaves it out. |
| `href` | string | `''` | Where a navigate row goes. A safe link draws an anchor. Empty, or a link that is not safe, draws a button. |
| `target` | string | `''` | The anchor's target. _blank sets rel to noopener noreferrer. |
| `action` | string | `''` | navigate or spawn. Empty navigates when href is a safe link and spawns when it is not. spawn always draws a button. |
| `current` | boolean | `false` | The page the reader is on. The row wears the selected fill, aria-current page, and a Current badge in place of the glyph. |
| `badge` | string | `''` | A short count or word before the glyph, such as 3 or New. Empty leaves it out. |
| `shortcut` | Array<string> | `[]` | Key tokens for ui-keyboard, such as ctrl and t. Empty leaves the hint out. |
| `disabled` | boolean | `false` | True blocks the press and draws a button, so the link is not followed. |
| `glideHover` | boolean | `false` | The panel sets it. The panel draws the hover, so the row paints none of its own. |

## Events

| Name | Data |
| --- | --- |
| `launcher-row:select` | `id: string, action: string, href: string, item: object` |

## Face

A navigate row with a safe link is an anchor. A spawn row, a disabled row, and a navigate row with no safe link are buttons. shortcut is a ui-keyboard hint. The panel lays current and glideHover over the item and does not write them onto it. While glideHover is set, the row paints none of its own hover.

## Related

- `ui-launcher`
- `ui-control-center-row`
- `ui-launcher-tile`

</i0-component-readme>
