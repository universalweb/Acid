<i0-component-readme name="treemap" tag="ui-treemap" version="1.4.2">

# treemap — `ui-treemap`

| Field | Value |
| --- | --- |
| **Tag** | `ui-treemap` |
| **Class** | `UITreemap` |
| **Version** | 1.4.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A treemap: nested items sized by value, grouped under headers and coloured by category or by change. It is squarified, the headers are strips, and a signed change colours on a diverging scale, as in a market-overview map. A tile's name and its second line show only at 11px or more. Live updates tween every tile to its new place. A header selects its whole group. With detailOnSelect, that group docks at the top left and the rest of the map is its summary. showExpand adds an expand button that fills the map with that group.

## Installation / Usage

### Basic

```html
  <ui-treemap .state.items=${[
    { label: 'Technology', children: [
      { id: 'MSFT', label: 'MSFT', value: 3930, delta: 1.9 },
      { id: 'AAPL', label: 'AAPL', value: 3420, delta: -0.4 },
    ] },
    { id: 'XOM', label: 'XOM', value: 480, delta: 2.1 },
  ]} .state.colorMode=${'diverging'} .state.deltaRange=${3}></ui-treemap>
```

```js
  import { UITreemap } from './index.js';
  const host = new UITreemap({ items, colorMode: 'diverging', deltaRange: 3 });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | [{ id?, label, value?, delta?, color?, children? }] — a parent sums its children; its delta is their value-weighted mean. |
| `colorMode` | string | `'category'` | category colours each top-level group from the palette. diverging paints a signed delta from fall to rise. sequential paints delta from low to high. Any other word is category.<br>Values: `'category'`, `'diverging'`, `'sequential'` |
| `deltaRange` | number | `3` | The \|delta\| that saturates a diverging fill. |
| `deltaSuffix` | string | `'%'` | Unit printed after a delta. |
| `showValues` | boolean | `true` | Second line under each tile name: the signed delta, or the value in category mode. |
| `showScale` | boolean | `true` | Nine-step colour scale under a diverging or sequential map. |
| `aspectRatio` | number | `16 / 9` | Width over height of the map. |
| `detailOnSelect` | boolean | `false` | A selected group docks at the top left. The rest of the map opens a summary of that group, and the detail slot adds to it. |
| `showExpand` | boolean | `false` | An expand button on each group. The button fills the map with that group. A second press restores the overview. |
| `selectedId` | string | `''` | The selected tile or section, '' when none. A click toggles it.<br>Values: `''`, `'reads'`, `'seq'`, `'rand'`, `'writes'`, `'waits'` |
| `legendSelect` | boolean | `true` | Legend chips select series: a press keeps that series lit and steps the others back, more presses add or take out series, and Clear empties the selection. false leaves a plain colour key. |
| `legendSelection` | array | `[]` | The legend's selected ids, [] for none. A press writes it, legend:change bubbles out of the chart, and setting it highlights series from outside. |
| `expandedId` | string | `''` | The group that fills the map. Empty is the overview. The expand button writes it, and a parent may set it. |
| `showTip` | boolean | `true` | A tooltip on the tile under the pointer. |
| `showLegend` | boolean | `true` | The colour key. It stays hidden until there are two legend rows, and a diverging or sequential map draws a scale instead. |
| `legendPosition` | string | `'bottom'` | A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `legendOrientation` | string | `'auto'` | auto is vertical beside the plot and horizontal above or below it. Any other word is auto.<br>Values: `'auto'`, `'horizontal'`, `'vertical'` |
| `layout` | string | `'auto'` | auto folds a left or right legend under the plot on a narrow viewport. fixed keeps legendPosition. Any other word is auto.<br>Values: `'auto'`, `'fixed'` |
| `animate` | boolean | `true` | Tweens a data change. false paints the next frame at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `label` | string | `''` | Heading. Empty hides it. |
| `emptyLabel` | string | `'No data'` | Shown when there is nothing to plot. |
| `keyboard` | boolean | `true` | false leaves the plot an image (role img) with no Tab stop. |

## Slots

| Name | Description |
| --- | --- |
| `legend-actions` | Controls for the legend toolbar, after its Clear button. |
| `detail` | Extra content in the summary that opens beside a docked group. |

## Events

| Name | Data |
| --- | --- |
| `treemap:select` | `id: string, item: object, label: string, value: number, delta: number|null, mark: 'tile'|'section', selected: boolean` |
| `treemap:hover` | `id: string, item: object, label: string, value: number, delta: number|null` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--chart-positive` | `var(--color-success)` | Diverging end for a rise. |
| `--chart-negative` | `var(--color-danger)` | Diverging end for a fall. |

## Section

A header strip selects the whole group. With detailOnSelect the group eases to the top left, about a third of the width, and the rest of the map is a glass summary of that group: its total and one row per child. The detail slot adds whatever else belongs with that summary. A second click on the header restores the map. A block click does not dock; it raises that block. showExpand draws an expand button on each group, including a small one. The button eases that group out to fill the map, the same geometry tween as the dock, and a second press brings the overview back.

## Labels

A tile's name and its second line show only at 11px or more. A line that would set smaller stays hidden.

## Corners

Every tile and every group frame takes a slight corner, rx 5px. A viewBox unit is close to a pixel in a typical map, so the corner reads as about 5px on screen and the gaps between blocks stay crisp.

## Colour vision

Red and green separate only at the CVD floor (deutan ΔE 6.5), which is legal with a second encoding: every labelled tile prints its signed change, and the scale is labelled. Swap --chart-positive / --chart-negative for a blue/orange pair where colour alone must carry it.

## Keyboard

The plot is one Tab stop. The arrows walk the marks in reading order: Left and Up step back, Right and Down step on, and the walk does not wrap. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring. The order is the outline: a section comes before its tiles.

## Related

- `ui-metric`
- `ui-pie-chart`
- `ui-sankey-chart`

</i0-component-readme>
