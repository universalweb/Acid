<i0-component-readme name="comparison-table" tag="ui-comparison-table" version="1.1.6">

# comparison-table — `ui-comparison-table`

| Field | Value |
| --- | --- |
| **Tag** | `ui-comparison-table` |
| **Class** | `UIComparisonTable` |
| **Version** | 1.1.6 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-comparison-table — A table that compares options side by side, one column per option and one row per feature, with the best value in each row marked. A row may also hold a measure, rows group under headings, and one column can be featured.

## Installation / Usage

### Plans side by side

```html
<ui-comparison-table .state.columns=${this.state.plans} .state.rows=${this.state.features}
  .state.labelHeading=${'Plan'} .state.featured=${'team'}></ui-comparison-table>
```

```js
static state = {
  plans: [
    { id: 'starter', label: 'Starter', caption: '$0 a month' },
    { id: 'team', label: 'Team', caption: '$12 a seat' },
    { id: 'business', label: 'Business', caption: '$24 a seat' },
  ],
  features: [
    { id: 'seats', group: 'Usage', label: 'Seats', better: 'higher', values: { starter: 3, team: 50, business: 500 } },
    { id: 'storage', group: 'Usage', label: 'Storage', caption: 'Per seat', format: 'compact', better: 'higher',
      values: { starter: { value: 5, text: '5 GB' }, team: { value: 100, text: '100 GB' }, business: { value: 1000, text: '1 TB' } } },
    { id: 'sso', group: 'Security', label: 'Single sign-on', values: { starter: false, team: false, business: true } },
    { id: 'audit', group: 'Security', label: 'Audit log', values: { starter: false, team: true, business: { value: true, text: '1 year' } } },
    { id: 'support', group: 'Security', label: 'Support', values: { team: 'Email', business: 'Phone' } },
  ],
};
```

## Examples

### Models on benchmarks

```html
<ui-comparison-table .state.heading=${'How the models compare'} .state.caption=${'Scores at each model’s default effort.'}
  .state.columns=${this.state.models} .state.rows=${this.state.benchmarks} .state.labelHeading=${'Benchmark'}
  .state.featured=${'nova'} .state.tone=${'warning'} .state.footnote=${'Cost is the average per task.'}></ui-comparison-table>
```

```js
static state = {
  models: [
    { id: 'nova', label: 'Nova 3', caption: 'High effort' },
    { id: 'atlas', label: 'Atlas 5', caption: 'Medium effort' },
    { id: 'swift', label: 'Swift 2', caption: 'Low effort' },
  ],
  benchmarks: [
    { id: 'gpqa', group: 'Reasoning', label: 'GPQA Diamond', caption: 'Graduate-level science', format: 'percent', better: 'higher',
      values: { nova: 88.4, atlas: 84.1, swift: 71 } },
    { id: 'code', group: 'Coding', label: 'CodeBench', format: 'percent', better: 'higher', values: { nova: 74.9, atlas: 74.9, swift: 52.3 } },
    { id: 'cost', group: 'Cost', label: 'Cost per task', format: 'cost', better: 'lower', values: { nova: 3.1, atlas: 1.8, swift: 0.4 } },
  ],
};
```

### Picking a column

```html
<ui-comparison-table .state.columns=${this.state.plans} .state.rows=${this.state.features}
  .state.featured=${this.state.picked} .state.selectable=${true}
  @comparison-table:select=${this.handleSelect}></ui-comparison-table>
```

```js
// comparison-table:select detail.data is id, column (the column as given) and selected.
static state = {
  plans: [
    { id: 'monthly', label: 'Monthly', caption: '$10 a month' },
    { id: 'yearly', label: 'Yearly', caption: '$96 a year' },
  ],
  features: [
    { id: 'price', label: 'Price a month', format: 'cost', better: 'lower', values: { monthly: 10, yearly: 8 } },
    { id: 'cancel', label: 'Cancel any time', values: { monthly: true, yearly: false } },
  ],
  picked: 'yearly',
};
handleSelect(domEvent) {
  const data = domEvent.detail.data;
  this.state.picked = data.selected ? data.id : '';
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` | Array<object> | `[]` | [{ id, label, caption? }]: the options compared, a column each, in order. caption is a line under the label, such as a price or an effort. A row's values are keyed by these ids.<br>`id` string — The column. A row values object uses this as its key.<br>`label` string — The head words. Empty uses the id.<br>`caption?` string — A line under the label, such as a price. |
| `rows` | Array<object> | `[]` | [{ id, label, caption?, group?, values, better?, format?, currency? }]. values is { columnId: value }. A value is true or false (a check or a cross), a number (printed through formatMeasure in the row's format and currency), a string, or { value, text } when its words differ from its value: a measure that reads 1 TB, a check that reads 1 year. A column the row does not name shows a dash. better, higher or lower, marks the row's best measure: semibold on a quiet pill of the tone. Only numbers count; a tie marks each, and a row whose measures are all the same marks none. Rows in a run that share a group sit under one heading.<br>`id?` string — The row. Empty uses its place.<br>`label` string — The row name. Empty uses the id.<br>`caption?` string — A line under the label.<br>`group?` string — Rows that share it sit under one heading.<br>`values` object — One value per column id. A value is true or false, a number, a string, or an object with value and text when the words differ.<br>`better?` string — Which number is best. The mark shows only when at least two differ. Empty and any other word mark none.<br>`format?` string — How a number in this row is printed. Empty and any other word are number. cost reads currency, and an empty currency is USD.<br>`currency?` string — The ISO code cost uses. Empty is USD. Any other code works. |
| `featured` | string | `''` | The id of the column to feature. It takes a quiet tint of the tone from its head to its last row, a deeper fill and a cap of the tone on its head, the tone's ink in its head's name, and a deeper pill under its best values. |
| `selectable` | boolean | `false` | Each column's head is a button. A press features that column, a second press clears it, and comparison-table:select fires. |
| `tone` | string | `'accent'` | The featured column's tint, the best values' tint and the check's ink. Empty and any other word use the accent fill.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `heading` | string | `''` | A title over the table, and the table's accessible name. |
| `caption` | string | `''` | A line under the heading. |
| `labelHeading` | string | `''` | The head of the label column, such as Plan or Benchmark. It names the table when there is no heading. |
| `footnote` | string | `''` | A line under the table: a source, a date, what a mark means. |
| `yesLabel` | string | `'Yes'` | The word a check is read as. |
| `noLabel` | string | `'No'` | The word a cross is read as. |
| `noneLabel` | string | `'No value'` | The word a dash is read as. |
| `bestLabel` | string | `'Best'` | Read after a row's best value. |
| `headCells` | Array<object> | `[]` | The head's cells. The table rebuilds them from the columns. A page does not bind them.<br>`id` string — The column id. The table writes it.<br>`label` string — The head words.<br>`caption?` string — The line under the label.<br>`head` boolean — True. This cell is a column head.<br>`pick` boolean — True when the table is selectable, and the head is a button.<br>`featured` boolean — True on the featured column. |

## Events

| Name | Data |
| --- | --- |
| `comparison-table:select` | `id: string (the column's id), column: object (the column as given), selected: boolean (true when the press featured it, false when it cleared it)` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--comparison-label-min` | `min(10rem, 40cqi)` | The label column at its narrowest. |
| `--comparison-label-max` | `16rem` | The label column at its widest. The options share the rest of the width. |
| `--comparison-column-min` | `7rem` | An option's column at its narrowest. When the columns at their narrowest do not fit, the table scrolls sideways. |
| `--comparison-cell-padding-block` | `var(--surface-padding-block)` | Room above and below a cell's words. |
| `--comparison-cell-padding-inline` | `var(--surface-padding-inline)` | Room either side of a cell's words. The heading, the caption and the footnote take it too, so they start where the labels do. |
| `--comparison-rule` | `color-mix(in oklab, var(--text-main) 8%, transparent)` | The hairline between rows. |
| `--comparison-column-rule` | `color-mix(in oklab, var(--text-main) 6%, transparent)` | The hairline between two options, from the first row to the last. |
| `--comparison-rule-strong` | `color-mix(in oklab, var(--text-main) 18%, transparent)` | The rule under the head. |

## Hover

One glide pill marks the value row under the pointer and fills the row band end to end, as ui-table's does (HoverPill, core/table/row-pill.css). The head and a group's heading take no pill, and the pill leaves while the pointer is on one.

## Reading it

A column for each option and a row for each feature or measure, the labels down the first column. Hairlines part the options under the head; the label column has no frame. A row that says which way is better marks its best value on a quiet pill, so the eye finds the winner of each row without reading every number. The featured column is the one the page recommends, or the one the reader picked: a quiet fill down the column, and a head that reads as chosen, with a deeper fill, a cap of the tone and its name in the tone's ink.

## Values

true and false are a check in the tone's ink and a muted cross, a number prints through formatMeasure (number, compact, cost or percent, with the row's currency), and a string shows as it is. { value, text } shows its own words: a measure keeps its value for the best, and a check keeps its mark beside the words. A column a row leaves out is a muted dash.

## Groups

Rows that share a group in a run sit under one heading. The heading is a quiet overline in the muted ink that spans the row, with room above so it hangs off the rows it names, and the featured column's tint runs on under it.

## Picking a column

selectable makes each column's head a button, pressed while its column is featured, that gathers a little under the press. The column a press features takes its tint on the leading clock of the stretch motion while its cap grows out from the head's centre, and the column it leaves lets go on the trailing one, so the new one lights before the old one fades. The tint moves by opacity and the cap by scale, so both run on the compositor. Reduced motion lands at once.

## Narrow widths

The label column takes up to --comparison-label-max and the options share the rest. Where the columns at their narrowest do not fit, the table scrolls sideways in a ui-scroll-area whose edges fade while there is more to see. The label column scrolls with the rest; it is not pinned.

## The rows

Every row, the head included, is a ui-comparison-row from the same module, a subgrid of the table's grid, so each label and value keeps its column's track. The table writes the rows; a page uses ui-comparison-table.

## Accessibility

The grid is a table named by heading or labelHeading. The head's cells are column headers, each row's label is its row header, and a group's heading is a row header spanning the row. A check, a cross and a dash are read as yesLabel, noLabel and noneLabel, and a best value is followed by bestLabel. A selectable head is a toggle button.

## Related

- `ui-table`
- `ui-tree-table`
- `ui-ai-benchmark-chart`
- `ui-scroll-area`

</i0-component-readme>
