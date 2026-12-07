/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `scroll-area`,
	tag: `ui-scroll-area`,
	className: `UIScrollArea`,
	dirName: `scroll-area`,
	version: `3.8.1`,
	description: `ui-scroll-area — the one scroll container: a themed overflow box, vertical, horizontal or both, whose edges fade so clipped content reads as continuing. The content sits flush: a fade is off at the edge the box rests on, and padding gives room where it is wanted. arrows adds buttons that scroll it without a wheel: over the scrolling edges, beside them, or as a pair in a bar on any side. A press scrolls one pane, landing so only new content comes in, or steps by items. stickEnd keeps the end in view while content grows, until the reader scrolls away. grabPan lets a mouse drag it, and edgePan scrolls it while the pointer rests near an edge. A host sized by its parent hands that size to the scrolling box.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-scroll-area .state.maxHeight=\${this.state.maxHeight}>
  <p>A line inside the cap.</p>
  <p>Another line.</p>
</ui-scroll-area>`,
			js: `static state = {
  maxHeight: '16rem',
};`,
		},
		{
			title: `A strip its arrows scroll`,
			html: `<ui-scroll-area
  .state.orientation=\${'horizontal'}
  .state.maxHeight=\${''}
  .state.arrows=\${'auto'}
  .state.scrollbar=\${'none'}
  .state.step=\${'item'}>
  <div data-direction="row" data-gap="sm">
    <p>One</p>
    <p>Two</p>
    <p>Three</p>
  </div>
</ui-scroll-area>`,
			js: `// arrows auto draws a control while the strip overflows. step item moves one child.`,
		},
		{
			title: `A log that follows its end`,
			html: `<ui-scroll-area
  .state.maxHeight=\${'12rem'}
  .state.stickEnd=\${true}
  .state.reportEdges=\${true}
  @scroll-area:edges=\${this.handleEdges}>
  <div data-direction="column" data-gap="xs">
    <p>Latest line</p>
  </div>
</ui-scroll-area>`,
			js: `// scroll-area:edges detail.data is canScrollInlineStart, canScrollInlineEnd, canScrollBlockStart, canScrollBlockEnd.
// The event does not bubble. Listen on the scroll area. scrollToEnd() is the component's own method.
static state = {
  following: true,
};
handleEdges(domEvent) {
  this.state.following = domEvent.detail.data.canScrollBlockEnd !== true;
}`,
		},
	],
	attributes: [
		{
			name: `maxHeight`,
			type: `string|number`,
			default: `'16rem'`,
			description: `Bound on the scrolling box. A number is pixels. Empty, null or false leaves it unbounded, so a host sized by its parent scrolls at that size.`,
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'vertical'`,
			description: `vertical scrolls the block axis. horizontal scrolls the inline axis and fades those edges. both scrolls both. Empty and any other word scroll the block axis, as vertical does. A faded horizontal strip lays its content out at the content's full width, so it scrolls sideways and does not wrap.`,
			values: [
				`vertical`,
				`horizontal`,
				`both`,
			],
		},
		{
			name: `fade`,
			type: `string`,
			default: `'both'`,
			description: `both fades the leading and trailing edges. start and end fade one edge. none draws no mask. false is none. Empty and any other word are both. Painted by the shared .scroll-fade utility. The area keeps no room for it: with adaptiveFade (the default) an edge's fade is off while the box rests there, so nothing covers the first or the last item.`,
			values: [
				`both`,
				`start`,
				`end`,
				`none`,
			],
		},
		{
			name: `adaptiveFade`,
			type: `boolean`,
			default: `true`,
			description: `On by default. false keeps the fade on at rest, over the first and the last item unless padding gives them room. Each faded edge follows the distance to that edge. The edge you sit on has no fade; scrolling away fades it in over --scroll-fade-ramp, and nearing the other end fades that edge out. A box that does not overflow shows no fade. Combines with fade: fade end with adaptiveFade fades only the end, and only until you reach it. In an engine without scroll timelines the area reads its edges instead: an edge fades while there is more to scroll that way and clears when you reach it, as a short eased step where the timeline gives a ramp, and a box that does not overflow still shows no fade.`,
		},
		{
			name: `shadow`,
			type: `string`,
			default: `'none'`,
			description: `both, start or end lay a soft shade over those ends of the axis the box scrolls, while there is more to scroll that way, and the shade eases away once that end is reached. none draws no shade. Anything else is none. The shade is a layer over the box, never a mask, so glass inside the box still frosts what lies behind it and a synthetic box keeps what reaches past it. It takes no pointer and no reader. A box with shadows draws no edge fade.`,
			values: [
				`none`,
				`both`,
				`start`,
				`end`,
			],
		},
		{
			name: `padding`,
			type: `string|number`,
			default: `''`,
			description: `Room inside the scrolling box around the content, read like the CSS padding shorthand: one value for every side ('md'), two for block and inline ('sm md'), three for the block start, inline and the block end, four for top, right, bottom and left. A value is a space token (none, 2xs, xs, sm, md, base, lg, xl) or a CSS length; a number is pixels on every side. The room scrolls with the content, and a step or a focused item lands clear of it. Empty, or every side zero, keeps none: the content sits flush.`,
		},
		{
			name: `scrollPaddingStart`,
			type: `string|number`,
			default: `''`,
			description: `Room kept clear at the block start when an element scrolls into view, such as a header laid over the content, so a focused row does not land under it. A step and scrollToItem keep it clear too. Written inline on the scrolling box as scroll-padding-block-start, so it never reaches a nested scroll area. A number is pixels; empty keeps none.`,
		},
		{
			name: `scrollbar`,
			type: `'thin'|'rail'|'none'`,
			default: `'thin'`,
			description: `thin draws the platform's thin scrollbar. rail draws no platform bar: the box draws the rail a synthetic box draws, which shows while the box scrolls and while the pointer is on it, and --scroll-area-rail-lift stands it off the box's edge. none draws no bar and keeps no room for one, for a strip its arrows scroll. Anything else is thin. The box still scrolls by wheel, touch and keys.`,
			values: [
				`thin`,
				`rail`,
				`none`,
			],
		},
		{
			name: `arrows`,
			type: `string`,
			default: `'none'`,
			description: `none draws no arrow. auto shows an axis's arrows only while that axis overflows: a stale offset with nowhere to scroll shows none, and a motion that overflows only while it runs does not leave them up. always keeps them and disables the one at an end. Anything else is none. The axis follows orientation: vertical draws up and down, horizontal draws start and end, both draws all four.`,
			values: [
				`none`,
				`auto`,
				`always`,
			],
		},
		{
			name: `arrowPlacement`,
			type: `string`,
			default: `'overlay'`,
			description: `overlay sits over each scrolling edge, on a tint, and sizes nothing: content shorter than the arrow keeps its height and the arrow centres on it. edges sits beside each scrolling edge, in flow, so nothing covers the content; with arrows auto, an arrow that comes or goes changes the box's size, and a box resting at its end goes back to it. top, bottom, start or end put both arrows together as a bar on that side. Anything else is overlay.`,
			values: [
				`overlay`,
				`edges`,
				`top`,
				`bottom`,
				`start`,
				`end`,
			],
		},
		{
			name: `arrowAlign`,
			type: `string`,
			default: `''`,
			description: `start, center or end. Over or beside an edge it moves the arrow along that edge, and empty is center. In a bar it moves the pair along the bar, and empty is end. Any other word follows empty.`,
			values: [
				``,
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `step`,
			type: `string`,
			default: `'pane'`,
			description: `pane scrolls one view of the box. The first item that was not fully shown becomes the first one, so only new content comes in and nothing is skipped. item scrolls stepItems items. Any other word is pane.`,
			values: [`pane`, `item`],
		},
		{
			name: `stepItems`,
			type: `number`,
			default: `1`,
			description: `With step item, how many items one press scrolls. A press never scrolls further than one pane.`,
		},
		{
			name: `itemSelector`,
			type: `string`,
			default: `''`,
			description: `Which elements are the items a step lands on. Empty takes every slotted element, or the children of a lone slotted element. A selector keeps only the ones that match it, for a track that also holds something that is not an item.`,
		},
		{
			name: `itemSource`,
			type: `function|null`,
			default: `null`,
			description: `An owner method that answers the items, for items a selector cannot reach: the cells of rows that each hold their own shadow root. It runs as the owner, the component whose shadow root holds the area. Its answer, an array or a NodeList, takes the place of the slotted items, so itemSelector does not apply to it, and nothing is no items. Hand it over through a method that returns it, since a function in a binding runs during the render.`,
		},
		{
			name: `arrowLimit`,
			type: `string`,
			default: `''`,
			description: `Empty keeps each placement's own way: over an edge an auto arrow fades out, beside an edge it leaves its track, and in a bar, or with always, it is disabled. show stays as it is and a press does nothing. dull uses the arrow's disabled face. disable keeps its face and takes no press. hide fades out. remove leaves the DOM. Any other word follows empty. show, dull and disable keep the arrow's room, so the box never shifts.`,
			values: [
				``,
				`show`,
				`dull`,
				`disable`,
				`hide`,
				`remove`,
			],
		},
		{
			name: `arrowSize`,
			type: `string`,
			default: `'sm'`,
			description: `The arrow's size: xs, sm, md or lg. Empty is sm. Any other word is set on the arrow.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `arrowVariant`,
			type: `string`,
			default: `'ghost'`,
			description: `The arrow's paint. ghost is quiet until hover. solid fills the face. outline draws the stroke. link is the text link. Empty and icon are ghost. Any other word is set on the arrow.`,
			values: [
				`ghost`,
				`solid`,
				`outline`,
				`link`,
			],
		},
		{
			name: `arrowShape`,
			type: `string`,
			default: `'circle'`,
			description: `circle is the round disc. rounded is the mid radius. square has sharp corners. open has no disc and no frost, and the chevron casts a shadow. Anything else is circle. circle and open use the round button face.`,
			values: [
				`circle`,
				`rounded`,
				`square`,
				`open`,
			],
		},
		{
			name: `arrowLabels`,
			type: `object`,
			default: `{}`,
			description: `The arrows' names and hover text: { up, down, start, end }. A missing one keeps its default: Scroll up, Scroll down, Scroll back, Scroll forward.`,
			fields: [
				{
					name: `up`,
					type: `string`,
					optional: true,
					description: `The name of the arrow that scrolls up. Empty keeps Scroll up.`,
				},
				{
					name: `down`,
					type: `string`,
					optional: true,
					description: `The name of the arrow that scrolls down. Empty keeps Scroll down.`,
				},
				{
					name: `start`,
					type: `string`,
					optional: true,
					description: `The name of the arrow that scrolls back. Empty keeps Scroll back.`,
				},
				{
					name: `end`,
					type: `string`,
					optional: true,
					description: `The name of the arrow that scrolls forward. Empty keeps Scroll forward.`,
				},
			],
		},
		{
			name: `reportEdges`,
			type: `boolean`,
			default: `false`,
			description: `Report which edges can still scroll with no arrows drawn, for an owner that places its own. The host carries data-can-scroll and sends scroll-area:edges, as it does with arrows on.`,
		},
		{
			name: `arrowsBeside`,
			type: `boolean`,
			default: `false`,
			description: `The owner's own arrows sit beside the box and come and go with its edges, so each one changes the box's size. A box resting at its end stays there through that change. A scroll aimed from code reports its edges where it lands, not where it passes. A fixed ui-tabs strip sets this.`,
		},
		{
			name: `stickEnd`,
			type: `boolean`,
			default: `false`,
			description: `Keep the block end in view while the reader is there: a new row, or a last row that grows, is followed. Scrolling away lets go, and coming back within 48px of the end takes it again. Block axis only; a horizontal area ignores it.`,
		},
		{
			name: `edgeMarks`,
			type: `boolean`,
			default: `false`,
			description: `Mark the outermost items drawn whole: data-edge-start on the first and data-edge-end on the last, on the axis that scrolls. For a strip of joined items that rounds only its outer corners. An edge where an item is cut has no mark.`,
		},
		{
			name: `grabPan`,
			type: `boolean`,
			default: `false`,
			description: `Drag the content to scroll it, with the left or the middle mouse button. A press that starts on a link, a button, a field or one of the controls listed under Pan is left to it, and a touch is left to the browser. Only the axis the box scrolls moves. Dragging over text inside pans, so that text is no longer selected by a drag.`,
		},
		{
			name: `edgePan`,
			type: `boolean|number`,
			default: `false`,
			description: `Scroll while the pointer rests near an edge the box can still scroll toward, with no press, faster the nearer the edge. true reads a band 40px deep at each end; a number is the band in pixels. Only the axis the box scrolls moves.`,
		},
		{
			name: `scrollChain`,
			type: `boolean`,
			default: `false`,
			description: `At either end of the block axis the wheel goes on to the page, as it does over a box with nothing to scroll, for an area that sits in a page rather than a panel. It marks the scrolling box data-scroll-chain, the core wheel hand-off. false keeps the wheel while the box overflows.`,
		},
		{
			name: `tabStop`,
			type: `boolean`,
			default: `true`,
			description: `true leaves the scrolling box to the browser, so a box with nothing focusable inside is a Tab stop and the keys can scroll it. false keeps it out of the Tab order, for a box inside a control that is the Tab stop itself. A wheel, a finger and script still scroll it.`,
		},
		{
			name: `synthetic`,
			type: `boolean`,
			default: `false`,
			description: `Scroll the box in script: the axis it scrolls clips and the content moves by translate, so no scrollbar of the device shows and the other axis stays visible, and a lift, a glow or a shadow that reaches past the box is never cut. The box draws a thin rail of its own instead (scrollbar none draws none, and scrollbar rail draws that same rail while the platform scrolls the box). It has no edge fade, and is a Tab stop while it overflows unless tabStop is false. See Synthetic.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `The scrolling content.`,
			sample: `<ui-text .state.text=\${'Line one of the note.'}></ui-text><ui-text .state.text=\${'Line two of the note.'}></ui-text><ui-text .state.text=\${'Line three of the note.'}></ui-text><ui-text .state.text=\${'Line four of the note.'}></ui-text><ui-text .state.text=\${'Line five of the note.'}></ui-text><ui-text .state.text=\${'Line six of the note.'}></ui-text><ui-text .state.text=\${'Line seven of the note.'}></ui-text><ui-text .state.text=\${'Line eight of the note.'}></ui-text><ui-text .state.text=\${'Line nine of the note.'}></ui-text><ui-text .state.text=\${'Line ten of the note.'}></ui-text><ui-text .state.text=\${'Line eleven of the note.'}></ui-text><ui-text .state.text=\${'Line twelve of the note.'}></ui-text>`,
		},
	],
	cssVars: [
		{
			name: `--scroll-area-arrow-disc`,
			default: `the panel colour at 72%`,
			description: `The tint behind an arrow that sits over an edge, so it reads on any content. An owner on a ground of its own, such as a dark scrim, sets it to suit that ground. The chevron takes the text colour.`,
		},
		{
			name: `--scroll-area-arrow-radius`,
			default: `50%`,
			description: `The corner of an arrow's disc and of the button face in it. rounded sets the mid radius. square sets 0.`,
		},
		{
			name: `--scroll-fade-ramp`,
			default: `4rem`,
			description: `With adaptiveFade, the scroll distance over which an edge's fade goes from none to full.`,
		},
		{
			name: `--scroll-area-shadow-color`,
			default: `a cool ink at 22% on light, black at 55% on dark`,
			description: `With shadow, the tone of a shade at its edge. It eases out to clear across the shade.`,
		},
		{
			name: `--scroll-area-shadow-size`,
			default: `1.5rem`,
			description: `With shadow, how far a shade reaches in from its edge.`,
		},
		{
			name: `--scroll-area-shadow-inset-block`,
			default: `0`,
			description: `With shadow, how far in from the box's block start and end the shades lie, one or two lengths. ui-metro sets its stage's room, so the shades span the band its tiles fill.`,
		},
		{
			name: `--scroll-area-shadow-inset-inline`,
			default: `0`,
			description: `With shadow, how far in from the box's inline start and end the shades lie, one or two lengths. ui-metro sets the room the page's chrome covers.`,
		},
		{
			name: `--scroll-area-clip-margin`,
			default: `0px`,
			description: `With synthetic, how far past the box's scrolling edges its content still shows before it is cut.`,
		},
		{
			name: `--scroll-area-rail-inset`,
			default: `var(--space-2)`,
			description: `With synthetic, how far in from the box's ends its rail starts and stops. ui-metro sets its stage's room, so the rail runs under the tiles.`,
		},
		{
			name: `--scroll-area-rail-lift`,
			default: `0px`,
			description: `How far the rail stands off the scrolling edge: the inline rail's inset-block-end and the block rail's inset-inline-end. 0 sits it on the edge. A box whose foot keeps room its content's shadows paint in sets it to that room.`,
		},
		{
			name: `--scroll-area-rail-size`,
			default: `0.3125rem`,
			description: `With synthetic, how thick the rail's thumb is.`,
		},
		{
			name: `--scroll-area-rail-hit`,
			default: `0.75rem`,
			description: `With synthetic, how deep the band is that a pointer finds the rail in, along the box's edge.`,
		},
		{
			name: `--scroll-area-thumb-color`,
			default: `the muted text colour at 55%`,
			description: `With synthetic, the thumb's colour. --scroll-area-thumb-hover is its colour while the pointer is on the rail or holds it.`,
		},
		{
			name: `--scroll-area-scroll-padding-inline`,
			default: `0px`,
			description: `Room kept clear at the inline start and end when something scrolls into view: a focused item, a step, scrollToItem. One length, added to the padding of each inline side. Set it on the ui-scroll-area itself.`,
		},
		{
			name: `--scroll-area-scroll-padding-block`,
			default: `0px`,
			description: `The same room at the block start and end, added to the padding of each block side. scrollPaddingStart overrides the block start.`,
		},
		{
			name: `--scroll-area-overflow`,
			default: `auto`,
			description: `How the axis that scrolls overflows. hidden is a box only its own controls scroll: an arrow, a step from code, the keyboard. scroll keeps the scrollbar's box. The other axis stays hidden. Set it on the ui-scroll-area itself.`,
		},
		{
			name: `--scroll-area-arrow-inset`,
			default: `var(--space-2)`,
			description: `With arrowPlacement overlay, the room between an arrow and the edge it sits on.`,
		},
		{
			name: `--scroll-area-arrow-room`,
			default: `the arrow's box plus twice --scroll-area-arrow-inset`,
			description: `Read only: the room an arrow over an edge covers. The box is the icon button's size for arrowSize, which the host names as data-arrow-size. An owner whose arrows lie over its items sets --scroll-area-scroll-padding-inline (or -block) to it, so a step or an item brought into view lands clear of the arrow. An inset written as 0 still adds up.`,
		},
		{
			name: `--scroll-area-arrow-gap`,
			default: `var(--space-2)`,
			description: `With the arrows beside the box (edges, or a bar), the room between them and the box.`,
		},
		{
			name: `--arrow-button-disc`,
			default: `a tint of --background-panel when overlay`,
			description: `The fill behind each arrow, a ui-arrow-button token. Over the content it is a panel tint so the chevron reads on anything.`,
		},
	],
	events: [
		{
			name: `scroll-area:edges`,
		},
	],
	methods: [
		{
			name: `noteMotion`,
			params: [
				{
					name: `animations`,
					type: `Array<Animation>|null`,
					optional: true,
					description: `Motions to wait on. Empty waits on none.`,
				},
			],
			description: `Hold the next edge read until these motions finish. A fold passes the animations it just started, including ones inside a lane shadow.`,
		},
		{
			name: `settleAfterMotion`,
			description: `Read the edges once the motion is gone. A reader who was already at the end stays there.`,
		},
		{
			name: `stepBy`,
			params: [
				{
					name: `direction`,
					type: `number`,
					description: `Positive toward the end.`,
				},
				{
					name: `axis`,
					type: `string`,
					optional: true,
					description: `inline or block. Empty is the axis that scrolls.`,
				},
				{
					name: `pressed`,
					type: `boolean`,
					optional: true,
					description: `True when an arrow made the step and has answered it.`,
				},
			],
			description: `Scroll one step, as an arrow press does: a pane, or stepItems items. The arrow that points that way answers a step no press made.`,
		},
		{
			name: `scrollToEnd`,
			description: `Jump to the end of the axis that scrolls. With stickEnd it also takes the end back, so what arrives next is followed. The jump is never eased.`,
		},
		{
			name: `stillAligned`,
			params: [
				{
					name: `axis`,
					type: `string`,
					optional: true,
					description: `inline or block. Empty is the axis that scrolls.`,
				},
			],
			returns: `boolean`,
			description: `Whether the box still rests where scrollToItem last put it. An owner realigns after a resize only while this holds.`,
		},
		{
			name: `scrollingElement`,
			returns: `HTMLElement|null`,
			description: `The box that scrolls, inside the area. Null before the first render. Slotted content is not its descendant, so an owner takes the box from here.`,
		},
		{
			name: `scrollToItem`,
			params: [
				{
					name: `element`,
					type: `Element`,
					description: `An item, or anything inside the box.`,
				},
				{
					name: `align`,
					type: `string`,
					optional: true,
					description: `nearest, move only when clipped, or center.`,
				},
				{
					name: `behavior`,
					type: `string`,
					optional: true,
					description: `smooth or instant.`,
				},
				{
					name: `axis`,
					type: `string`,
					optional: true,
					description: `inline or block. Empty is the axis that scrolls.`,
				},
			],
			description: `Bring one element into view. The first item rests at the start and the last at the end.`,
		},
		{
			name: `scrollToSpan`,
			params: [
				{
					name: `start`,
					type: `number`,
					description: `Offset from the start of the content, in pixels.`,
				},
				{
					name: `size`,
					type: `number`,
					description: `Length along the axis, in pixels.`,
				},
				{
					name: `align`,
					type: `string`,
					optional: true,
					description: `nearest, move only when clipped, or center.`,
				},
				{
					name: `behavior`,
					type: `string`,
					optional: true,
					description: `smooth or instant.`,
				},
				{
					name: `axis`,
					type: `string`,
					optional: true,
					description: `inline or block. Empty is the axis that scrolls.`,
				},
			],
			description: `Bring a stretch of the content into view by where its owner laid it out.`,
		},
		{
			name: `scrollToBox`,
			params: [
				{
					name: `box`,
					type: `object`,
					description: `The stretch on each axis. inline and block are each start and size, in pixels. An axis left out does not move.`,
				},
				{
					name: `align`,
					type: `string`,
					optional: true,
					description: `nearest, move only when clipped, or center.`,
				},
				{
					name: `behavior`,
					type: `string`,
					optional: true,
					description: `smooth or instant.`,
				},
			],
			description: `Bring a box of the content into view on both axes at once. It is one platform scroll.`,
		},
	],
	sections: [
		{
			title: `Arrows`,
			body: `arrows adds ui-arrow-button controls that scroll the box, for a pane with no wheel in reach. They follow orientation: up and down, start and end, or all four. auto shows them only while there is somewhere to scroll; always keeps them and disables the one at an end. With arrows none (the default) the component draws no arrow and attaches no listener, so a plain scroll area costs what it did before.

A press scrolls smoothly, or at once under reduced motion. When an arrow reaches its edge while it holds focus, focus moves to the arrow that scrolls back. start and end follow the writing direction.`,
		},
		{
			title: `Placement`,
			body: `overlay puts each arrow over the edge it scrolls toward, on a panel tint. An overlay arrow sizes nothing: content shorter than the arrow keeps its height and the arrow centres on it. A reached edge fades that arrow out, and the arrow scales down as it fades and back up as it returns. A box with nothing to scroll is not pinned to its end, so content that lays out after the first read is not thrown there. edges puts each arrow beside that edge in a track of its own, so nothing covers the content; with arrows auto a reached edge drops its arrow and its track, so the content sits flush against that edge with no gutter. arrowsBeside is the same end-holding for an owner's own arrows beside the box: a fixed ui-tabs strip sets it, and a scroll aimed from code reports its edges where it lands. top, bottom, start and end put the arrows together as one bar on that side, a group named Scroll: top and bottom lay the pair in a row, start and end stack it. In a bar an arrow at its end stays, disabled, and auto leaves the whole bar out while nothing overflows.

arrowAlign moves an overlay or edges arrow along its edge, and a bar's pair along the bar.

Tab reaches the arrows in the order they read. Over or beside an edge, the arrow that scrolls back comes first, then the content, then the arrow that scrolls on. A bar keeps its arrows together: before the content when it is on top or at the start, after it when it is at the bottom or the end.`,
		},
		{
			title: `Pane or item`,
			body: `step pane scrolls one view of the box. It does not scroll by the box's exact size: the first item that was not fully shown becomes the first one in view, so a card cut in half by the edge is whole after the press, only new content comes in, and nothing is skipped. Going back, the view ends on the last item that was not fully shown. With no items to land on (plain text) a pane is exactly one view.

step item scrolls by item starts, stepItems at a time, and never further than one pane.

The items are the slotted elements. When one element is slotted (a track holding the cards), its children are the items. Make the track position: relative so items are read from layout offsets, which a lifted or scaled item does not move. itemSelector keeps only the children that match, for a track that also holds something else, such as a moving marker. An element that draws no box is not an item.

Items a selector cannot reach, such as the cells of rows that each keep their own shadow root, come from itemSource: an owner method that answers them, which the area runs as the owner. Its answer takes the place of the slotted items. Cells that start together, one column across the rows, are one stop. ui-task-board answers its lanes this way, so a board of swimlane rows pages lane by lane like a single row.`,
		},
		{
			title: `Flush, and padding`,
			body: `The content sits flush against the box: the area keeps no room of its own. The adaptive fade (adaptiveFade, on by default) is off at the edge the box rests on and on a box that does not overflow, so nothing covers the first or the last item at rest. While you scroll, items pass under the fade, which is what shows there is more.

padding gives room inside the scrolling box where it is wanted: a scroll area in a modal, a list whose rows should not touch the edge. It reads like the CSS shorthand: 'md' every side, 'sm md' block and inline, 'sm md lg' block start, inline and block end, 'sm md lg xl' top, right, bottom and left. Each value is a space token (none, 2xs, xs, sm, md, base, lg, xl) or a CSS length. The room is the content box's own padding, so it scrolls with the content, and a step or a focused item lands clear of it, because each side's padding adds to the scroll padding of that side.

A horizontal strip that fades, or one that is padded, lays its content out at the content's own width, never narrower than the view, so it scrolls sideways and the inline-end room comes after the last item whatever the track is.

With adaptiveFade false the fade stays on at rest and covers the first and the last item, unless padding gives them room. An engine without scroll timelines reads the edges instead, so a reached edge still clears its fade.`,
		},
		{
			title: `Edge shadows`,
			body: `shadow marks the ends with a shade instead of a fade. A soft shade, dark at the edge and easing out to clear over --scroll-area-shadow-size, lies over each end of the axis the box scrolls that the option names: both, start or end. It shows while there is more to scroll that way and eases away once that end is reached, so a box that does not overflow shows none. The area reads its edges for it, so the host carries data-can-scroll and sends scroll-area:edges, as it does with arrows on.

The shades are one layer over the scrolling box, never a mask. A mask on the box would stop glass inside it from frosting what lies behind the area, and in a synthetic box it would cut the lift and the glow that reach past the box, so a box of glass tiles or a synthetic one shades its ends where it cannot fade them. The layer takes no pointer and no reader, and the arrows and a synthetic rail lie over it. With arrows the layer takes the scrolling box's own cell of the frame, beside the arrows' tracks.

A box with shadows draws no edge fade, so each end is marked once. --scroll-area-shadow-color sets the tone. --scroll-area-shadow-inset-block and --scroll-area-shadow-inset-inline move the shades in from the box's sides: ui-metro keeps them to the band its tiles fill and clear of the page's chrome. Set all four on the ui-scroll-area itself. Each area resets them, so an area nested in the content, such as a tile's list inside a hub's stage, takes none from its parent.`,
		},
		{
			title: `Room at the edge`,
			body: `A padded track rests with its first item clear of the edge, and a step would otherwise land the next one flush against it. --scroll-area-scroll-padding-inline and --scroll-area-scroll-padding-block are the scrolling box's scroll-padding: every step and scrollToItem lands an item that far inside the edge, and a focused item scrolls in to the same place. Give them the track's own padding. The first item still rests at the very start and the last at the very end.

What sits inside that room does not count as shown: an item flush with the edge leads the next pane. That is what a header laid over the content needs, and scrollPaddingStart is the same room at the block start.

Set the two properties on the ui-scroll-area itself. They are reset on each scroll area, so one nested in the content takes none from its parent.`,
		},
		{
			title: `Methods and edges`,
			body: `stepBy(direction, axis) scrolls one step as a press does; direction is positive toward the end, and axis is inline or block (empty is the axis that scrolls). The arrow that points that way answers it. scrollToEdge(direction, axis, behavior) goes to an end. scrollToEnd() jumps to the end of the axis that scrolls, at once. scrollToItem(element, align, behavior, axis) brings an element into view: nearest moves only when it is clipped, center puts it in the middle, and the first and last items rest at the very start and end. scrollToSpan(start, size, align, behavior, axis) does the same for a stretch its owner laid out, given in pixels from the start of the content: an item that moves by its transform measures where it is in its glide, so its owner passes where it rests. ui-org-chart opens a wide tree on its root this way. scrollToBox({ inline, block }, align, behavior) brings a box into view on both axes in one scroll, each axis a { start, size } stretch in the same pixels. Two scrollToSpan calls in a row would not do: a smooth scroll ends the one in flight on the same box, so the first axis would stop where it was. An axis the box leaves out does not move, and scrollToSpan is the one-axis case. ui-org-chart brings in the branch an expand draws this way. stillAligned(axis) is true while the box still rests where scrollToItem last put it: an owner that keeps one item in view realigns after a resize only then, so a reader who scrolled away is left where they are. These work with arrows off.

scrollingElement() answers the box that scrolls inside the area, or null before the first render. Content slotted into the area is not that box's descendant, so a walk up from the content never meets it: an owner whose drag edge-scrolls the area, or whose pan moves it, takes the box from here. ui-task-board scrolls its lanes under a dragged card and places a dragged lane against it, and ui-metro hands it to a dragged tile's edge scroll.

With arrows on, shadow on, or reportEdges true, the host carries data-can-scroll, a list of the edges that can still scroll (inline-start, inline-end, block-start, block-end; absent when none can), and sends scroll-area:edges { canScrollInlineStart, canScrollInlineEnd, canScrollBlockStart, canScrollBlockEnd } when that changes. An owner that draws its own arrows elsewhere sets reportEdges, reads those, and calls stepBy. ui-tabs is that owner: its strip is the track, its outline sits on the ui-scroll-area host, which does not scroll, and its two arrows sit beside that outline.

scroll-area:edges does not bubble, as scroll and resize do not: listen on the ui-scroll-area itself. An owner that embeds one never passes its report on by accident.`,
		},
		{
			title: `Edge marks`,
			body: `edgeMarks is for a strip of joined items: cells with no gap between them, where only the two outer corners are round. As the strip scrolls, the outer cell changes, so the rounding has to follow it. The area marks the first item drawn whole with data-edge-start and the last with data-edge-end, and your sheet rounds those.

An edge where an item is cut has no mark: the cut item is the one at that edge, and it runs on past it. The items are the ones a step lands on, so itemSelector and itemSource apply. With orientation both, the marks follow the block axis.

The marks are read with the edges: once a frame while the box scrolls, and when the box or what is slotted changes size. During an eased scroll they are read at the place the scroll will rest. An owner whose items change size inside a track that keeps its own size calls syncStripEdges() to have them read again. Turning edgeMarks off removes both marks.`,
		},
		{
			title: `Following the end`,
			body: `stickEnd is for content that arrives at the end: a chat thread, a log, a streamed reply. The box starts at its end. While the reader is there, whatever makes the content taller is followed: a new row, a last row that grows, a narrower box that wraps its lines. Nothing has to tell the area that content arrived; it watches the size of the box and of what is slotted.

Scrolling away lets go, so reading back is never interrupted. Scrolling back to within 48px of the end takes it again. scrollToEnd() does the same from a control of your own: it jumps to the end and follows from there. The jump is never eased.

Only the reader's own scrolling lets go. Content that grows, a box that resizes and a slot that changes never do.

It follows the block end. A horizontal area ignores it. An area that follows its end listens to its scrolling box, so it also carries data-can-scroll and sends scroll-area:edges, as it does with arrows on. The mechanic is the core StickToBottom (docs/library/dom/stick-to-bottom.md). ui-message-scroller is this option around a list of ui-message rows.`,
		},
		{
			title: `Synthetic`,
			body: `synthetic scrolls the box in script (core/dom/syntheticScroll.js) instead of leaving it to the browser. The axis the box scrolls clips and the content moves by translate; the other axis stays visible, so a lift, a glow or a shadow that reaches past the box is never cut, and --scroll-area-clip-margin lets the clip reach further. No scrollbar of the device shows. A thin rail of the box's own lies over its scrolling edge: it shows while the box scrolls and while the pointer is on it, then fades. scrollbar rail draws that same rail over a box the platform scrolls, and --scroll-area-rail-lift stands it off the edge. Drag its thumb to scroll, or press the rail beside the thumb to step a pane that way. A device with no hover keeps the rail as a mark only.

The box keeps its scroll API, so the arrows, stickEnd, edgeMarks, grabPan and edgePan work as they do on a native box. The wheel eases and keeps the scrolling axis even at its ends, so the page never swipes back; a wheel at an end is first left to a listener further out, such as ui-metro's pivot swipe. A wheel across the box is the page's, and scrollChain passes the block axis on at its ends. A finger drags and throws the content. While the box itself has focus the arrows, Page Up, Page Down, Home, End and space scroll it, and focus the keys move onto something scrolled away is brought into view. With tabStop the box is a Tab stop while it overflows. There is no edge fade: a mask would cut what reaches past the box. shadow shades its ends instead.`,
		},
		{
			title: `Pan`,
			body: `grabPan lets a mouse drag the content. Press on it with the left or the middle button and move: the box follows the pointer, and the cursor is a grabbing hand while it does. A press that moves no more than 6px is a click, and it goes to what was clicked. Letting go after a drag is not a click on what the pointer ends over, inside the box or outside it.

A press that starts on a link, a button, a field, or one of ui-button, ui-icon-button, ui-select, ui-menu, ui-chip, ui-badge, ui-multi-select, ui-avatar and ui-avatar-group is left to that control. Anything else inside pans when it is dragged and still clicks when it is tapped. A touch is left to the browser, which already pans the box.

It suits a strip of cards or media. Selection is locked while the press is down, so text inside can no longer be selected by dragging over it: leave grabPan off around prose.

edgePan scrolls the box while the pointer rests near an edge it can still scroll toward, with no press. The speed rises from nothing at the inner side of the band to 800px a second at the edge. true reads a band 40px deep at each end, and a number is the band in pixels. Back in the middle, or off the box, it stops. It is not slowed under reduced motion: it is how the box is scrolled, not decoration. An arrow laid over an edge is not part of the scrolling box, so pointing at it stops the pan, and the band beside it still pans.

Both move only the axis the box scrolls. The other axis is hidden, and script would still scroll it: a vertical area that holds something wider than itself is never moved sideways. With orientation both, both axes move. Right to left they work the same way.

They are the core grab-pan and edge-pan behaviors (docs/library/gestures/pan.md), on the scrolling box. On a scroller of your own, use the attributes.`,
		},
		{
			title: `Notes`,
			body: `The arrows are ui-arrow-button, so their motion stays inside each button's box and an arrow flush against the box never widens it. The scrolling is the core strip pager (docs/library/dom/strip-page.md). No scroll snap is set on the box: proximity snap holds a smooth scroll on a snap point.

The writing direction is read with every scroll, resize and step. A page that only flips its direction, with no content changing size, can leave the arrows as they were until the next of those: Firefox sends no scroll event when the flip resets the offset.

The box keeps the wheel on the axis it scrolls, while that axis overflows: at an end, the page does not take over. A wheel across it (down a page, over a horizontal strip) scrolls the page, and so does a wheel over a box whose content does not overflow. Containment follows the box's own scroll timelines, which are active only while an axis overflows, so no script reads a size. An engine without scroll timelines keeps the wheel on the axis the box scrolls whether or not it overflows. scrollChain hands the block wheel on at either end (docs/library/styles/scroll-fade.md, Wheel hand-off). The containment is set inside the shadow root, so a containment variable set on the host does not reach the box: use the option.`,
		},
		{
			title: `Print`,
			body: `Paper does not scroll, so the area shows all it holds. The height cap, the clip and the edge fade go, and the arrows and the rail stay on the screen. A strip lays its content out at the page's width, not the content's own, so content that can wrap does instead of running off the paper: ui-tabs wraps its tabs there. Content that sets its own width, such as a track as wide as its items, keeps it.`,
		},
		{
			title: `Thumbs rail`,
			body: `A thumbs rail (ui-gallery, ui-media-lightbox) is horizontal, maxHeight '', fade none, arrows auto, scrollbar none, a position: relative track with inline-size: max-content and min-inline-size: 100%, and scrollToItem(row, 'nearest') when the selection moves. A layout that must not scroll (a grid in the page flow) keeps its track outside the scroll area: ui-gallery's grid is ui-image-list in the frame, not inside the rail. Pass a consumer's options through as one state object. ui-dialog does that: .state=\${this.bodyScroll}, and bodyScroll spreads scrollFade with the fade, maxHeight and padding the dialog adds. ui-expandable-card's manifest still names scrollFade as that object, and its class extends UIMorph and binds no scroll area.`,
		},
	],
	related: [
		`ui-arrow-button`,
		`ui-scroll-to`,
		`ui-expandable-card`,
		`ui-tabs`,
		`ui-message-scroller`,
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1fc051970fb6899cd9245bc637992d16ad476f119533c74a7488b8a27f855a03`,
			'index.css': `22a6f7fbc53145a0acce84b5e578c70129cd7d0a805a4daae871ccc51e273454`,
			'index.js': `22572085057188aab771c00005fcaad542da53927cd831c6df17b2a4042facb5`,
			'manifest.js': `080ebbe5ab1eebbf28ede5f2ae5b3928657b1317f46f3d7ada6569e86715bd83`,
		},
	},
};
export default manifest;
