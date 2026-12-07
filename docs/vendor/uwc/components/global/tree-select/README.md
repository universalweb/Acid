<i0-component-readme name="tree-select" tag="ui-tree-select" version="1.2.0">

# tree-select — `ui-tree-select`

| Field | Value |
| --- | --- |
| **Tag** | `ui-tree-select` |
| **Class** | `UITreeSelect` |
| **Version** | 1.2.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

ui-tree-select — form select over hierarchical tree data. Trigger + overlay; the panel hosts <ui-tree> (no second flatten). The panel is `popover="auto"` so it paints in the top layer (escapes preview `.demo` paint-contain / overflow clip).

## Installation / Usage

### Basic

```html
<ui-tree-select
  .state.items=${this.state.nodes}
  .state.placeholder=${'Pick a file'}
  .state.value=${this.state.path}
  @tree-select:change=${this.handlePick}></ui-tree-select>
```

```js
// tree-select:change detail.data is value, item.
static state = {
  path: '',
  nodes: [
    {
      id: 'core',
      label: 'Core',
      children: [
        {
          id: 'base',
          label: 'base.js',
        },
      ],
    },
  ],
};
handlePick(domEvent) {
  this.state.path = domEvent.detail.data.value;
}
```

## Examples

### A filter

```html
<ui-tree-select
  .state.items=${this.state.nodes}
  .state.query=${this.state.query}
  .state.value=${this.state.path}
  @tree-select:input=${this.handleQuery}
  @tree-select:change=${this.handlePick}></ui-tree-select>
```

```js
// tree-select:input detail.data is value. It is the filter text.
// tree-select:change detail.data is value, item.
static state = {
  path: '',
  query: '',
  nodes: [
    {
      id: 'core',
      label: 'Core',
      children: [
        {
          id: 'base',
          label: 'base.js',
        },
      ],
    },
  ],
};
handleQuery(domEvent) {
  this.state.query = domEvent.detail.data.value;
}
handlePick(domEvent) {
  this.state.path = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Tree nodes. A branch is { id, label, children }. A leaf omits children.<br>`id?` string — The node id. Empty keeps value.<br>`label?` string — The words. Empty keeps value, then id.<br>`value?` string — The selection value. Empty keeps id.<br>`children?` array — The child nodes. A leaf omits them.<br>`disabled?` boolean — True blocks the node. |
| `value` | string | `''` | The picked node path. A pick writes it and emits tree-select:change. |
| `placeholder` | string | `'Select…'` | Trigger text when nothing is picked. |
| `open` | boolean | `false` | The panel is showing. The popover writes it back. |
| `disabled` | boolean | `false` | The trigger does not open. |
| `query` | string | `''` | Filter text. Typing writes it and emits tree-select:input. |
| `expandDepth` | number | `1` | How many levels start open. |
| `branchPress` | string | `'toggle'` | What a press on a branch row in the panel does. toggle opens or closes it and picks nothing. select picks a branch with a press, and the caret opens it. both opens it and picks it. Any other word is both. Enter picks the focused branch, and under a filter a press picks it.<br>Values: `'both'`, `'toggle'`, `'select'` |
| `emptyMessage` | string | `'No matches.'` | Text when the filter matches nothing. |
| `name` | string | `''` | Form name. The submitted value is the path. |
| `required` | boolean | `false` | The form rejects an empty path. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `tree-select:input` | `value: string` |
| `tree-select:change` | `value: string, item: object` |
| `tree-select:open` | `open: boolean` |
| `tree-select:close` | `open: boolean` |

## Form

Extends FormControl. The model is the path string. An empty path submits nothing. The trigger is the anchor, and a fieldset disable blocks opening.

## Notes

HideOnScroll dismisses on any ancestor scroller, including shadow-tree stage scroll.

## Surface

Never add a second surface: the panel hosts `<ui-tree>`; `ui-tree` holds `ui-tree-node` rows. state.open is the shared open flag in core/dom/openFlag.js. True shows the panel, false hides it, and the popover toggle writes it back. A disabled control forces it false. A programmatic open does not emit tree-select:open. The toggle still does. An open panel registers on the layer stack, and Escape closes that panel alone. The panel wears the shared popover motion (core/dom/popover-motion.css): it grows out of its anchor on a spring and leaves quicker on --ease-in, held in the top layer through the leave. It opens on :popover-open.

</i0-component-readme>
