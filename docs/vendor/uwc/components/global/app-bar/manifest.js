/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `app-bar`,
	tag: `ui-app-bar`,
	className: `UIAppBar`,
	dirName: `app-bar`,
	version: `1.4.5`,
	description: `The top bar. A fixed header with start, center, and end slots. The brand sits at the start or in the center, and folds away while it shows elsewhere. items draw icon buttons in the end, and the trailing slot comes after them. float 'items' draws no bar: each region floats as its own pill.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-app-bar .state.items=\${this.state.actions}>
  <span slot="center">Atlas</span>
</ui-app-bar>`,
			js: `static state = {
  actions: [
    {
      icon: 'search',
      tooltip: 'Search',
    },
  ],
};`,
		},
		{
			title: `Flush`,
			html: `<ui-app-bar .state.float=\${false} .state.glass=\${false}>
  <span slot="start">Atlas</span>
</ui-app-bar>`,
			js: ``,
		},
		{
			title: `Floating items`,
			html: `<ui-app-bar .state.float=\${'items'} .state.items=\${this.state.actions}>
  <span slot="start">Atlas</span>
</ui-app-bar>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `End actions. Each is an icon button: { icon, tooltip?, active?, disabled? }. An item with hidden is omitted. renderItem replaces the row component.`,
			sample: [
				{
					id: `agent`,
					icon: `bot`,
					tooltip: `Local Agent`,
				},
				{
					id: `settings`,
					icon: `settings`,
					tooltip: `Settings`,
				},
				{
					id: `sidebar`,
					icon: `panel-left`,
					tooltip: `Sidebar`,
				},
			],
			fields: [
				{
					name: `icon`,
					type: `string`,
					description: `A ui-icon name for the button.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `Hover content. It names an icon-only button.`,
				},
				{
					name: `active`,
					type: `boolean`,
					optional: true,
					description: `Paints the button as on.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `Disables the button.`,
				},
				{
					name: `hidden`,
					type: `boolean`,
					optional: true,
					description: `Omits the button.`,
				},
			],
		},
		{
			name: `renderItem`,
			type: `function|null`,
			default: `null`,
			description: `A custom element constructor for items. null draws an icon button.`,
		},
		{
			name: `float`,
			type: `boolean|'items'`,
			default: `true`,
			description: `true: inset from the edges at rest, and scrolling sets data-scrolled, which docks it flush. false: docked flush. 'items': no bar; the start, center and end regions each float as their own pill at the resting inset and never dock. An empty region shows no pill. merge molds the pills into one bar while the page is scrolled. ScrollDock's threshold is 8px, the same as scroll-report.`,
			values: [
				true,
				false,
				`items`,
			],
		},
		{
			name: `merge`,
			type: `boolean`,
			default: `true`,
			description: `float 'items' only. While the page is scrolled the pills mold into one compact bar, centred at the top, and scrolling back parts them. false keeps them apart.`,
		},
		{
			name: `contentWidth`,
			type: `string`,
			default: `'full'`,
			description: `full runs the regions the bar's width. measure holds them to the page's measured column, centred, as a ui-section does: the bar still spans the page, floating or docked, and floating items still merge. Empty is full. Any other word is full. The host mirrors it as data-content-width, and the bar publishes the measure as --app-bar-measure.`,
			values: [`full`, `measure`],
		},
		{
			name: `glass`,
			type: `boolean`,
			default: `true`,
			description: `A translucent, blurred fill on the surface that floats: the bar, or each pill under float 'items'. false paints --topbar-bg.`,
		},
		{
			name: `brandPosition`,
			type: `string`,
			default: `'start'`,
			description: `start or center. The brand slot sits in that region. In start it follows whatever the start slot holds, so a menu leads the brand. In center it leads the center slot, and the bar centres that region on the whole bar. Empty is start. Any other word is start. The host mirrors it as data-brand-position.`,
			values: [`start`, `center`],
		},
		{
			name: `data-brand-away`,
			type: `boolean`,
			default: `false`,
			description: `Presence. Set while the brand shows elsewhere, such as on a docked rail beside the bar. The bar folds its own brand away. Clearing it brings the brand back.`,
		},
	],
	slots: [
		{
			name: `start`,
			description: `Leading content.`,
		},
		{
			name: `center`,
			description: `The middle.`,
		},
		{
			name: `end`,
			description: `Trailing content, before the items.`,
		},
		{
			name: `trailing`,
			description: `The bar's last content, after the items: an account menu or an avatar.`,
		},
		{
			name: `brand`,
			description: `The wordmark. It lands in the start region or the center region, whichever brandPosition names. The other fold stays empty and hidden. An empty slot hides both folds.`,
		},
	],
	cssVars: [
		{
			name: `--top-bar-edge-inline-start`,
			default: `0px`,
			description: `Where another region's reach ends on the inline start. At rest the bar sits --top-bar-gap past it. Docked, the bar sits on it. Standalone chrome keeps 0.`,
		},
		{
			name: `--top-bar-edge-inline-end`,
			default: `0px`,
			description: `Where another region's reach ends on the inline end. At rest the bar sits --top-bar-gap past it. Docked, the bar sits on it. Standalone chrome keeps 0.`,
		},
		{
			name: `--top-bar-gap`,
			description: `:root. Floating inset. Docked chrome sets the inset to 0.`,
		},
		{
			name: `--top-bar-radius`,
			description: `:root. Resting corner radius. Docked chrome forces a square bar.`,
		},
		{
			name: `--top-bar-padding-block`,
			description: `:root. Block padding. It grows --top-bar-block-size; it is not added again on top of the border box.`,
		},
		{
			name: `--top-bar-border-width`,
			description: `:root. Border on each edge, counted inside --top-bar-block-size. The bar's border declaration reads this same token.`,
		},
		{
			name: `--top-bar-offset`,
			description: `:root. Resting offset: gap plus block size. Does not change when the bar docks.`,
		},
		{
			name: `--top-bar-offset-live`,
			description: `:root defaults to the resting offset. A docked scroll root sets it to --top-bar-block-size. Sticky chrome reads this name.`,
		},
		{
			name: `--top-bar-clearance`,
			description: `:root. Resting offset plus --space-4. Shell padding (sidebar, app-layout, stage) uses this so content keeps its breathing room.`,
		},
		{
			name: `--topbar-bg`,
			description: `The bar fill. The theme supplies it.`,
		},
		{
			name: `--topbar-border`,
			default: `var(--dark-divider)`,
			description: `The bar's border color.`,
		},
		{
			name: `--top-bar-block-size`,
			description: `Minimum block size of the bar. The theme supplies it.`,
		},
		{
			name: `--top-bar-shadow`,
			default: `0 0.75rem 2.5rem rgb(0 0 0 / 0.18), inset 0 1px 0 rgb(255 255 255 / 0.06)`,
			description: `The lift under the floating surface: the bar at rest, or each pill.`,
		},
		{
			name: `--top-bar-item-radius`,
			default: `calc(var(--top-bar-block-size) / 2)`,
			description: `Corner radius of each pill under float 'items'. The default rounds the ends fully.`,
		},
		{
			name: `--top-bar-item-padding-inline`,
			default: `var(--space-5)`,
			description: `Inline padding of the start and center pills.`,
		},
		{
			name: `--top-bar-end-padding-inline`,
			default: `var(--space-2)`,
			description: `Inline padding of the end pill. Its icon buttons already pad each glyph.`,
		},
		{
			name: `--app-bar-padding-inline`,
			default: `var(--space-6)`,
			description: `The bar's inline padding, where its regions start inside its border.`,
		},
		{
			name: `--app-bar-inset-inline-start`,
			default: `calc(var(--top-bar-edge-inline-start, 0px) + var(--top-bar-gap))`,
			description: `Published. The bar's inset from its containing block's start edge: --top-bar-gap past the edge at rest, the edge itself docked. The bar sits on it.`,
		},
		{
			name: `--app-bar-inset-inline-end`,
			default: `calc(var(--top-bar-edge-inline-end, 0px) + var(--top-bar-gap))`,
			description: `Published. The bar's inset from its containing block's end edge, as the start inset is.`,
		},
		{
			name: `--app-bar-content-inset`,
			default: `calc(var(--top-bar-border-width) + var(--app-bar-padding-inline))`,
			description: `Published. From the bar's outer edge to where its regions start. Under float 'items' each pill pads its own region, so it is --top-bar-item-padding-inline.`,
		},
		{
			name: `--app-bar-measure`,
			default: `100%`,
			description: `Published. The measure the regions keep to: 100% while they run the bar's width, --section-measure (72rem) under contentWidth measure.`,
		},
	],
	events: [],
	methods: [
		{
			name: `setScrollRoot`,
			params: [
				{
					name: `scrollRoot`,
					type: `Element|string`,
					description: `The scroller, or nearest, or global.`,
				},
			],
			returns: `void`,
			description: `Point the bar at the scroller it docks to. An element is that scroller. nearest finds one. global uses the page.`,
		},
	],
	sections: [
		{
			title: `Chrome offset`,
			body: `--top-bar-height stays the row floor. --top-bar-block-size is that floor plus padding and the border on both sides, and it is the bar's min-block-size — content may grow the box past it. --top-bar-offset is the resting gap plus that box, so the resting painted bottom is the offset. --top-bar-clearance adds --space-4 for shell padding. --top-bar-offset-live is the offset while the bar floats and the block size while data-scrolled is set, so sticky heads sit on the bar's bottom edge in either state. Docked chrome still zeroes the inset and the radius. --top-bar-edge-inline-start and --top-bar-edge-inline-end are where another region's reach ends. At rest the bar sits --top-bar-gap past that edge. Docked, it sits on the edge. The inset moves on --duration-slow and --ease-out.`,
		},
		{
			title: `ScrollDock`,
			body: `Float / dock via ScrollDock (\`state.float\` / \`state.glass\` / \`setScrollRoot\`).`,
		},
		{
			title: `Floating items`,
			body: `float 'items' keeps the bar's box and paints none of it. The start, center and end regions each become a pill --top-bar-block-size tall at --top-bar-gap, so the pills' painted bottom is --top-bar-offset and stage padding and sticky heads need no change. The pills never dock, so data-scrolled is never set and --top-bar-offset-live stays the resting offset. attachDock clears data-scrolled. With merge it still attaches a ScrollDock, and that dock writes data-merged, never data-scrolled. Without merge it attaches no dock. A stale data-scrolled would pull the pills to the edges and drop a scroll root's live offset under them, so the live offset stays the resting one. The pointer passes through the empty bar between the pills. glass frosts each pill instead of the bar. Icon buttons inside a pill stay flat: the app bar's no-wash rules still apply.`,
		},
		{
			title: `Merge`,
			body: `With float 'items' and merge, scrolling the page sets data-merged (ScrollDock, which never sets data-scrolled here). Each pill slides on translate to its measured place in one compact bar centred at the top, on --duration-slow and --ease-spring-subtle. A bridge that spans the pills unseen at rest fades in and closes with them, so the page between the pills fills as they meet, and then each pill's face dissolves into it. The merged bar takes every press between its parts. Parting, the faces return at once and the bridge thins as the pills leave. The places are measured from the pills at rest and re-measured when they resize (mergeGeometry, never set by hand). glass false fills the merged bar with --topbar-bg like the pills.`,
		},
		{
			title: `Contained contents`,
			body: `contentWidth measure puts the start, center and end regions in a ui-section with no padding of its own, so they keep to --section-measure and line up with a page whose content sits in the same column. The bar's fill, float and dock are unchanged.`,
		},
		{
			title: `Brand`,
			body: `The brand slot sits in the start or the center, and the host mirrors that as data-brand-position. In start the fold follows the start slot, so the gap to the menu sits inside the fold. In center the fold leads the center slot and the start and end regions share the rest of the bar. data-brand-away folds the brand away: it shrinks, blurs and fades toward the start, then its room folds on --duration-slow. Coming back, the room opens and the brand resolves into it on --ease-spring-subtle. A folded brand takes no focus, and a folded brand leaves no gap behind it.`,
		},
		{
			title: `Published lengths`,
			body: `The bar publishes where its regions start (--app-bar-content-inset) and the measure they keep to (--app-bar-measure), with its own insets (--app-bar-inset-inline-start, --app-bar-inset-inline-end). Custom properties inherit through a slot, so what is slotted into the bar reads them: a ui-nav-section wide panel opened from the bar starts its columns on the bar's content edge, at its measure, at every width. The bar's own inset and padding read the same lengths, so the two never drift apart.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `35bf0ad2fdc1eb9173c84f399f47cb01191cf807a0bddfdc874f027914513ff7`,
			'index.css': `6728b87fffe8060acd5a92ce3dd306603ae11e1a0babc69b83fa6d934034bb06`,
			'index.js': `9c5a2e03f90a3c57344d3a22dcd1d6bf84f37b2692e459a59f3d84be3ab14898`,
			'manifest.js': `357ee6bbd0f1a8d45dbcb4a4b4b5d23d0f30853a928fd8f3241a46cbf145ea62`,
		},
	},
};
export default manifest;
