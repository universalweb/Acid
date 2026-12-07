<i0-component-readme name="org-chart" tag="ui-org-chart" version="1.9.6">

# org-chart — `ui-org-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-org-chart` |
| **Class** | `UIOrgChart` |
| **Version** | 1.9.6 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

A directed graph of cards. A tree lays out down the page, and a node with two parents, or an edge that runs back, lays out in layers.

## Installation / Usage

### Select

```html
<button type="button" @click=${this.handleSelect}>Select</button>
<ui-org-chart
  .state.items=${this.state.people}
  .state.value=${this.state.picked}
  @org-chart:select=${this.handleChartSelect}></ui-org-chart>
```

```js
// org-chart:select detail.data is id, item.
static state = {
  picked: '',
  people: [
    {
      id: 'ada',
      label: 'Ada',
      author: 'Lead',
      children: [
        {
          id: 'bea',
          label: 'Bea',
        },
      ],
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = 'ada';
}
handleChartSelect(domEvent) {
  this.state.picked = domEvent.detail.data.id;
}
```

## Examples

### A closed branch

```html
<ui-org-chart
  .state.items=${this.state.people}
  @org-chart:toggle=${this.handleToggle}></ui-org-chart>
```

```js
// org-chart:toggle detail.data is id, expanded.
// The node writes its own expanded. The chart forwards the event.
static state = {
  open: true,
  people: [
    {
      id: 'ada',
      label: 'Ada',
      expanded: false,
      children: [
        {
          id: 'bea',
          label: 'Bea',
        },
      ],
    },
  ],
};
handleToggle(domEvent) {
  this.state.open = domEvent.detail.data.expanded;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Nodes. Each is { id, label?, name?, author?, title?, icon?, description?, kind?, status?, group?, metrics?, aria?, action?, children? }. Only these fields reach a card. metrics is a list of { label, value, max?, unit?, text?, tone? }. With edges left null, children become reports edges. An edge list is the graph, and children are ignored.<br>`id` string — Node id.<br>`label?` string — The card title when name is empty.<br>`name?` string — The card title.<br>`author?` string — A second line on a compact card.<br>`title?` string — A line under the name.<br>`icon?` string — Glyph. Empty keeps the kind icon.<br>`description?` string — Body text on a full card.<br>`kind?` string — Kind word. It selects the kind record.<br>`status?` string — Status word. It selects the status record.<br>`group?` string — Group id. Empty leaves the card out of every box.<br>`metrics?` array — Bars on the card. Each is { label, value, max?, unit?, text?, tone? }.<br>`aria?` object — Screen-reader map for the card.<br>`action?` object — This card's button, { icon, label }, in place of cardAction. An object with no icon draws no button on this card.<br>`children?` array — Child nodes when edges is null. Each child matches a node. |
| `value` | string | `''` | Id of the selected card. Empty is none. A press on another card writes it and emits org-chart:select. A press on the selected card sets focus to it, a press on the focused card clears the focus, and neither emits select. |
| `edges` | array | `null` | Edges { id?, from, to, relation?, label?, status?, width?, flow? }. Every other field is kept on the edge. status paints the edge when its status record has a dash. width is a stroke in pixels. flow marches the dash from source to target. null derives reports from children. A self edge, a repeated id, and an end that is not a node are dropped.<br>`id?` string — Edge id.<br>`from` string — Source node id.<br>`to` string — Target node id.<br>`relation?` string — Relation word. It selects the relation record.<br>`label?` string — Text drawn on the edge.<br>`status?` string — Status word. A record with a dash paints the stroke.<br>`width?` number — Stroke width in pixels.<br>`flow?` boolean — March the dash from source to target. |
| `layout` | string | `'auto'` | auto, tree or layered. auto is tree when every node has at most one parent and no edge runs back, and layered otherwise. tree and layered force that layout. Groups and ranks always lay out in layers. Any other word is chosen the same way as auto.<br>Values: `'auto'`, `'tree'`, `'layered'` |
| `direction` | string | `'down'` | down or right. down runs rank along y. right runs rank along x and keeps each card upright. Any other word is down.<br>Values: `'down'`, `'right'` |
| `folded` | Array<string> | `[]` | Ids whose outgoing cards are hidden. The caret and Shift+Enter toggle one. A collapsed card's count is how many cards expanding it would show. |
| `opened` | Array<string> | `[]` | Ids that show the cards they lead to past focusHops, in a focus view. Expanding a card at the edge of the view adds it. A new focus, or none, clears it. |
| `focus` | string | `''` | Id of the card the view is drawn around. Empty draws every card the folds leave. A press on the focused card, Show all and Escape clear it. The focused card wears the ring. |
| `focusHops` | number | `1` | How many steps from focus stay drawn. A value that is not a finite number is 1. |
| `active` | string | `''` | The chart writes it. Arrow keys move it, and an id that is not drawn becomes the first root. |
| `cardAction` | object | `{}` | A button on every card, { icon, label }. It sits at the end of the card's title row, and label is its tooltip. A press emits org-chart:action and makes that card the roving card, and never selects it. The roving card's button is the tab stop after it. No icon draws no button. An item's own action takes its place on that card.<br>`icon` string — Glyph. Empty draws no button.<br>`label` string — Tooltip, and the button name. |
| `nameOverflow` | string | `'end'` | How a name too long for its card shows: end, start or none. end cuts the name's end and start cuts its start, on one line, and a tooltip shows the whole name while it is cut. none cuts nothing, and the card widens to fit its name. Any other word is end.<br>Values: `'end'`, `'start'`, `'none'` |
| `movable` | boolean | `false` | A mouse or a pen drags a card to a new place, and its edges follow it whole. The drop settles where the card keeps room for its edges and their labels. A touch still pans the plane. |
| `moved` | object | `{}` | Where drags put cards: { [id]: { x, y } }, in pixels from where the layout puts each card. A drop writes it and emits org-chart:move with the whole table, so a host can keep it and bind it back to restore the arrangement. A new direction or layout empties it.<br>`x` number — Pixels from the layout, along x.<br>`y` number — Pixels from the layout, along y. |
| `kinds` | object | `{}` | Kind records { icon?, density? } by kind word, merged one record at a time over the built-in kinds. density compact draws a pill.<br>`icon?` string — Glyph for cards of this kind.<br>`density?` string — compact draws a pill. Any other word draws a card.<br>Values: `'compact'` |
| `relations` | object | `{}` | Relation records { word?, phrase?, inverse?, color?, dash?, arrow? } by relation word, merged one record at a time over the built-in links. phrase is what the source card says before the target's name. inverse is what the target card says before the source's name, so the edge is spoken from both ends. A relation with no inverse is spoken only by its source.<br>`word?` string — The relation word, when it differs from the key.<br>`phrase?` string — What the source card says before the target name.<br>`inverse?` string — What the target card says before the source name.<br>`color?` string — Stroke color. Empty keeps the muted line.<br>`dash?` string — Dash pattern. Empty keeps a solid line.<br>`arrow?` boolean — Draw an arrow at the target. |
| `statuses` | object | `{}` | Status records { word?, icon?, color?, tone?, dash? } by status word, merged over the built-in statuses. tone is neutral, info, success, warning or danger. A record with a dash also paints the edges that carry that status.<br>`word?` string — The status word, when it differs from the key.<br>`icon?` string — Glyph. Empty keeps circle.<br>`color?` string — Mark color.<br>`tone?` string — neutral, info, success, warning, or danger.<br>Values: `'neutral'`, `'info'`, `'success'`, `'warning'`, `'danger'`<br>`dash?` string — Dash for edges that carry this status. |
| `groups` | array | `[]` | Group records { id, label?, icon?, tone? }. A node's group names one. The members of a group stay together in every rank inside one box, and no two boxes overlap.<br>`id` string — Group id. A node group names one.<br>`label?` string — Box label. Empty keeps the name, then the id.<br>`icon?` string — Glyph beside the label.<br>`tone?` string — Box tone. Empty keeps neutral. |
| `ranks` | Record<string, number>\|Map<string, number> | `null` | A fixed rank per node id, as a Map or an object. Ranks are compressed so an empty rank opens no band. An edge that runs up a rank is drawn from its own source, and an edge inside one rank joins its ends side to side or arches over the band. |
| `aria` | object | `{}` | aria-label for the stage. The stage is named Organization unless this replaces it. A tree stage is role tree. A layered stage is role group.<br>`label?` string — The stage name. Empty keeps Organization. |

## Events

| Name | Data |
| --- | --- |
| `org-chart:select` | `id: string, item: object` |
| `org-chart:toggle` | `id: string, expanded: boolean` |
| `org-chart:focus` | `id: string` |
| `org-chart:action` | `id: string, item: object` |
| `org-chart:grab` | `id: string, item: object` |
| `org-chart:move` | `id: string, x: number, y: number, moved: object, item: object or null` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `nodeAnchor(id)` | `Element\|null` | The box of the card drawn for an id, for a surface placed against it. Null when no card is drawn for it.<br>`id` string — Card id. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--org-chart-stem` | `1.35rem` | The gap across a rank, the rank gap of a tree drawn down, and the run of line kept on each side of an edge's label. |
| `--org-chart-span` | `4rem` | The rank gap when the layout is layered, the direction is right, or an edge has a label. With labels, a rank gap is never less than the widest label and a stem of line on each side. |
| `--org-chart-group-pad` | `0.75rem` | The room between a group box and its members. |
| `--org-chart-group-head` | `1.6rem` | The header strip at the top of a group box, where its label sits. |
| `--org-chart-group-radius` | `0.65rem` | The corner radius of a group box. |

## Card

A card's title row holds the caret and its count when the card can fold, the kind's icon, and the name over the author. The icon centres on the name and the author, so every line under the title row starts at the card's edge. The row under it holds the description at its start and the status at its end, wraps when the card is narrow, and goes when both are empty. A word in the description longer than the card breaks inside it. The metrics follow. A card with a cardAction button keeps the end of its title row clear for it.

## Long names

A card is 9rem to 14rem wide, and a pill is as wide as its words up to 14rem. The name and the author take one line each. A name too long for its card is cut at its end with an ellipsis, or at its start with nameOverflow start, which keeps the end of a host, a path or an id in view: start suits names that read left to right. The author is cut at its end either way. A cut line shows its whole text in a tooltip, as written, and only while it is cut. With nameOverflow none nothing is cut: the card widens to fit its name and its author, the description still wraps at the width the card would otherwise have, and a card whose words fit keeps its width.

## Naming

The card button is named by its label, else its author, else its description. `aria.label` replaces that name. On a tree the description is the author, the description and the status word that are not already the name, joined with `, `. A layered card says its author and description the same way, then its edges: first each edge that arrives under a relation with an inverse, as that inverse and the source's name, then each edge it draws, as the relation's phrase and the target's name. An edge's label follows in brackets. The status word and the metrics come last. `aria.description` replaces it. A tree card is a treeitem with its level, selected, and expanded when it can fold. The caret is hidden from assistive technology: the card carries the expanded state. A layered card has no tree role. The cardAction button is named by its label, then the card's name, joined with `, `.

## Kinds

kind picks the icon: person user, agent bot, tool wrench, model cpu, memory brain, bucket database, file file, directory folder, entity box. An unknown kind draws no icon. bucket, file, directory and entity are the compact density. A compact card is a pill of two lines, the name and the author: it pads like a header row so its round ends clear the icon and the words, centres its icon on the two lines, and shows its status as a toned mark beside the name, the word still spoken with the card. status idle, running, done and failed draw that word and its icon. Any other status word keeps the circle and the neutral tone. An empty status draws none. kinds, relations and statuses replace or extend these tables one record at a time: a record for a known word merges over it, so { person: { density: 'compact' } } keeps the user icon. The chart resolves each card's paint while it places, and the card draws only what it is given.

## Six links

reports and prefix are the quiet connectors: reports reads "leads" on the source, prefix reads "extends to", and neither is an arrow. The six named links each take a series colour, their own dash and an arrow: calls, hands ("hands to"), waits ("waits on"), remembers, cites and about. Each link also has an inverse the far card speaks: reports to, extends, called by, handed from, awaited by, remembered by, cited by and subject of. A back edge replaces that dash with a short dash. An unknown relation is a plain line and is its own phrase. A people tree of only reports draws no legend.

## Focus and folds

focus draws that card and focusHops steps around it, and the rest of the graph is hidden. The focused card's row state is focused, which sets data-focused on the node. The ring is the card's outline, a step outside the border, and it grows in on the lead clock. A press on the focused card clears the focus, as Show all and Escape do, and each emits org-chart:focus with an empty id. Setting focus to the id it already holds does not emit. A card is expanded when it is not folded and every card it leads to is drawn, so a card at the edge of a focus view reads as collapsed. Expanding it opens it: the cards it leads to show past the hops, and they can be expanded in turn. Collapsing a card folds it and hides the cards reached only through it. The badge shows how many cards expanding a collapsed card would show. A fold that would hide the focused card moves the focus to the card that folded.

## Groups and ranks

groups and a node's group put cards in boxes: each group keeps its members together in every rank, holds one stretch of the plane across the ranks it spans, and draws a box under the edges. Its name sits in the header on a chip of the box's wash, above the edges, so a line that passes under a long name runs beneath it. An edge into a box from a card outside it crosses over before the box and drops straight into its card, so it never sweeps across the header. Boxes never overlap and never hold another card. A box glides between sizes on the edges' clock. ranks fix the band each card sits in. Either one lays the chart out in layers.

## Link room

An edge's label sits on a chip across its line. When any edge has a label, the chart measures the widest chip, and every rank gap holds it with a stem of line on each side, so the line reads on both sides of the words. Two cards a labelled edge joins side by side in one band keep the same room between them.

## Moving cards

With movable on, a mouse or a pen drags a card. A press on its caret or its button never starts a drag, and a press that does not travel past the drag threshold is a click that picks the card. The held card lifts, becomes the roving card, and org-chart:grab says which. While it is held it sits above the rest, with a stronger rim and shadow, its transition off so it never trails the pointer, and a grabbing cursor. It follows the pointer, never past the plane's start, and its edges and their labels follow it every frame, whole: a line that crosses a row runs through a gap in it, clear of its cards, never through the place the card left, and a line to a card dragged above the card it comes from leaves that card's top and enters the moved card's bottom. It may pass over other cards and lines while it is held: the other cards stay where they are, the other lines hold still under it and step aside only once it lands on them, and its group's box grows to hold it. On release it glides to the clear place nearest the drop, on the cards' clock. Along the ranks every other card keeps the rank gap, so a line that crosses a row, and its label, have room before the card. Across them a card it shares a labelled edge with keeps that label and a stem of line on each side clear, and every other card, and every other group's box, keeps a stem. With no clear place a few steps away, it goes back where it was picked up. It goes back too when its group's box would then cover a card or a box outside the group. The drop never selects the card. A release after a real drag never counts as a click. org-chart:move gives the card's offset and the whole moved table. While any card is moved, Reset layout shows in the top corner at the end of the plane: it puts every card back and emits org-chart:move with an empty id, a null item and an empty table. A new direction or layout puts every card back without an event. A touch pans the plane, and the keys do not move a card. hasMoves(moved), an export of index.js, says whether a table holds a move.

## Scrolling

The plane scrolls both ways in a ui-scroll-area up to 40rem tall. A press on the plane pans it, unless movable is on and the press is on a card. At either end of its height the wheel goes on to the page (the scroll area's scrollChain), so the chart never holds the page still.

## Metrics and link state

A node's metrics draw under its status as one line each: the label, a bar that fills from its start to value over max (100 when unset), and the value with its unit or its own text. The bar takes its tone's fill, info by default, and eases to a new share on the lead clock. The card speaks each metric after its status. An edge whose status record has a dash takes that colour and dash, so a down link never reads by colour alone, and the legend lists it. width sets the stroke. flow marches the dash and stops under reduced motion.

## Root reveal

A chart wider than its plane opens with the first root in view. The first root is the lowest rank, then the lowest order. The chart asks ui-scroll-area scrollToSpan for that card's laid-out span, on the inline axis, without measuring the card mid-glide. A root clipped past the plane's start is centred. One that fits moves only when its span is clipped, and the span then starts at the plane's start so the padding stays in view. The first opening is instant. A later change of root, layout or direction is smooth. A resize brings it back only while the plane still rests where it was put.

## Branch reveal

Expanding a card brings the cards it draws into view with it, so a branch that lands past the edge of the view, or grows the plane, does not open out of sight. The chart waits until every new card is measured, reads where the cards rest rather than where they are in their glide, and asks ui-scroll-area scrollToBox for both axes in one smooth scroll. A branch that fits comes in whole, and moves the view only when it is clipped. A longer one shows a view of it, centred on the branch but never past the card that opened it, so the card the reader pressed stays in sight. A card drawn after the chart's first render (an expand, a focus, new items) reports itself drawn with org-node:ready, so it is measured instead of laid out at a stand-in size.

## Methods

nodeOf(id) answers the card drawn for an id, leaving cards aside, or null when none is drawn. nodeAnchor(id) answers that card's box, for a surface placed against the card or grown out of it: ui-network-chart opens a device's details out of its card this way. A card's own anchorElement() answers the same box, or null before it renders. revealActive() focuses the roving card and scrolls it into the plane's view.

</i0-component-readme>
