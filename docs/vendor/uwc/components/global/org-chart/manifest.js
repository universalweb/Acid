/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `org-chart`,
	tag: `ui-org-chart`,
	className: `UIOrgChart`,
	dirName: `org-chart`,
	version: `1.9.6`,
	description: `A directed graph of cards. A tree lays out down the page, and a node with two parents, or an edge that runs back, lays out in layers.`,
	examples: [
		{
			title: `Select`,
			html: `<button type="button" @click=\${this.handleSelect}>Select</button>
<ui-org-chart
  .state.items=\${this.state.people}
  .state.value=\${this.state.picked}
  @org-chart:select=\${this.handleChartSelect}></ui-org-chart>`,
			js: `// org-chart:select detail.data is id, item.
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
}`,
		},
		{
			title: `A closed branch`,
			html: `<ui-org-chart
  .state.items=\${this.state.people}
  @org-chart:toggle=\${this.handleToggle}></ui-org-chart>`,
			js: `// org-chart:toggle detail.data is id, expanded.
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
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Nodes. Each is { id, label?, name?, author?, title?, icon?, description?, kind?, status?, group?, metrics?, aria?, action?, children? }. Only these fields reach a card. metrics is a list of { label, value, max?, unit?, text?, tone? }. With edges left null, children become reports edges. An edge list is the graph, and children are ignored.`,
			sample: [
				{
					id: `ada`,
					label: `Ada`,
					children: [
						{
							id: `bea`,
							label: `Bea`,
							children: [
								{
									id: `cal`,
									label: `Cal`,
								},
							],
						},
						{
							id: `dan`,
							label: `Dan`,
						},
					],
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `Node id.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The card title when name is empty.`,
				},
				{
					name: `name`,
					type: `string`,
					optional: true,
					description: `The card title.`,
				},
				{
					name: `author`,
					type: `string`,
					optional: true,
					description: `A second line on a compact card.`,
				},
				{
					name: `title`,
					type: `string`,
					optional: true,
					description: `A line under the name.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `Glyph. Empty keeps the kind icon.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `Body text on a full card.`,
				},
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `Kind word. It selects the kind record.`,
				},
				{
					name: `status`,
					type: `string`,
					optional: true,
					description: `Status word. It selects the status record.`,
				},
				{
					name: `group`,
					type: `string`,
					optional: true,
					description: `Group id. Empty leaves the card out of every box.`,
				},
				{
					name: `metrics`,
					type: `array`,
					optional: true,
					description: `Bars on the card. Each is { label, value, max?, unit?, text?, tone? }.`,
				},
				{
					name: `aria`,
					type: `object`,
					optional: true,
					description: `Screen-reader map for the card.`,
				},
				{
					name: `action`,
					type: `object`,
					optional: true,
					description: `This card's button, { icon, label }, in place of cardAction. An object with no icon draws no button on this card.`,
				},
				{
					name: `children`,
					type: `array`,
					optional: true,
					description: `Child nodes when edges is null. Each child matches a node.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `Id of the selected card. Empty is none. A press on another card writes it and emits org-chart:select. A press on the selected card sets focus to it, a press on the focused card clears the focus, and neither emits select.`,
		},
		{
			name: `edges`,
			type: `array`,
			default: `null`,
			description: `Edges { id?, from, to, relation?, label?, status?, width?, flow? }. Every other field is kept on the edge. status paints the edge when its status record has a dash. width is a stroke in pixels. flow marches the dash from source to target. null derives reports from children. A self edge, a repeated id, and an end that is not a node are dropped.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Edge id.`,
				},
				{
					name: `from`,
					type: `string`,
					description: `Source node id.`,
				},
				{
					name: `to`,
					type: `string`,
					description: `Target node id.`,
				},
				{
					name: `relation`,
					type: `string`,
					optional: true,
					description: `Relation word. It selects the relation record.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `Text drawn on the edge.`,
				},
				{
					name: `status`,
					type: `string`,
					optional: true,
					description: `Status word. A record with a dash paints the stroke.`,
				},
				{
					name: `width`,
					type: `number`,
					optional: true,
					description: `Stroke width in pixels.`,
				},
				{
					name: `flow`,
					type: `boolean`,
					optional: true,
					description: `March the dash from source to target.`,
				},
			],
		},
		{
			name: `layout`,
			type: `string`,
			default: `'auto'`,
			description: `auto, tree or layered. auto is tree when every node has at most one parent and no edge runs back, and layered otherwise. tree and layered force that layout. Groups and ranks always lay out in layers. Any other word is chosen the same way as auto.`,
			values: [
				`auto`,
				`tree`,
				`layered`,
			],
		},
		{
			name: `direction`,
			type: `string`,
			default: `'down'`,
			description: `down or right. down runs rank along y. right runs rank along x and keeps each card upright. Any other word is down.`,
			values: [`down`, `right`],
		},
		{
			name: `folded`,
			type: `Array<string>`,
			default: `[]`,
			description: `Ids whose outgoing cards are hidden. The caret and Shift+Enter toggle one. A collapsed card's count is how many cards expanding it would show.`,
		},
		{
			name: `opened`,
			type: `Array<string>`,
			default: `[]`,
			description: `Ids that show the cards they lead to past focusHops, in a focus view. Expanding a card at the edge of the view adds it. A new focus, or none, clears it.`,
		},
		{
			name: `focus`,
			type: `string`,
			default: `''`,
			description: `Id of the card the view is drawn around. Empty draws every card the folds leave. A press on the focused card, Show all and Escape clear it. The focused card wears the ring.`,
		},
		{
			name: `focusHops`,
			type: `number`,
			default: `1`,
			description: `How many steps from focus stay drawn. A value that is not a finite number is 1.`,
		},
		{
			name: `active`,
			type: `string`,
			default: `''`,
			description: `The chart writes it. Arrow keys move it, and an id that is not drawn becomes the first root.`,
			derived: true,
		},
		{
			name: `cardAction`,
			type: `object`,
			default: `{}`,
			description: `A button on every card, { icon, label }. It sits at the end of the card's title row, and label is its tooltip. A press emits org-chart:action and makes that card the roving card, and never selects it. The roving card's button is the tab stop after it. No icon draws no button. An item's own action takes its place on that card.`,
			fields: [
				{
					name: `icon`,
					type: `string`,
					description: `Glyph. Empty draws no button.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `Tooltip, and the button name.`,
				},
			],
		},
		{
			name: `nameOverflow`,
			type: `string`,
			default: `'end'`,
			description: `How a name too long for its card shows: end, start or none. end cuts the name's end and start cuts its start, on one line, and a tooltip shows the whole name while it is cut. none cuts nothing, and the card widens to fit its name. Any other word is end.`,
			values: [
				`end`,
				`start`,
				`none`,
			],
		},
		{
			name: `movable`,
			type: `boolean`,
			default: `false`,
			description: `A mouse or a pen drags a card to a new place, and its edges follow it whole. The drop settles where the card keeps room for its edges and their labels. A touch still pans the plane.`,
		},
		{
			name: `moved`,
			type: `object`,
			default: `{}`,
			description: `Where drags put cards: { [id]: { x, y } }, in pixels from where the layout puts each card. A drop writes it and emits org-chart:move with the whole table, so a host can keep it and bind it back to restore the arrangement. A new direction or layout empties it.`,
			fields: [
				{
					name: `x`,
					type: `number`,
					description: `Pixels from the layout, along x.`,
				},
				{
					name: `y`,
					type: `number`,
					description: `Pixels from the layout, along y.`,
				},
			],
		},
		{
			name: `kinds`,
			type: `object`,
			default: `{}`,
			description: `Kind records { icon?, density? } by kind word, merged one record at a time over the built-in kinds. density compact draws a pill.`,
			fields: [
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `Glyph for cards of this kind.`,
				},
				{
					name: `density`,
					type: `string`,
					optional: true,
					description: `compact draws a pill. Any other word draws a card.`,
					values: [`compact`],
				},
			],
		},
		{
			name: `relations`,
			type: `object`,
			default: `{}`,
			description: `Relation records { word?, phrase?, inverse?, color?, dash?, arrow? } by relation word, merged one record at a time over the built-in links. phrase is what the source card says before the target's name. inverse is what the target card says before the source's name, so the edge is spoken from both ends. A relation with no inverse is spoken only by its source.`,
			fields: [
				{
					name: `word`,
					type: `string`,
					optional: true,
					description: `The relation word, when it differs from the key.`,
				},
				{
					name: `phrase`,
					type: `string`,
					optional: true,
					description: `What the source card says before the target name.`,
				},
				{
					name: `inverse`,
					type: `string`,
					optional: true,
					description: `What the target card says before the source name.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `Stroke color. Empty keeps the muted line.`,
				},
				{
					name: `dash`,
					type: `string`,
					optional: true,
					description: `Dash pattern. Empty keeps a solid line.`,
				},
				{
					name: `arrow`,
					type: `boolean`,
					optional: true,
					description: `Draw an arrow at the target.`,
				},
			],
		},
		{
			name: `statuses`,
			type: `object`,
			default: `{}`,
			description: `Status records { word?, icon?, color?, tone?, dash? } by status word, merged over the built-in statuses. tone is neutral, info, success, warning or danger. A record with a dash also paints the edges that carry that status.`,
			fields: [
				{
					name: `word`,
					type: `string`,
					optional: true,
					description: `The status word, when it differs from the key.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `Glyph. Empty keeps circle.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `Mark color.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `neutral, info, success, warning, or danger.`,
					values: [
						`neutral`,
						`info`,
						`success`,
						`warning`,
						`danger`,
					],
				},
				{
					name: `dash`,
					type: `string`,
					optional: true,
					description: `Dash for edges that carry this status.`,
				},
			],
		},
		{
			name: `groups`,
			type: `array`,
			default: `[]`,
			description: `Group records { id, label?, icon?, tone? }. A node's group names one. The members of a group stay together in every rank inside one box, and no two boxes overlap.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `Group id. A node group names one.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `Box label. Empty keeps the name, then the id.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `Glyph beside the label.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `Box tone. Empty keeps neutral.`,
				},
			],
		},
		{
			name: `ranks`,
			type: `Record<string, number>|Map<string, number>`,
			default: `null`,
			description: `A fixed rank per node id, as a Map or an object. Ranks are compressed so an empty rank opens no band. An edge that runs up a rank is drawn from its own source, and an edge inside one rank joins its ends side to side or arches over the band.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `aria-label for the stage. The stage is named Organization unless this replaces it. A tree stage is role tree. A layered stage is role group.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The stage name. Empty keeps Organization.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--org-chart-stem`,
			default: `1.35rem`,
			description: `The gap across a rank, the rank gap of a tree drawn down, and the run of line kept on each side of an edge's label.`,
		},
		{
			name: `--org-chart-span`,
			default: `4rem`,
			description: `The rank gap when the layout is layered, the direction is right, or an edge has a label. With labels, a rank gap is never less than the widest label and a stem of line on each side.`,
		},
		{
			name: `--org-chart-group-pad`,
			default: `0.75rem`,
			description: `The room between a group box and its members.`,
		},
		{
			name: `--org-chart-group-head`,
			default: `1.6rem`,
			description: `The header strip at the top of a group box, where its label sits.`,
		},
		{
			name: `--org-chart-group-radius`,
			default: `0.65rem`,
			description: `The corner radius of a group box.`,
		},
	],
	events: [
		{
			name: `org-chart:select`,
			data: {
				id: `string`,
				item: `object`,
			},
		},
		{
			name: `org-chart:toggle`,
			data: {
				id: `string`,
				expanded: `boolean`,
			},
		},
		{
			name: `org-chart:focus`,
			data: {
				id: `string`,
			},
		},
		{
			name: `org-chart:action`,
			data: {
				id: `string`,
				item: `object`,
			},
		},
		{
			name: `org-chart:grab`,
			data: {
				id: `string`,
				item: `object`,
			},
		},
		{
			name: `org-chart:move`,
			data: {
				id: `string`,
				x: `number`,
				y: `number`,
				moved: `object`,
				item: `object or null`,
			},
		},
	],
	methods: [
		{
			name: `nodeAnchor`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `Card id.`,
				},
			],
			returns: `Element|null`,
			description: `The box of the card drawn for an id, for a surface placed against it. Null when no card is drawn for it.`,
		},
	],
	sections: [
		{
			title: `Card`,
			body: `A card's title row holds the caret and its count when the card can fold, the kind's icon, and the name over the author. The icon centres on the name and the author, so every line under the title row starts at the card's edge. The row under it holds the description at its start and the status at its end, wraps when the card is narrow, and goes when both are empty. A word in the description longer than the card breaks inside it. The metrics follow. A card with a cardAction button keeps the end of its title row clear for it.`,
		},
		{
			title: `Long names`,
			body: `A card is 9rem to 14rem wide, and a pill is as wide as its words up to 14rem. The name and the author take one line each. A name too long for its card is cut at its end with an ellipsis, or at its start with nameOverflow start, which keeps the end of a host, a path or an id in view: start suits names that read left to right. The author is cut at its end either way. A cut line shows its whole text in a tooltip, as written, and only while it is cut. With nameOverflow none nothing is cut: the card widens to fit its name and its author, the description still wraps at the width the card would otherwise have, and a card whose words fit keeps its width.`,
		},
		{
			title: `Naming`,
			body: `The card button is named by its label, else its author, else its description. \`aria.label\` replaces that name. On a tree the description is the author, the description and the status word that are not already the name, joined with \`, \`. A layered card says its author and description the same way, then its edges: first each edge that arrives under a relation with an inverse, as that inverse and the source's name, then each edge it draws, as the relation's phrase and the target's name. An edge's label follows in brackets. The status word and the metrics come last. \`aria.description\` replaces it. A tree card is a treeitem with its level, selected, and expanded when it can fold. The caret is hidden from assistive technology: the card carries the expanded state. A layered card has no tree role. The cardAction button is named by its label, then the card's name, joined with \`, \`.`,
		},
		{
			title: `Kinds`,
			body: `kind picks the icon: person user, agent bot, tool wrench, model cpu, memory brain, bucket database, file file, directory folder, entity box. An unknown kind draws no icon. bucket, file, directory and entity are the compact density. A compact card is a pill of two lines, the name and the author: it pads like a header row so its round ends clear the icon and the words, centres its icon on the two lines, and shows its status as a toned mark beside the name, the word still spoken with the card. status idle, running, done and failed draw that word and its icon. Any other status word keeps the circle and the neutral tone. An empty status draws none. kinds, relations and statuses replace or extend these tables one record at a time: a record for a known word merges over it, so { person: { density: 'compact' } } keeps the user icon. The chart resolves each card's paint while it places, and the card draws only what it is given.`,
		},
		{
			title: `Six links`,
			body: `reports and prefix are the quiet connectors: reports reads "leads" on the source, prefix reads "extends to", and neither is an arrow. The six named links each take a series colour, their own dash and an arrow: calls, hands ("hands to"), waits ("waits on"), remembers, cites and about. Each link also has an inverse the far card speaks: reports to, extends, called by, handed from, awaited by, remembered by, cited by and subject of. A back edge replaces that dash with a short dash. An unknown relation is a plain line and is its own phrase. A people tree of only reports draws no legend.`,
		},
		{
			title: `Focus and folds`,
			body: `focus draws that card and focusHops steps around it, and the rest of the graph is hidden. The focused card's row state is focused, which sets data-focused on the node. The ring is the card's outline, a step outside the border, and it grows in on the lead clock. A press on the focused card clears the focus, as Show all and Escape do, and each emits org-chart:focus with an empty id. Setting focus to the id it already holds does not emit. A card is expanded when it is not folded and every card it leads to is drawn, so a card at the edge of a focus view reads as collapsed. Expanding it opens it: the cards it leads to show past the hops, and they can be expanded in turn. Collapsing a card folds it and hides the cards reached only through it. The badge shows how many cards expanding a collapsed card would show. A fold that would hide the focused card moves the focus to the card that folded.`,
		},
		{
			title: `Groups and ranks`,
			body: `groups and a node's group put cards in boxes: each group keeps its members together in every rank, holds one stretch of the plane across the ranks it spans, and draws a box under the edges. Its name sits in the header on a chip of the box's wash, above the edges, so a line that passes under a long name runs beneath it. An edge into a box from a card outside it crosses over before the box and drops straight into its card, so it never sweeps across the header. Boxes never overlap and never hold another card. A box glides between sizes on the edges' clock. ranks fix the band each card sits in. Either one lays the chart out in layers.`,
		},
		{
			title: `Link room`,
			body: `An edge's label sits on a chip across its line. When any edge has a label, the chart measures the widest chip, and every rank gap holds it with a stem of line on each side, so the line reads on both sides of the words. Two cards a labelled edge joins side by side in one band keep the same room between them.`,
		},
		{
			title: `Moving cards`,
			body: `With movable on, a mouse or a pen drags a card. A press on its caret or its button never starts a drag, and a press that does not travel past the drag threshold is a click that picks the card. The held card lifts, becomes the roving card, and org-chart:grab says which. While it is held it sits above the rest, with a stronger rim and shadow, its transition off so it never trails the pointer, and a grabbing cursor. It follows the pointer, never past the plane's start, and its edges and their labels follow it every frame, whole: a line that crosses a row runs through a gap in it, clear of its cards, never through the place the card left, and a line to a card dragged above the card it comes from leaves that card's top and enters the moved card's bottom. It may pass over other cards and lines while it is held: the other cards stay where they are, the other lines hold still under it and step aside only once it lands on them, and its group's box grows to hold it. On release it glides to the clear place nearest the drop, on the cards' clock. Along the ranks every other card keeps the rank gap, so a line that crosses a row, and its label, have room before the card. Across them a card it shares a labelled edge with keeps that label and a stem of line on each side clear, and every other card, and every other group's box, keeps a stem. With no clear place a few steps away, it goes back where it was picked up. It goes back too when its group's box would then cover a card or a box outside the group. The drop never selects the card. A release after a real drag never counts as a click. org-chart:move gives the card's offset and the whole moved table. While any card is moved, Reset layout shows in the top corner at the end of the plane: it puts every card back and emits org-chart:move with an empty id, a null item and an empty table. A new direction or layout puts every card back without an event. A touch pans the plane, and the keys do not move a card. hasMoves(moved), an export of index.js, says whether a table holds a move.`,
		},
		{
			title: `Scrolling`,
			body: `The plane scrolls both ways in a ui-scroll-area up to 40rem tall. A press on the plane pans it, unless movable is on and the press is on a card. At either end of its height the wheel goes on to the page (the scroll area's scrollChain), so the chart never holds the page still.`,
		},
		{
			title: `Metrics and link state`,
			body: `A node's metrics draw under its status as one line each: the label, a bar that fills from its start to value over max (100 when unset), and the value with its unit or its own text. The bar takes its tone's fill, info by default, and eases to a new share on the lead clock. The card speaks each metric after its status. An edge whose status record has a dash takes that colour and dash, so a down link never reads by colour alone, and the legend lists it. width sets the stroke. flow marches the dash and stops under reduced motion.`,
		},
		{
			title: `Root reveal`,
			body: `A chart wider than its plane opens with the first root in view. The first root is the lowest rank, then the lowest order. The chart asks ui-scroll-area scrollToSpan for that card's laid-out span, on the inline axis, without measuring the card mid-glide. A root clipped past the plane's start is centred. One that fits moves only when its span is clipped, and the span then starts at the plane's start so the padding stays in view. The first opening is instant. A later change of root, layout or direction is smooth. A resize brings it back only while the plane still rests where it was put.`,
		},
		{
			title: `Branch reveal`,
			body: `Expanding a card brings the cards it draws into view with it, so a branch that lands past the edge of the view, or grows the plane, does not open out of sight. The chart waits until every new card is measured, reads where the cards rest rather than where they are in their glide, and asks ui-scroll-area scrollToBox for both axes in one smooth scroll. A branch that fits comes in whole, and moves the view only when it is clipped. A longer one shows a view of it, centred on the branch but never past the card that opened it, so the card the reader pressed stays in sight. A card drawn after the chart's first render (an expand, a focus, new items) reports itself drawn with org-node:ready, so it is measured instead of laid out at a stand-in size.`,
		},
		{
			title: `Methods`,
			body: `nodeOf(id) answers the card drawn for an id, leaving cards aside, or null when none is drawn. nodeAnchor(id) answers that card's box, for a surface placed against the card or grown out of it: ui-network-chart opens a device's details out of its card this way. A card's own anchorElement() answers the same box, or null before it renders. revealActive() focuses the roving card and scrolls it into the plane's view.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `8612cc8e6369571e0ec93d73a1ba1dfc27ecd4625e21179d410e0aadab41205b`,
			'index.css': `8d4ad5f17510040229a2664afa45bb4f0d2184720be322e048232d24ded48a9e`,
			'index.js': `4cfdc3aa82ac62352b5e21379efa98f61aed686f17a59ef119f4e4ece0135df9`,
			'manifest.js': `a6aa92717fd42f3f865ce0c9aa66ca02f9f8186538272b35671434713cf74639`,
		},
	},
};
export default manifest;
