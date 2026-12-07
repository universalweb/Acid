<i0-component-readme name="legend" tag="ui-legend" version="2.0.4">

# legend — `ui-legend`

| Field | Value |
| --- | --- |
| **Tag** | `ui-legend` |
| **Class** | `UILegend` |
| **Version** | 2.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Legend: colour keys for a chart, horizontal or vertical. Interactive, it is a toolbar of chips that select series: the first press picks one series and steps the rest back, further presses add or remove series, and a Clear button after the chips empties the selection. An actions slot takes more buttons. An item marker of line draws a stroke for line series.

## Installation / Usage

### Basic

```html
<ui-legend .state.items=${this.state.series}></ui-legend>
```

```js
static state = {
  series: [
    {
      id: 'in',
      label: 'In',
      color: 'var(--teal)',
    },
    {
      id: 'out',
      label: 'Out',
      color: 'var(--cyan)',
    },
  ],
};
```

## Examples

### Select series

```html
<ui-legend
  .state.items=${this.state.series}
  .state.interactive=${true}
  .state.selected=${this.state.picked}
  @legend:change=${this.handleSeries}></ui-legend>
```

```js
// legend:change detail.data is id, label, active, selected, muted.
// selected is the ids now picked, muted the labels that step back.
static state = {
  series: [
    {
      id: 'in',
      label: 'In',
      color: 'var(--teal)',
    },
    {
      id: 'out',
      label: 'Out',
      color: 'var(--cyan)',
    },
    {
      id: 'dropped',
      label: 'Dropped',
      color: 'var(--color-danger)',
    },
  ],
  picked: [],
};
handleSeries(domEvent) {
  this.state.picked = domEvent.detail.data.selected;
}
```

### Toolbar actions

```html
<ui-legend .state.items=${this.state.series} .state.interactive=${true}>
  <ui-button slot="actions" .state.text=${'Export'} .state.variant=${'ghost'} .state.size=${'xs'}></ui-button>
</ui-legend>
```

```js
static state = {
  series: [
    {
      id: 'in',
      label: 'In',
      color: 'var(--teal)',
    },
    {
      id: 'out',
      label: 'Out',
      color: 'var(--cyan)',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Series: { id, label, color, tip?, detail?, marker? }. marker is swatch or line. An item without an id is keyed by its label. The legend copies each item into rows and writes interactive, selected and muted there.<br>`id?` string — The series. Empty uses the label.<br>`label` string — The row words. Also the hover text when tip is empty.<br>`color?` string — The swatch colour. Empty is currentColor.<br>`tip?` string — The hover text. Empty uses the label.<br>`detail?` string — A second line.<br>`marker?` string — swatch or line. Empty, and any other word, draws the swatch. |
| `interactive` | boolean | `false` | Rows are chips that select series, the bar is a toolbar, and a Clear button follows the chips. |
| `selected` | string[] | `[]` | The selected item ids. [] = none, and every row reads normally. A press writes it, so it is both the seed and the live value. A static legend still mutes the rows it leaves out. |
| `orientation` | string | `'horizontal'` | horizontal or vertical. Vertical stacks the chips and puts the actions under them. Any other word is horizontal.<br>Values: `'horizontal'`, `'vertical'` |
| `align` | string | `'start'` | start, center, or end, for the chips. The actions sit at the end of the bar. Any other word is start.<br>Values: `'start'`, `'center'`, `'end'` |
| `clearLabel` | string | `'Clear'` | The Clear button's words. |
| `label` | string | `'Legend'` | The toolbar's accessible name while interactive. |

## Slots

| Name | Description |
| --- | --- |
| `actions` | More controls for the legend toolbar, after the Clear button. A static legend shows them too. |

## Events

| Name | Data |
| --- | --- |
| `legend:change` | `id: string ('' for Clear), label: string, active: boolean (the press selected the row), selected: string[], muted: string[] (labels)` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--legend-muted-opacity` | `0.42` | Opacity of a row outside the selection. |

## Rows

No `ui-legend-item` child component. Rows are `this.partial` light nodes: a `<button aria-pressed>` chip while interactive, else a `<span role="listitem">`. The row colour rides `--legend-color`, which the swatch and the selected pill read.

## Selection

`selected` is the source of truth. Whenever `items`, `interactive` or `selected` change, the legend stamps `selected` and `muted` onto each item, so items rebuilt on every repaint (a chart's legend items) keep their look. A press adds the row's id or takes it out; Clear empties the set. Every change emits `legend:change`. Inside a chart the chart keeps the ids in `legendSelection` and steps back the marks of every other series.

## Motion

A selected chip's pill stretches out of its swatch on the stretch clock of the toggle-group pill: the end edge leads, the start edge trails and settles a touch past. A row leaving the selection fades on the trailing clock. Clear keeps its room while nothing is selected, so nothing shifts when it springs in. Every clock is a duration token, so reduced motion lands at once.

## Related

- `ui-line-chart`
- `ui-bar-chart`
- `ui-combo-chart`
- `ui-pie-chart`
- `ui-scatter-chart`
- `ui-toggle-group`

</i0-component-readme>
