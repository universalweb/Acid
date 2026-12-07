<i0-component-readme name="radar-chart" tag="ui-radar-chart" version="1.4.3">

# radar-chart — `ui-radar-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-radar-chart` |
| **Class** | `UIRadarChart` |
| **Version** | 1.4.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A spider chart. Each series is a polygon on the same axes, and a point click selects that axis value.

## Installation / Usage

### Basic

```html
<ui-radar-chart
  .state.categories=${this.state.axes}
  .state.series=${this.state.series}
  .state.label=${'Node health'}></ui-radar-chart>
```

```js
static state = {
  axes: ['CPU', 'RAM', 'Disk'],
  series: [
    {
      label: 'Node A',
      values: [80, 60, 45],
    },
    {
      label: 'Node B',
      values: [55, 85, 70],
    },
  ],
};
```

## Examples

### Select

```html
<button type="button" @click=${this.handleSelect}>Select</button>
<ui-radar-chart
  .state.categories=${this.state.axes}
  .state.series=${this.state.series}
  .state.selectedId=${this.state.selectedId}
  @radar-chart:select=${this.handleChartSelect}></ui-radar-chart>
```

```js
// radar-chart:select detail.data is id, item, label, value, seriesId, series, index, mark, selected.
// A point key is the series id, a colon, and the axis index. A series with no id is named by its label.
static state = {
  selectedId: '',
  axes: ['CPU', 'RAM', 'Disk'],
  series: [
    {
      label: 'Node A',
      values: [80, 60, 45],
    },
  ],
};
handleSelect(domEvent) {
  this.state.selectedId = 'Node A:0';
}
handleChartSelect(domEvent) {
  const picked = domEvent.detail.data;
  this.state.selectedId = picked.selected === true ? picked.id : '';
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `categories` | Array<string> | `[]` | Axis labels, one per spoke. |
| `series` | array | `[]` | Polygons. Each row is { id?, label, values, color? }. values follow categories. A row with no id is named by its label.<br>`id?` string — Series id. Empty keeps the label, then the place.<br>`label` string — Series name.<br>`values` array — Numbers, one per category, in that order.<br>`color?` string — Stroke. Empty keeps the series color. |
| `max` | number | `null` | Outer ring. Null uses the largest value in series. |
| `showLabels` | boolean | `true` | Axis names around the rim. |
| `showTip` | boolean | `true` | Hover text on the polygon and its points. |
| `tipMode` | string | `'both'` | points is a vertex only, series is the path only, both is the path and the point, and none is neither. auto uses the points when the polygon has them. Any other word is auto.<br>Values: `'auto'`, `'points'`, `'series'`, `'both'`, `'none'` |
| `pointMarker` | string | `'hover'` | hover draws a ring under the pointer. always draws a dot on every point. never leaves the hit target only. Any other word is hover.<br>Values: `'hover'`, `'always'`, `'never'` |
| `pointHitRadius` | number | `9` | Point hit radius in px (the view box draws 1:1 with the plot). |
| `pointMarkerRadius` | number | `3.5` | Drawn point radius when pointMarker is always. |
| `showLegend` | boolean | `true` | Legend under the plot. It stays hidden until series has two rows. |
| `legendPosition` | string | `'bottom'` | A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `legendOrientation` | string | `'auto'` | auto is vertical beside the plot and horizontal above or below it. Any other word is auto.<br>Values: `'auto'`, `'horizontal'`, `'vertical'` |
| `layout` | string | `'auto'` | auto folds a left or right legend under the plot on a narrow viewport. fixed keeps legendPosition. Any other word is auto.<br>Values: `'auto'`, `'fixed'` |
| `animate` | boolean | `true` | Tweens a series change. false paints the next series at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `tone` | string | `'accent'` | Tone on the chart shell. Any other word, including none, leaves the shell without a named tone.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `label` | string | `''` | Heading. Empty hides it. The image name uses it, or Radar chart. |
| `emptyLabel` | string | `'No data'` | Shown when series is empty. |
| `selectedId` | string | `''` | The selected point's key, series id, a colon, and the axis index. Empty is none. A click toggles it. The parent can set it.<br>Values: `''`, `'Now:0'`, `'Now:1'`, `'Now:2'`, `'Now:3'`, `'Now:4'` |
| `legendSelect` | boolean | `true` | Legend chips select series. A press keeps that series lit and steps the others back. false leaves a plain colour key. |
| `legendSelection` | array | `[]` | The legend's selected ids. Empty is none. A press writes it, and a parent may set it. |
| `aria` | object | `{}` | Screen-reader attributes. The image name is the heading, or Radar chart. aria.label overrides it.<br>`label?` string — The chart name. Empty keeps the heading, or Radar chart. |
| `keyboard` | boolean | `true` | false leaves the plot an image (role img) with no Tab stop. |

## Slots

| Name | Description |
| --- | --- |
| `legend-actions` | Controls for the legend toolbar, after its Clear button. |

## Events

| Name | Data |
| --- | --- |
| `radar-chart:select` | `id: string, item: object, label: string, value: number, seriesId: string, series: string, index: number, mark: string, selected: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--chart-stack-aspect-ratio` | `1` | Aspect ratio of the plot stack. |
| `--chart-stack-min-block-size` | `0` | Minimum block size of the plot stack. |
| `--radar-ring-shadow` | `from --background-body` | The colour of the shadow each ring plate casts on the one under it. It is black at an alpha that follows the page's lightness: deep on a dark page, light on a light one. |

## Rings

The web's rings are solid plates stacked from the outer one up. Each is the panel colour lifted a step further toward white, so the web rises toward its centre in terraces in every theme. Each plate has a light rim on its upper edge and casts a close and a soft shadow (--radar-ring-shadow) on the plate under it; a drop shadow takes its shape's own alpha, which is why the plates are opaque. The outer edge keeps the axis colour and frames the web; the inner edges are fainter.

## Keyboard

The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring.

</i0-component-readme>
