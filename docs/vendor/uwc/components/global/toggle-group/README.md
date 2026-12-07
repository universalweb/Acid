<i0-component-readme name="toggle-group" tag="ui-toggle-group" version="2.0.8">

# toggle-group — `ui-toggle-group`

| Field | Value |
| --- | --- |
| **Tag** | `ui-toggle-group` |
| **Class** | `UIToggleGroup` |
| **Version** | 2.0.8 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-toggle-group — a segmented single/multi selector (1H · 24H · 7D …). Binds `items` straight off state via `list()` — items pass through as-is; each <ui-toggle-option> owns its render from its own fields + defaults. The select-all rail is named selectAllText (default All) and the clear rail clearText (default Clear).

## Installation / Usage

### Basic

```html
<ui-toggle-group
  .state.value=${this.state.mode}
  .state.items=${this.state.modes}
  @toggle-group:change=${this.handleMode}></ui-toggle-group>
```

```js
// toggle-group:change detail.data is value, values, source.
// Each item is one ui-toggle-option. The group draws the rows.
static state = {
  mode: 'on',
  modes: [
    {
      value: 'off',
      label: 'Off',
    },
    {
      value: 'on',
      label: 'On',
    },
  ],
};
handleMode(domEvent) {
  this.state.mode = domEvent.detail.data.value;
}
```

## Examples

### Several

```html
<ui-toggle-group
  .state.multiple=${true}
  .state.values=${this.state.picked}
  .state.items=${this.state.modes}
  @toggle-group:change=${this.handleModes}></ui-toggle-group>
```

```js
// toggle-group:change detail.data is value, values, source.
static state = {
  picked: [
    'on',
  ],
  modes: [
    {
      value: 'off',
      label: 'Off',
    },
    {
      value: 'on',
      label: 'On',
    },
  ],
};
handleModes(domEvent) {
  this.state.picked = domEvent.detail.data.values;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Choices: { value, label?, disabled? }. The group draws one ui-toggle-option per item and stamps active.<br>`value` string — The choice identity. The group keys the option by it.<br>`label?` string — The words on the option.<br>`disabled?` boolean — True blocks this choice, even when the group is enabled. |
| `value` | string | `''` | The picked choice when multiple is off. |
| `values` | Array<string> | `[]` | The picked choices when multiple is on. |
| `multiple` | boolean | `false` | Off is one choice. On toggles each choice. |
| `size` | string | `'md'` | sm, md or lg. Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `selectAll` | boolean | `false` | A leading control that picks every choice. Multiple only. |
| `selectAllIcon` | object | `{ name: 'list-checks', size: 'sm' }` | Glyph on the select-all control.<br>`name` string — The ui-icon name. Empty keeps list-checks.<br>`size?` string — The icon size. Empty keeps sm.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `selectAllText` | string | `'All'` | Accessible name of the select-all rail. The button shows an icon. |
| `clearText` | string | `'Clear'` | Accessible name of the clear rail. The button shows an icon. |
| `clearable` | boolean | `false` | A trailing control that clears the set. Multiple only. |
| `clearIcon` | object | `{ name: 'filter-x', size: 'sm' }` | Glyph on the clear control.<br>`name` string — The ui-icon name. Empty keeps filter-x.<br>`size?` string — The icon size. Empty keeps sm.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `overflow` | string | `'auto'` | auto or scroll keeps the choices on one scrolling row. wrap lets them wrap. Any other word is auto.<br>Values: `'auto'`, `'scroll'`, `'wrap'` |
| `indicatorMotion` | string | `'stretch'` | How the single-choice pill moves between options. stretch moves its two edges apart: the edge it travels toward leads, the other catches up and settles, the way the pinch switch's thumb moves. slide moves it as one box. Any other word is stretch.<br>Values: `'stretch'`, `'slide'` |
| `surface` | string | `'glass'` | The rail's fill. glass lets the page show through, blurred. solid is the panel colour all the way, so the words read over a picture or a tinted page. Any other word is glass.<br>Values: `'glass'`, `'solid'` |
| `name` | string | `''` | Form name. One choice publishes value. Several publish one entry per picked value. |
| `required` | boolean | `false` | The form rejects an empty choice. |
| `disabled` | boolean | `false` | Disables every option and both rails, and dims the pill. An item's own disabled still applies while the group is enabled. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |
| `aria` | object | `{}` | Screen-reader attributes written onto the role=group element. aria.label names the group.<br>`label?` string — The group name. It writes aria-label on the group. |

## Events

| Name | Data |
| --- | --- |
| `toggle-group:change` | `value: string|null, values: array, source: string` |

## Form

Extends FormControl. Single publishes value. Multiple publishes one FormData entry per values entry under the name. Nothing selected submits nothing, and required then sets valueMissing. disabled, or a disabled fieldset, disables every option and both rails and dims the pill. An item's own disabled still applies while the group is enabled.

## Indicator motion

A single group's pill follows the selected option through MovingIndicator. stretch, the default, places it by both edges, each on a stretch token clock: the edge it travels toward leads, the other starts late, catches up and lands a touch past its mark. slide moves the pill as one box. A multiple group has no pill. Every move time is a duration token, so under reduced motion the pill lands at once.

## A shaped strip

The strip has no pinch or round shape. A shaped strip, if one is added, grows each lobe past its option by the ring and leaves a real neck between options, a gap, never a dent at a shared edge. It keeps every lobe on its option's centre and sizes its masked layer from the strip's padding box, never its scroll size, which counts the layer itself. It draws the thumb as a crisp fill with no blur of its own, and offers round only to icon options. The waist stays thin, about a quarter of the lobe. The thumb sits inside its lobe, with a ring of track round it.

## Notes

The parent owns selection only: it stamps `item.active` at EVENT/observe time (never a per-render loop) and the deep flag write flows to the child through the list binding. Sizing is group config → CSS custom properties on the container (no per-item copies). Single mode tracks `value`; multi mode tracks `values[]`. Multi-only rails (plain <button>, never list rows / never options): selectAll — pinned leading toggle. First click writes every option value into values[]; second click (already all-selected) writes []. clearable — pinned trailing control. Always writes []. overflow is a CSS mode written once to data-overflow: auto | scroll | wrap. auto/scroll — middle strip is the only scroller (rails stay pinned). wrap — options wrap; no inline scroll. Emits toggle-group:change { value, values, source }. source is 'option' | 'select-all' | 'clear'. Rails send value: null (never '').

</i0-component-readme>
