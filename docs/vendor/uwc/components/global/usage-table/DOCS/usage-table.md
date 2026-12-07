# ui-usage-table

| Meta | Value |
| --- | --- |
| **Tag** | `ui-usage-table` |
| **Class** | `UIUsageTable` (sub-element `ui-usage-share` / `UIUsageShare`) |
| **Version** | 1.0.0 |
| **Category** | base > data > metrics |
| **Tags** | usage, breakdown, progress, meter, share, context, quota, storage, budget, capacity |
| **Composes** | `ui-table`, `ui-progress-bar`, `ui-meter-group` |
| **Related** | `ui-table`, `ui-progress-bar`, `ui-meter-group`, `ui-ai-usage` |
| **Files** | `index.js`, `index.css`, `share.css`, `manifest.js`, `README.md` |
| **Author** | Universal Web |
| **Date** | 2026-10-19 |

A table of how a whole is used. Each part is a row with its amount and share. The title row totals the parts against `limit`, and a meter fills to the used share. It is the UITable "title area" pattern as one tag: the caller hands over numbers, and the component derives every figure the page used to type by hand.

## Anatomy

```text
┌ Context ──────────────────────────────── [caption slot] 45.2K of 200K ┐
│ ███████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │  meter: bar | segments
├ PART ─────────────────────────────────────── TOKENS ───────── SHARE ─┤
│ ▤ System prompt                                3.1K               2% │
│ ⚒ Tool definitions                            11.8K               6% │
│ ▭ Messages                                    30.3K              15% │
│ ◌ Free space                                 154.8K              77% │  showFree
└──────────────────────────────────────────────────────────────────────┘
```

## What it derives

| Figure | Rule |
| --- | --- |
| used | The sum of every part's value. A value that is not finite, or not above zero, counts as 0. |
| whole | `limit` when it is positive, otherwise `used`. |
| amount | `formatValue(value)`, or the compact form (4.5K, 1.2M) when `formatValue` is null. |
| share | value ÷ whole, rounded to a whole percent. Above zero but under 0.5% reads `<1%`; from 99.5% to just under 100% reads `>99%`. |
| free row | `limit − used`, while `showFree` is on, the limit is positive and the parts are under it. Never a segment. |
| total | "used of limit" with a positive limit, else the used total alone. Hidden with `showTotal: false`, or when there is nothing to total. |
| bar | used ÷ limit, clamped to 0–100. Shown only for `meter: 'bar'` with a positive limit. |
| over | used > limit: the total takes the danger ink, the bar stays full and the free row leaves. |

## Options

| State key | Type | Default | Notes |
| --- | --- | --- | --- |
| `heading` | string | `''` | Title text. The meter's accessible name is "<heading> used". |
| `items` | array | `[]` | `{ id, label, value, icon?, tone? }`. |
| `limit` | number | `0` | The whole. |
| `labelHeading` | string | `'Part'` | |
| `valueHeading` | string | `'Amount'` | |
| `shareHeading` | string | `'Share'` | |
| `share` | string | `'text'` | `text`, `bar` or `none`. |
| `meter` | string | `'bar'` | `bar`, `segments` or `none`. |
| `meterSize` | string | `'sm'` | ui-progress-bar size. |
| `tone` | string | `'accent'` | Bar tone; share bar of a toneless part. |
| `ramp` | string | `''` | `heat` for the warming bar. |
| `meterAria` | object | `{}` | Forwarded to the meter's `aria`. |
| `showTotal` | boolean | `true` | |
| `showFree` | boolean | `true` | |
| `freeLabel` | string | `'Free space'` | |
| `freeIcon` | string | `'circle-dashed'` | |
| `sort` | string | `'none'` | `none`, `desc` or `asc`. |
| `density` | string | `'sm'` | ui-table density. |
| `emptyMessage` | string | `'Nothing used yet.'` | |
| `formatValue` | function or null | `null` | `(value) => string`. |

### Tones

A part's `tone` uses the ui-icon names: `info`, `accent`, `success`, `warning`, `danger`, `muted`. It colours the icon, the share bar (`share: 'bar'`) and the segment (`meter: 'segments'`). `muted` and `subtle` fill as `neutral`, the name the tone map in `util-surface.css` uses. With `meter: 'segments'`, a part with no tone takes the next tone of `TONE_CYCLE` (exported by ui-meter-group) in the table and on the track, so the rows are the meter's legend.

### Formatting

`formatValue` receives the number and returns the text for every amount and the total. A function placed directly in a template spot runs as a computed, so hand the formatter over with a method that returns it:

```js
sizeFormat() {
  return formatSize;
}
// in the template
.state.formatValue=${this.sizeFormat}
```

The formatter is called with the value alone; it must not rely on `this`.

## Slot

| Slot | Content |
| --- | --- |
| `caption` | A control or a note for the end of the title row, before the total. It keeps the title row visible when the total is off. |

## Event

| Event | `detail.data` |
| --- | --- |
| `usage-table:select` | `{ id, item, index, free }` |

- A row press sends the caller's part as `item` and its position in `items` as `index`.
- The free row sends `item: null`, `index: -1`, `free: true`.
- With `meter: 'segments'`, a segment press sends the same as its row. A second press on that segment clears it: `id: null`, `item: null`, `index: -1`.
- The inner `table:row-click` and `meter-group:select` stop at the component.

## CSS custom properties

| Property | Default | Notes |
| --- | --- | --- |
| `--usage-table-share-bar-size` | `4rem` | Largest inline size of the share bar when `share: 'bar'`. A wide table grows the bar to it from spare room; a narrow one shrinks it toward 1.5rem before a label wraps. |

ui-table's own properties (`--table-cell-pad-block`, `--table-cell-pad-inline`, `--table-glass-filter`) inherit through.

## Motion

- The bar and every share bar ease to a new value with ui-progress-bar's fill transition. Rows keep their keys across a value tick, so the share cells persist and ease too.
- The total takes the danger ink on the lead clock (`--stretch-lead`) and returns on the trail clock (`--stretch-trail`).
- A title-row part that is switched off takes a slot name ui-table does not have. It is neither painted nor counted as caption content, and it stays mounted, so the bar resumes from its last value.

## Accessibility

- The bar is a progressbar named "<heading> used" unless `meterAria.label` says otherwise.
- A share bar repeats its row's share text, so it is `aria-hidden`.
- The rows are ui-table rows; the table header names each column.

## Recipes

| Use | Settings |
| --- | --- |
| AI context window | `valueHeading: 'Tokens'`, `limit` = the model window, `ramp: 'heat'` |
| Storage | `valueHeading: 'Size'`, `formatValue` in GB, `limit` = the disk |
| Budget | `valueHeading: 'Spent'`, `formatValue` = `formatCost`, `freeLabel: 'Left'`, `freeIcon: 'piggy-bank'` |
| Parts of a sum | `limit: 0`, `meter: 'segments'`, `share: 'bar'` |
