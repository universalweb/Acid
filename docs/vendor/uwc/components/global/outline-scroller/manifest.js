/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `outline-scroller`,
	tag: `ui-outline-scroller`,
	className: `UIOutlineScroller`,
	dirName: `outline-scroller`,
	version: `1.4.4`,
	description: `Sticky section nav with scroll-spy. Sections come from items[] or are discovered under target. The active section is the last one whose heading has reached the reading line, read from live positions on a passive, frame-coalesced scroll listener (intersection crossings also trigger). At the end of a scrollable range the last section wins. A click pins that id through the programmatic scroll; the next scroll on the root, or a wheel, touch, or key during the flight, hands the spy back. One bar on the rail marks the section: it rests on the active row and travels to the next row, in step with the scroll, over the last stretch before that section takes over. The rail sits in a ui-scroll-area bound to the room below its top, so a rail taller than the view scrolls and keeps the active row in view. With fewer than two sections no rail is drawn. \`rail\` false keeps the body and drops the rail and the scroll spy, for a page that shows its outline elsewhere, and the host shows \`data-no-rail\` then too. Nav items animate in via animate-on-scroll.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-outline-scroller
  .state.items=\${this.state.items}
  @outline-scroller:change=\${this.handleSection}>
  <article>
    <h2 id="intro">Intro</h2>
    <h2 id="route">Route</h2>
  </article>
</ui-outline-scroller>`,
			js: `// outline-scroller:change detail.data is id, index, scroll.
// With no target the rail spies its own light DOM, where the article sits.
static state = {
  section: '',
  items: [
    {
      id: 'intro',
      label: 'Intro',
    },
    {
      id: 'route',
      label: 'Route',
    },
  ],
};
handleSection(domEvent) {
  this.state.section = domEvent.detail.data.id;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Nav entries { id, label, level? }. Empty discovers headings under target via selector. A list this component discovered can still grow; a list a page sets is kept.`,
			sample: [
				{
					id: `intro`,
					label: `Introduction`,
				},
				{
					id: `usage`,
					label: `Usage`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `Section id. A press scrolls to it.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The row text. Empty keeps the id.`,
				},
				{
					name: `level`,
					type: `number`,
					optional: true,
					description: `Heading depth. Empty keeps 2.`,
				},
			],
		},
		{
			name: `target`,
			type: `Element`,
			default: `null`,
			description: `Scroll-content root to observe. Null = this host's light DOM. IO root is findScrollableAncestor(target).`,
		},
		{
			name: `selector`,
			type: `string`,
			default: `'h2[id], h3[id]'`,
			description: `Discovery selector used when items is empty.`,
		},
		{
			name: `activeId`,
			type: `string`,
			default: `''`,
			description: `Currently highlighted section id. Written by the spy and by nav clicks.`,
		},
		{
			name: `position`,
			type: `string`,
			default: `'end'`,
			description: `end puts the bar on the inline start. start puts it on the inline end. Any other word is end.`,
			values: [`end`, `start`],
		},
		{
			name: `rootMargin`,
			type: `string`,
			default: `'0px 0px -55% 0px'`,
			description: `The reading pane. Its bottom edge is the reading line a heading must reach to become active: the default puts it at 45% of the scroll view. Percent or px, CSS shorthand.`,
		},
		{
			name: `animate`,
			type: `string|false`,
			default: `'animation-fade-in-up'`,
			description: `animate-on-scroll value for each nav link. false disables. Uses observeInView (not a second observer stack). prefers-reduced-motion leaves the link visible with no class.`,
		},
		{
			name: `scrollBehavior`,
			type: `string`,
			default: `'smooth'`,
			description: `smooth glides. instant jumps. Any other word glides. Reduced motion always jumps.`,
			values: [`smooth`, `instant`],
		},
		{
			name: `rail`,
			type: `boolean`,
			default: `true`,
			description: `false keeps the body and drops the rail and the scroll spy, for a page that shows its outline elsewhere, such as a layout's aside. The host shows data-no-rail then, as it already does for fewer than two sections.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Optional article body. When present the host becomes a two-column layout with a sticky nav. When empty the host is the sticky nav only (pass target for an external article).`,
		},
	],
	cssVars: [
		{
			name: `--outline-scroll-margin`,
			default: `var(--space-4, 0.75rem)`,
			description: `Stamped on each spy target as scroll-margin-block-start, so a clicked heading rests just below the top of the scrollport. 0.75rem is 12.48px at the docs root.`,
		},
		{
			name: `--outline-mark-color`,
			default: `var(--cyan, var(--teal))`,
			description: `The bar that marks the section in view.`,
		},
		{
			name: `--outline-mark-duration`,
			default: `var(--duration-fast, 0.18s)`,
			description: `How long the bar takes to ease to each new place. Reduced motion zeroes the token it reads.`,
		},
		{
			name: `--outline-rail-inset`,
			default: `var(--space-4, 0.75rem)`,
			description: `The gap a bound rail keeps between its bottom and the bottom of the scroll view.`,
		},
		{
			name: `--outline-rail-min`,
			default: `8rem`,
			description: `The least a bound rail is tall. A rail that starts just above the fold runs past it instead of shrinking to a sliver; the page scrolls it into place.`,
		},
	],
	events: [
		{
			name: `outline-scroller:change`,
			data: {
				id: `string`,
				index: `number`,
			},
		},
	],
	sections: [
		{
			title: `Scroll-spy`,
			body: `Listens for \`scroll\` on the scroll root from \`findScrollableAncestor\` (on the docs preview that root is \`main\`; \`scroll\` does not compose, so a window listener would be deaf). Intersection crossings only schedule the same pick. The pick reads live heading positions: the last heading at or above the reading line (\`rootMargin\`, default 45% of the scrollport). At the end of a scrollable range the last section wins. Observers install once per (root, selector, margin, section-ids). Deep \`item.active\` writes do not reinstall — that retriggered IO and never settled.

A nav click \`scrollIntoView\`s the section. \`scrollBehavior\` smooth glides and instant jumps; anything else glides. Reduced motion always jumps. The click pins that id. During the flight, plain \`scroll\` events belong to the flight. A wheel, touch, or key scroll releases the pin immediately. On a root that fires \`scrollend\`, that event alone ends the flight: a smooth scroll's slow tail can hold still for two frames and move again. A root without it falls back to two still frames after it has moved. The next \`scroll\` on the root then releases the pin, including a scrollbar drag. Until that scroll, a short section keeps the clicked highlight even when the reading line sits in the next section.

Each spy target is stamped with \`scroll-margin-block-start\` from \`--outline-scroll-margin\` (default \`var(--space-4, 0.75rem)\`, 12.48px at the docs root). Targets are often nested under a wrapper, so a slotted rule cannot reach them.

The margin is only the gap below the top of the scrollport. Fixed or sticky chrome over the scroll root (an app bar, a sticky section head) is the host's to declare: set \`scroll-padding-block-start\` on the scroll root to the chrome's bottom edge, and the clicked heading lands below it. The docs stage does this for its fixed app bar plus the routed category's sticky head, whose height it measures; without it the heading lands underneath.

Emits \`outline-scroller:change { id, index }\` only when the id changes.`,
		},
		{
			title: `The mark`,
			body: `One bar on the rail marks the section in view; the active row itself only takes the text colour. The bar rests on the active row. Over the last stretch of scrolling before the next section takes over (20% of the view's height, and never more than the second half of the section) it travels to that section's row in step with the scroll, eased at both ends, so it arrives as the highlight moves. Nothing has been scrolled at the top of a range, so the bar is at rest there however close the next heading is. Where the range ends before the next heading can reach the reading line, the bar travels to the last row over what is left of the range. A click sends it straight to the clicked row; the flight does not drag it.

index.js writes the bar's place as \`--outline-mark-offset\` and \`--outline-mark-scale\` on the nav, from the rows' own boxes. The scale is the row's height in pixels: the bar is one pixel tall and scales to it, so its height eases on the GPU with its offset. It writes them once per scroll frame and only when it changed; the sheet eases between places (\`--outline-mark-duration\`). The first placement lands with no transition, and the host is \`data-mark-ready\` from the next frame. A resize of the nav or of the track places it again. Under prefers-reduced-motion the bar does not travel: it is on the active row and moves with the highlight.

REJECTED: a bar that follows the scroll across the whole section (it rests between two rows most of the time and sits off the first row at the top of a page); an accent edge on each row (it can only jump).`,
		},
		{
			title: `The rail`,
			body: `The rows sit on a track inside a \`ui-scroll-area\` (adaptive fade, no scrollbar). The rail is sticky, so it can be taller than what is left of the view under it: a short window, or a long outline. index.js reads that room, from the rail's top to the bottom of the scroll view, on each frame the spy reads, and writes it on the nav as \`--outline-rail-room\`, only when it changed. The scroll area is bound to it less \`--outline-rail-inset\`, and never under \`--outline-rail-min\`. The room is read during a click's flight and when the window changes size too.

A rail that fits is not a scroller: it shows no fade, and a wheel over it scrolls the page. A rail at its bound fades the edge that has more rows, and keeps the wheel while it has somewhere to go.

When a section takes over, its row is brought into the rail (\`scrollToItem\`, nearest), clear of the fades. The track carries the rule and the mark, so both scroll with the rows.

With fewer than two sections there is nothing to move between: the host is \`data-no-rail\`, the nav is not drawn, and a body takes the whole row. \`rail\` false does the same on purpose and leaves the spy off. Setting \`rail\` true again arms the spy. At phone width (the \`data-mobile\` flag, or the xs and sm width buckets) a host with a body drops the nav the same way.`,
		},
		{
			title: `Behaviour`,
			body: `A sticky side nav that highlights the heading currently in the upper portion of the scroller.

Nav items take \`animate-on-scroll\` (default \`animation-fade-in-up\` once). \`state.animate = false\` opts out. The behavior rides observeInView — same pool as the spy, different (root, margin, threshold) key so spy and enter animation do not clobber each other.

Not implemented: nested tree widgets, hash-only navigation without a target.`,
		},
	],
	related: [`ui-scroll-area`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5e1b8737ad4ee9fbb794c3c433d88b690759a9f1271adc198da203d0ef32e2dc`,
			'index.css': `eec88a0a2fa3a802f71cc2be46799960ecfdfa1045e8e7994ab512fa51565b9c`,
			'index.js': `ba293b6c26f1c7825e64f0df391fc6e0a3e20fad6d1e49ef97507457a717598a`,
			'manifest.js': `afc7fc6f2145dca74aa10471cb53a0b8598d721d7602ac71e77248f33e28328c`,
		},
	},
};
export default manifest;
