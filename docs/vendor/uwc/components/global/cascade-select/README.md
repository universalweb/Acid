<i0-component-readme name="cascade-select" tag="ui-cascade-select" version="1.2.5">

# cascade-select — `ui-cascade-select`

| Field | Value |
| --- | --- |
| **Tag** | `ui-cascade-select` |
| **Class** | `UICascadeSelect` |
| **Version** | 1.2.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-cascade-select — a ui-menu preset for a nested single selection. Groups nest in items. children is not read. display is path. deselectable is false. A leaf writes value and livePath and emits cascade-select:change { value, path, item }. path is only the inbound seed. The panel, the rows, and the open flag are ui-menu.

## Installation / Usage

### Basic

```html
<ui-cascade-select
  .state.items=${this.state.places}
  .state.placeholder=${'City'}
  .state.path=${this.state.path}
  @cascade-select:change=${this.handlePath}></ui-cascade-select>
```

```js
// cascade-select:change detail.data is value, path, item.
// path on the event is the path that was picked. The state key path is the seed, and a pick does not write it.
static state = {
  path: [],
  places: [
    {
      label: 'Australia',
      value: 'au',
      items: [
        {
          label: 'Sydney',
          value: 'syd',
        },
        {
          label: 'Melbourne',
          value: 'mel',
        },
      ],
    },
  ],
};
handlePath(domEvent) {
  this.state.path = domEvent.detail.data.path;
}
```

## Examples

### A header

```html
<ui-cascade-select
  .state.items=${this.state.places}
  .state.placeholder=${'City'}
  .state.path=${this.state.path}
  @cascade-select:change=${this.handlePath}>
  <span slot="header">Countries</span>
</ui-cascade-select>
```

```js
// cascade-select:change detail.data is value, path, item.
static state = {
  path: [],
  places: [
    {
      label: 'Australia',
      value: 'au',
      items: [
        {
          label: 'Sydney',
          value: 'syd',
        },
      ],
    },
  ],
};
handlePath(domEvent) {
  this.state.path = domEvent.detail.data.path;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Rows. A group is { label, value, items }. A leaf is { label, value }. children is not read.<br>`label` string — The row words.<br>`value` string — The row value. A leaf commits it. A group does not.<br>`items?` array — Child rows. A group has these. A leaf does not. children is not read. |
| `path` | Array<string> | `[]` | Inbound seed. Ancestor values, root first, leaf last. A pick does not write it. The same members are ignored. A different array replaces livePath and sets value to the leaf, or '' when the path is empty, and does not emit. A value that arrives without its path takes the path of the first leaf that holds it. |
| `livePath` | Array<string> | `[]` | The path the field shows. Seeded from path. A value that arrives without its path takes the path of the first leaf that holds it. A leaf pick, clear, and reset write this. |
| `value` | string | `''` | The leaf value. A pick writes it. A group click does not. A value that arrives without its path takes the path of the first leaf that holds it. |
| `placeholder` | string | `'Select…'` | Trigger text when nothing is picked. |
| `text` | string | `''` | Name prefix when there is no caption and no aria.label. |
| `selection` | string | `'single'` | Starts at single, one leaf. none is a command menu. multiple toggles a set. Any other word is none.<br>Values: `'none'`, `'single'`, `'multiple'` |
| `display` | string | `'path'` | Starts at path. The trigger joins the picked labels with ' / '. comma joins labels. chip paints chips and applies only while multiple. leaf is the same face as comma on a single selection. Any other word is comma.<br>Values: `'comma'`, `'chip'`, `'path'` |
| `deselectable` | boolean | `false` | Starts off, so a second press on the leaf does not clear it. |
| `feature` | string | `'cascade-select'` | Event prefix. The panel, the rows, and the open flag are ui-menu. |
| `showClear` | boolean | `false` | A clear control. Clear writes livePath [] and value '' and emits change. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Trigger words. They win when the slot has words, and they name the trigger. |
| `trigger` | Trigger content. |
| `header` | Panel content above the rows. |
| `footer` | Panel content below the rows. |
| `empty` | Replaces the empty message when no option is showing. |
| `value` | Replaces the selected label in the trigger. |

## Events

| Name | Data |
| --- | --- |
| `cascade-select:change` | `value: string, path: array, item: object` |
| `cascade-select:select` | `value: string, item: object, index: number, href: string, path: array` |
| `cascade-select:group-change` | `item: object, path: array` |
| `cascade-select:open` |  |
| `cascade-select:close` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--menu-trigger-hit` | `unset` | The block size of the text trigger at every size. Unset, the trigger reads --control-size for its size. The preset uses the menu sheet. |

## Surface

Groups nest in items. The class sets selection single, display path, feature cascade-select, deselectable false, placeholder Select…, and text empty. showClear and fullwidth stay off unless authored. A sized host sizes the field. fullwidth is the fluid field. A leaf pick writes value and livePath and does not write path. A value that arrives without its path takes the path of the first leaf that holds it. Re-applying the same path members leaves the pick. A group click does not commit. The behaviour table is on ui-menu, cascade-select section.

</i0-component-readme>
