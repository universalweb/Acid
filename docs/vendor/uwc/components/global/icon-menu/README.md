<i0-component-readme name="icon-menu" tag="ui-icon-menu" version="1.3.3">

# icon-menu — `ui-icon-menu`

| Field | Value |
| --- | --- |
| **Tag** | `ui-icon-menu` |
| **Class** | `UIIconMenu` |
| **Version** | 1.3.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-icon-menu — A menu whose button shows the icon of the option picked. It is a static preset of ui-menu. The class has no methods. selection single, iconFace, feature icon-menu, text empty, iconSwap spring. The trigger shows the picked row's icon. Hover shows that row's label. showValue also draws that label beside the glyph and is off unless a host sets it. The model picker sets it. A pick highlights the row. The old glyph spins out and the new one springs in. Rows are ui-menu-item. A pick emits icon-menu:change { value, item }.

## Installation / Usage

### Basic

```html
  <ui-icon-menu .state.value=${'board'} .state.items=${[
    { value: 'board', label: 'Board', icon: 'layout-grid' },
    { value: 'list', label: 'List', icon: 'list' },
  ]} @icon-menu:change=${this.onView}></ui-icon-menu>
```

```js
  import { UIIconMenu } from './index.js';
  const host = new UIIconMenu({
    value: 'board',
    items: [{ value: 'board', label: 'Board', icon: 'layout-grid' }],
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | string | `''` | The trigger's size: xs, sm, md or lg. Empty is md.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |

## Events

| Name | Data |
| --- | --- |
| `icon-menu:change` | `value: string, item: object` |
| `icon-menu:select` | `value: string, item: object, index: number` |

## Preset

ui-icon-menu is ui-menu with static state only. The class adds no methods. The preset is selection single, iconFace, feature icon-menu, and text empty. The trigger is a ui-icon-button. It shows the picked row's icon, or state.icon when that row has none, and size is its size step: xs, sm, md (the default) or lg. There is no value text or caret. Hover shows the picked label, or the placeholder when nothing is picked. The accessible name stays the caption plus that label. The picked row keeps the selection highlight. Each row keeps its own icon beside the check. A pick emits icon-menu:select every time and icon-menu:change when the value changes. Editable, native and inline ignore iconFace, the same as ui-menu.

## Related

- `ui-menu`

</i0-component-readme>
