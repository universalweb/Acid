<i0-component-readme name="sankey-chart" tag="ui-sankey-chart" version="1.3.3">

# sankey-chart — `ui-sankey-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-sankey-chart` |
| **Class** | `UISankeyChart` |
| **Version** | 1.3.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Sankey diagram: nodes in columns by longest path, flows as ribbons sized by value. Every node name sits on a dark plate with light ink, and each node bar is the flat, square head of its ribbons. Hovering a node lights it, its flows, the nodes they reach and their labels; layout changes tween geometry by id, so reordered nodes glide.

## Installation / Usage

### Basic

```html
<ui-sankey-chart
  .state.links=${this.state.links}
  @sankey-chart:select=${this.handleSelect}></ui-sankey-chart>
```

```js
// sankey-chart:select detail.data is { id, label, value, mark, selected, ... }.
static state = {
  picked: '',
  links: [
    {
      source: 'salary',
      target: 'budget',
      value: 4800,
    },
    {
      source: 'budget',
      target: 'housing',
      value: 1900,
    },
    {
      source: 'budget',
      target: 'savings',
      value: 1200,
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.label;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `nodes` | array | `[]` | [{ id, label?, color? }] — optional; a node named only by a link is created from it. |
| `links` | array | `[]` | [{ source, target, value }] — parallel links merge; self and non-positive links drop. |
| `nodeWidth` | number | `14` | Node bar width (viewBox units). 0 and a value that is not a number use 14. |
| `nodePadding` | number | `14` | Gap between nodes in a column. 0 and a value that is not a number use 14. |
| `showValues` | boolean | `true` | Node throughput beside each label. |
| `selectedId` | string | `''` | The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.<br>Values: `''`, `'node:ada'`, `'node:bea'`, `'node:cal'`, `'link:ada->bea'`, `'link:ada->cal'`, `'link:bea->cal'` |
| `showTip` | boolean | `true` | A tooltip on the node under the pointer. |
| `animate` | boolean | `true` | Tweens a data change. false paints the next frame at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `label` | string | `''` | Heading. Empty hides it. |
| `emptyLabel` | string | `'No data'` | Shown when there is nothing to plot. |
| `keyboard` | boolean | `true` | false leaves the plot an image (role img) with no Tab stop. |

## Events

| Name | Data |
| --- | --- |
| `sankey-chart:select` | `id: string, label: string, value: number, source: string (link), target: string (link), inValue: number (node), outValue: number (node), index: number, mark: 'node'|'link', selected: boolean` |

## Layout

Relaxation aims each node at the top that lets its ribbons run level from where they leave or enter the neighbour; right-half nodes label to their left. Ribbons blend from the source colour to the target colour.

## Labels

Every name, with its value when showValues is on, sits on one plate: the tooltip's flat black with a light hairline, 4px corners, and the same room on both sides of its text, because the chart measures each label in its own font before it sizes the plate. The plate is dark in every theme, so its ink is a fixed light, the value a step dimmer than the name. A plate stays inside the view; one that would reach a bar in the next column drops its value first, then shortens the name. Two plates that face each other across a gap share it: both stay whole when they fit; otherwise the right-hand plate drops its value first, then the left-hand one, and only then do the names shorten. The plate takes no pointer, so the ribbon under a name still answers a hover or a click.

## Node bars

A bar is the flat head of its ribbons: square, in their colour, a step brighter (0.86 against the ribbons' 0.62) so each column still reads, with no bevel, stroke or shadow. A hover lights a node, its flows, the nodes they reach and their labels, and the rest step back, so a lit bar and its ribbons show no seam.

## Keyboard

The plot is one Tab stop. The arrows walk to the nearest mark on that side. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring. The role and the label sit on the plot, not the shell.

## Related

- `ui-treemap`

</i0-component-readme>
