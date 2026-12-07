---
name: ui-usage-table
description: Use ui-usage-table when a page shows how a whole is used — an AI context window, a disk, a quota, a budget — as parts with their amounts and shares, a "used of limit" total and a meter. Hand it items and a limit; it derives every figure. TRIGGER on "context usage", "token breakdown", "storage used", "quota", "budget spent", "usage table", "progress table", "parts of a whole". SKIP for a bare meter with no rows (ui-progress-bar, ui-ai-usage), a free-form data grid (ui-table), or a chart of the same numbers (ui-bar-chart, ui-pie-chart).
---

# ui-usage-table

`ui-usage-table` is a shortcut over `ui-table` and `ui-progress-bar` (or `ui-meter-group`). The caller gives the parts and the whole. The component prints each amount and share, adds a free row for what the whole leaves over, writes "45.2K of 200K" in the title row and fills the meter. A live count rewrites `items` and nothing else.

## Minimal use

```html
<ui-usage-table
  .state.heading=${'Context'}
  .state.limit=${200000}
  .state.valueHeading=${'Tokens'}
  .state.items=${this.state.parts}></ui-usage-table>
```

```js
static state = {
  parts: [
    { id: 'system', label: 'System prompt', icon: 'scroll-text', tone: 'info', value: 3100 },
    { id: 'tools', label: 'Tool definitions', icon: 'wrench', tone: 'accent', value: 11800 },
    { id: 'messages', label: 'Messages', icon: 'messages-square', tone: 'success', value: 30300 },
  ],
};
```

## Options

| State key | Default | What it does |
| --- | --- | --- |
| `heading` | `''` | Title at the start of the title row. Also names the meter: "<heading> used". |
| `items` | `[]` | Parts: `{ id, label, value, icon?, tone? }`. `value` is a number; a value that is not finite or not above zero counts as 0. |
| `limit` | `0` | The whole. Positive: "used of limit", the bar, the free row. 0: shares of the sum, the used total alone, no bar. |
| `labelHeading` | `'Part'` | Label column header. |
| `valueHeading` | `'Amount'` | Amount column header (Tokens, Size, Spent). |
| `shareHeading` | `'Share'` | Share column header. |
| `share` | `'text'` | `text` · `bar` (hairline bar in the part's tone, then the text) · `none` (no column). |
| `meter` | `'bar'` | `bar` (one ui-progress-bar, needs a positive limit) · `segments` (one ui-meter-group segment per part, free share = empty track) · `none`. |
| `meterSize` | `'sm'` | Bar size: xs, sm, md, lg. |
| `tone` | `'accent'` | Bar tone, and the share bar of a part with no tone. |
| `ramp` | `''` | `heat` warms the bar as it fills (red from 90%). |
| `meterAria` | `{}` | Meter screen-reader attributes; an empty label reads "<heading> used". |
| `showTotal` | `true` | The title-row total. Danger ink once the parts pass limit. |
| `showFree` | `true` | The free row while the parts are under a positive limit. |
| `freeLabel` | `'Free space'` | Free row label (Left, Available). |
| `freeIcon` | `'circle-dashed'` | Free row icon, muted. Empty paints none. |
| `sort` | `'none'` | `desc` / `asc` by value. The free row stays last. |
| `density` | `'sm'` | ui-table cell padding: sm, md, lg. |
| `emptyMessage` | `'Nothing used yet.'` | Shown with no rows. |
| `formatValue` | `null` | `(value) => string` for every amount and the total. null prints 4.5K. |

## Rules that matter

- **Tones** take the ui-icon names: info, accent, success, warning, danger, muted. muted fills as neutral.
- **Segments colour toneless parts** from `TONE_CYCLE` (exported by ui-meter-group), in the table and on the track alike, so the table is the legend.
- **Share text never lies at the edges**: a part above zero reads `<1%`, one short of the whole reads `>99%`.
- **Pass a formatter through a computed.** A function in a template spot runs, so hand it over with a method that returns it, `.state.formatValue=${this.sizeFormat}` where `sizeFormat() { return formatSize; }`, or an inline `${() => { return formatSize; }}`. It is called with the value alone.
- **Caption slot**: content slotted as `slot="caption"` sits at the end of the title row, before the total, and keeps the title row visible with the total off.

## Event

`usage-table:select` — `detail.data` is `{ id, item, index, free }`:
- a row press sends your part (`item`) and its index in `items`;
- the free row sends `item: null`, `index: -1`, `free: true`;
- with `meter: 'segments'` a segment press sends the same; a second press on that segment clears it (`index: -1`, `item: null`, `free: false`).

The inner `table:row-click` and `meter-group:select` stop at the component.

## Recipes

- **AI context window**: `valueHeading: 'Tokens'`, `limit` = the model window, `ramp: 'heat'`, parts = system prompt, tools, memory, messages.
- **Storage**: `valueHeading: 'Size'`, `formatValue` in GB, `limit` = disk size.
- **Budget**: `valueHeading: 'Spent'`, `formatValue` = a currency formatter (`formatCost` in `core/format/number.js`), `freeLabel: 'Left'`.
- **Composition (no whole)**: `limit: 0`, `meter: 'segments'`, `share: 'bar'`.

## Related

ui-table · ui-progress-bar · ui-meter-group · ui-ai-usage
