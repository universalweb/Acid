<i0-component-readme name="segment-strip" tag="ui-segment-strip" version="1.4.0">

# segment-strip — `ui-segment-strip`

| Field | Value |
| --- | --- |
| **Tag** | `ui-segment-strip` |
| **Class** | `UISegmentStrip` |
| **Version** | 1.4.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

ui-segment-strip — a row of equal-width data cells. Each cell is a ui-segment-item from an item object: icon, label, value, description and hint. variant is panel, rule, open or tiles; rule is a ruled box, and ends open leaves its start and end open. layout is inline, split or stacked, and a selectable strip keeps the pressed cell while a pill in that cell's tone glides to it. The cells stack when the strip is narrow. A selectable strip joins a form and submits the picked item's value, or its id, and a written value matches as text.

## Installation / Usage

### Metrics

```html
  <ui-segment-strip .state.items=${this.state.items}></ui-segment-strip>
```

```js
  import { UISegmentStrip } from './index.js';
  const strip = new UISegmentStrip({
    items: [
      { id: 'tps', icon: 'activity', label: 'TPS', value: '9,410', hint: 'peak', description: '24h high watermark.' },
      { id: 'up', icon: 'shield-check', label: 'Uptime', value: '99.98%', tone: 'success', description: 'Rolling 30-day SLA.' },
    ],
  });
  document.body.append(strip);
```

## Examples

### Claim bar

```html
  <ui-segment-strip .state.variant=${'rule'} .state.items=${this.state.claims}></ui-segment-strip>
```

### Claim bar, open ends

```html
  <ui-segment-strip .state.variant=${'rule'} .state.ends=${'open'}
    .state.items=${this.state.claims}></ui-segment-strip>
```

### Interactive

```html
  <ui-segment-strip .state.interactive=${true} .state.items=${this.state.items}
    @segment-strip:select=${this.onPick}></ui-segment-strip>
```

### Open floor plan

```html
  <ui-segment-strip .state.variant=${'open'} .state.iconFrame=${'none'} .state.layout=${'split'}
    .state.items=${this.state.items}></ui-segment-strip>
```

```js
  static state = {
    items: [
      { id: 'tps', icon: 'activity', label: 'TPS', value: '9,410', hint: 'peak', description: '24h high watermark.' },
      { id: 'up', icon: 'shield-check', label: 'Uptime', value: '99.98%', tone: 'success', description: 'Rolling 30-day SLA.' },
    ],
  };
```

### Full-width description

```html
  <ui-segment-strip .state.layout=${'split'} .state.items=${this.state.items}></ui-segment-strip>
```

```js
  static state = {
    items: [
      { id: 'tps', icon: 'activity', label: 'TPS', value: '9,410', hint: 'peak', description: '24h high watermark.' },
      { id: 'up', icon: 'shield-check', label: 'Uptime', value: '99.98%', tone: 'success', description: 'Rolling 30-day SLA.' },
    ],
  };
```

### Bare icons

```html
  <ui-segment-strip .state.iconFrame=${'none'} .state.items=${this.state.items}></ui-segment-strip>
```

```js
  static state = {
    items: [
      { id: 'tps', icon: 'activity', label: 'TPS', value: '9,410', hint: 'peak', description: '24h high watermark.' },
      { id: 'up', icon: 'shield-check', label: 'Uptime', value: '99.98%', tone: 'success', description: 'Rolling 30-day SLA.' },
    ],
  };
```

### Circle icons

```html
  <ui-segment-strip .state.iconFrame=${'circle'} .state.layout=${'split'}
    .state.items=${this.state.items}></ui-segment-strip>
```

```js
  static state = {
    items: [
      { id: 'tps', icon: 'activity', label: 'TPS', value: '9,410', hint: 'peak', description: '24h high watermark.' },
      { id: 'up', icon: 'shield-check', label: 'Uptime', value: '99.98%', tone: 'success', description: 'Rolling 30-day SLA.' },
    ],
  };
```

### Stacked

```html
  <ui-segment-strip .state.layout=${'stacked'} .state.items=${this.state.stats}></ui-segment-strip>
```

```js
  static state = {
    stats: [
      { id: 'installs', icon: 'download', label: 'Installs', value: '2.4M', tone: 'accent', description: 'Across npm and the CDN.' },
      { id: 'stars', icon: 'star', label: 'Stars', value: '18.2k', tone: 'warning', description: 'On the main repository.' },
    ],
  };
```

### Centred stats

```html
  <ui-segment-strip .state.variant=${'open'} .state.layout=${'stacked'} .state.align=${'center'}
    .state.iconFrame=${'circle'} .state.size=${'lg'} .state.items=${this.state.stats}></ui-segment-strip>
```

```js
  static state = {
    stats: [
      { id: 'installs', icon: 'download', label: 'Installs', value: '2.4M', tone: 'accent', description: 'Across npm and the CDN.' },
      { id: 'stars', icon: 'star', label: 'Stars', value: '18.2k', tone: 'warning', description: 'On the main repository.' },
    ],
  };
```

### Tiles

```html
  <ui-segment-strip .state.variant=${'tiles'} .state.layout=${'stacked'}
    .state.items=${this.state.stats}></ui-segment-strip>
```

```js
  // Tiles are the only frame, so place the strip on the page or in an open section, never inside a panel.
  static state = {
    stats: [
      { id: 'installs', icon: 'download', label: 'Installs', value: '2.4M', tone: 'accent', description: 'Across npm and the CDN.' },
      { id: 'stars', icon: 'star', label: 'Stars', value: '18.2k', tone: 'warning', description: 'On the main repository.' },
    ],
  };
```

### Selectable

```html
  <ui-segment-strip .state.selectable=${true} .state.selectedId=${this.state.picked}
    .state.layout=${'stacked'} .state.iconFrame=${'none'} .state.items=${this.state.kpis}
    @segment-strip:select=${this.onPick}></ui-segment-strip>
```

```js
  // segment-strip:select detail.data carries id, value and label.
  static state = {
    picked: 'orders',
    kpis: [
      { id: 'orders', icon: 'shopping-bag', label: 'Orders', value: '1,284', tone: 'accent', description: 'Paid and shipped.' },
      { id: 'refunds', icon: 'undo-2', label: 'Refunds', value: '23', tone: 'warning', description: 'Asked for this month.' },
    ],
  };
  onPick(domEvent) {
    this.state.picked = domEvent.detail.data.id;
  }
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | object[] | `[]` | One object per cell: id, label, value, description, hint, icon, tone and href. An item with muted true is left out.<br>`id` string — The cell id. A pick matches it.<br>`label` string — The cell name.<br>`value?` string — A figure in the cell. Empty draws none.<br>`description?` string — A line under the name.<br>`hint?` string — A short note, such as a peak.<br>`icon?` string — The glyph. Empty draws none.<br>`tone?` string — The cell tone. Empty keeps accent.<br>`href?` string — A link. Empty is a button when the cell is interactive.<br>`muted?` boolean — True leaves the cell out. |
| `variant` | string | `'panel'` | panel is the rounded, filled shell. rule drops the panel for a ruled box: one square hairline round the cells. open drops the fill, the border and the shell padding, and the dividers stay. tiles drops the shell: each cell is its own tile, with a gap and no dividers. Empty and any other word are the panel.<br>Values: `'panel'`, `'rule'`, `'open'`, `'tiles'` |
| `ends` | string | `'closed'` | rule only. closed rules the start and the end too, so the claim bar is a box. open leaves the start and the end open: only the rules above and below show. Empty and any other word are closed.<br>Values: `'closed'`, `'open'` |
| `layout` | string | `'inline'` | inline keeps the words beside the icon. split puts the icon, the label and the value on one row and the description across the whole cell under them. stacked puts the icon above the words. Any other word is drawn as inline.<br>Values: `'inline'`, `'split'`, `'stacked'` |
| `iconFrame` | string | `'tile'` | tile is the matte tile. circle is round, with no rim. none is the glyph alone, at 0.6 of the tile, and the words sit at 0.6 of the usual gap. Any other word is drawn as the tile.<br>Values: `'tile'`, `'circle'`, `'none'` |
| `align` | string | `'start'` | start or center. center centres a stacked cell. Every other layout, and any other word, stays at the start.<br>Values: `'start'`, `'center'` |
| `selectable` | boolean | `false` | A press keeps that cell picked and writes its id to selectedId. The cells are toggles with aria-pressed. A pill in the picked item's tone glides on the stretch clocks. The strip joins a form only while this is set. |
| `selectedId` | string | `''` | The picked item's id while selectable is set. Empty picks nothing, and the pill stays hidden.<br>Values: `''`, `'orders'`, `'returns'`, `'live'` |
| `size` | string | `'md'` | sm, md or lg. Sets the cell padding, the icon tile and the type. Empty and any other word are drawn at md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `equal` | boolean | `true` | Cells share the width evenly. false sizes each cell to its content. |
| `dividers` | boolean | `true` | The hairline between cells. false removes it and keeps the shell. |
| `interactive` | boolean | `false` | Makes every cell a button with the hover wash. A cell with an href is a link either way. |
| `name` | string | `''` | Form name. A named selectable strip submits the picked item's value, or its id, and nothing while nothing is picked or the strip is not selectable. |
| `required` | boolean | `false` | The form rejects a selectable strip with nothing picked. |
| `disabled` | boolean | `false` | Blocks the control. A disabled fieldset does the same through formDisabled. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `segment-strip:select` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--segment-divider` | `color-mix(in oklab, var(--text-muted) 22%, transparent)` | The colour of the hairline between cells. |
| `--segment-divider-inset` | `var(--space-3)` | How far a divider stops short of the shell. The rule variant sets 0. |
| `--segment-padding` | `var(--space-6) var(--space-5)` | The padding of each cell. size sets it. |
| `--segment-label-color` | `var(--text-main)` | The colour of the label. The rule variant sets the accent. |

## Cells

Each item becomes a ui-segment-item. The icon sits in a matte tile in the item tone, the label is uppercase, the value is tabular mono in the tone, and the hint sits across from the label. A cell with no value is a label over its description. muted is the caller's keep-test: a muted item is filtered out, and the item object is never written to.

## Variants

panel is the default: a rounded panel with a border, and dividers that stop short of its edges. rule is a claim bar: no fill and no radius, one hairline round the cells (above, below, at the start and at the end), dividers at full height inside it, and the label in the accent. ends open leaves the start and the end open, so only the rules above and below show. A hover wash in the rule variant fills its cell square. open has no fill, no border and no shell padding, and the dividers stay, so the strip can stand on the page or inside a panel. tiles has no shell: each cell is its own tile, with a gap and no dividers. The tiles are the only frame, so a tiles strip stands on the page or in an open section, never inside a panel.

## Layout and icon

layout inline keeps the icon beside the label and the value, and the description sits under the label and value, beside the icon. The icon spans both rows. split puts the icon, the label and the value on one row and the description across the whole cell under them. stacked puts the icon above the words. align center centres a stacked cell and leaves every other layout at the start. iconFrame tile is the matte tile in the item tone. circle is that tile round, with no rim. none is the glyph alone, at 0.6 of the tile and in the tone, and the words move in to a gap of 0.6 of the usual gap. The strip writes layout, iconFrame, align, selectable and selected onto each row.

## Selection

selectable keeps the pressed cell picked and writes its id to selectedId. An empty selectedId picks nothing. Each cell is a toggle with aria-pressed, and the strip paints interactive on those rows through row state. A pill in the picked item's tone glides to the next pick on the stretch clocks; the tone is the item's tone, or accent when the item names none. On tiles the pick is a ring over the tiles, because a tile's own fill would hide a pill under it. No pick hides the pill. segment-strip:select still carries { id, value, label }. A strip that is not selectable emits it without writing selectedId.

## Narrow and interactive

At 36rem of its own width or less the strip stacks, and each divider turns into a rule under its cell. A stacked cell is as wide as the strip, so a value longer than that is cut at the cell's edge the same way it is in a row. In the rule variant those rules run edge to edge. segment-strip:select carries { id, value, label } when an interactive cell is pressed, by pointer or by Enter and Space. The strip paints interactive on its rows through row state, so two strips can share one items array.

## Related

- `ui-segment-item`
- `ui-metric`
- `ui-meta-list`

</i0-component-readme>
