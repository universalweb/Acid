/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `dock`,
	tag: `ui-dock`,
	className: `UIDock`,
	dirName: `dock`,
	version: `2.0.5`,
	description: `Icon rail. Content-sized and centred on its edge by default; stretch spans the layout track with the items still together in the centre, and fill shares the stretched rail among them. A mark tracks the active item: dot (the default), a short bar, or none. It floats over the rail's edge and takes no room. stretch moves the mark's two edges apart; slide moves it as one box. surface frosted (the default) is a see-through fill with a blur, and solid paints an opaque bar. An item with hidden set is left out of the rail.`,
	category: `base>shell>bars`,
	tags: [
		`dock`,
		`rail`,
		`navigation`,
		`indicator`,
		`frosted`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-dock
  .state.items=\${this.state.items}
  .state.activeIndex=\${this.state.active}
  @dock:select=\${this.handleDockSelect}></ui-dock>`,
			js: `// dock:select detail.data is id.
static state = {
  active: 'wallet',
  items: [
    {
      id: 'wallet',
      icon: 'wallet',
      tooltip: 'Wallet',
    },
    {
      id: 'explore',
      icon: 'compass',
      tooltip: 'Explore',
    },
  ],
};
handleDockSelect(domEvent) {
  this.state.active = domEvent.detail.data.id;
}`,
		},
		{
			title: `Indicator`,
			html: `<ui-dock
  .state.items=\${this.state.items}
  .state.activeIndex=\${this.state.active}
  .state.indicator=\${'bar'}
  .state.orientation=\${'horizontal'}
  @dock:select=\${this.handleDockSelect}></ui-dock>`,
			js: `// dock:select detail.data is id.
static state = {
  active: 'wallet',
  items: [
    {
      id: 'wallet',
      icon: 'wallet',
      tooltip: 'Wallet',
    },
    {
      id: 'explore',
      icon: 'compass',
      tooltip: 'Explore',
    },
  ],
};
handleDockSelect(domEvent) {
  this.state.active = domEvent.detail.data.id;
}`,
		},
		{
			title: `Solid`,
			html: `<ui-dock
  .state.items=\${this.state.items}
  .state.activeIndex=\${this.state.active}
  .state.surface=\${'solid'}
  .state.orientation=\${'horizontal'}
  @dock:select=\${this.handleDockSelect}></ui-dock>`,
			js: `// dock:select detail.data is id.
static state = {
  active: 'wallet',
  items: [
    {
      id: 'wallet',
      icon: 'wallet',
      tooltip: 'Wallet',
    },
    {
      id: 'explore',
      icon: 'compass',
      tooltip: 'Explore',
    },
  ],
};
handleDockSelect(domEvent) {
  this.state.active = domEvent.detail.data.id;
}`,
		},
		{
			title: `Stretch + fill`,
			html: `<ui-dock
  .state.items=\${this.state.items}
  .state.activeIndex=\${this.state.active}
  .state.stretch=\${true}
  .state.fill=\${true}
  .state.orientation=\${'horizontal'}
  @dock:select=\${this.handleDockSelect}></ui-dock>`,
			js: `// dock:select detail.data is id.
static state = {
  active: 'wallet',
  items: [
    {
      id: 'wallet',
      icon: 'wallet',
      tooltip: 'Wallet',
    },
    {
      id: 'explore',
      icon: 'compass',
      tooltip: 'Explore',
    },
  ],
};
handleDockSelect(domEvent) {
  this.state.active = domEvent.detail.data.id;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Rail buttons. Each is a ui-dock-icon-button: { id, icon, tooltip?, href? }. An item with hidden set is omitted. Rows are keyed by id, so hiding one does not hand its button to the next item. active is painted by the dock, not stored on the item.`,
			sample: [
				{
					id: `wallet`,
					icon: `wallet`,
					tooltip: `Wallet`,
				},
				{
					id: `explore`,
					icon: `compass`,
					tooltip: `Explore`,
				},
				{
					id: `accounts`,
					icon: `users`,
					tooltip: `Accounts`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The button. The rail is keyed by it, and it is the active index.`,
				},
				{
					name: `icon`,
					type: `string`,
					description: `The glyph.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `The hover text.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The button is a link.`,
				},
				{
					name: `hidden`,
					type: `boolean`,
					optional: true,
					description: `True leaves the item out of the rail.`,
				},
			],
		},
		{
			name: `activeIndex`,
			type: `string`,
			default: `''`,
			description: `Id of the active item. A dock:select writes it. A consumer can set it. The mark follows it, and that row receives active.`,
			sample: `wallet`,
		},
		{
			name: `indicator`,
			type: `string`,
			default: `'dot'`,
			description: `dot is a circle, bar is a short rule, none draws no mark. Reflects as data-indicator. Empty is dot. Any other word is dot.`,
			values: [
				`dot`,
				`bar`,
				`none`,
			],
		},
		{
			name: `indicatorMotion`,
			type: `string`,
			default: `'stretch'`,
			description: `stretch moves the mark's two edges on separate clocks. slide moves it as one box. Reflects as data-indicator-motion. Empty is stretch. Any other word is stretch.`,
			values: [`stretch`, `slide`],
		},
		{
			name: `stretch`,
			type: `boolean`,
			default: `false`,
			description: `When true, the host spans the layout edge (full width on a horizontal rail, full height on a vertical rail), with the items together in the centre, and its corners are square on either surface, since it meets the layout edge to edge. Default is content-sized, centred and rounded. Reflects as data-stretch.`,
		},
		{
			name: `fill`,
			type: `boolean`,
			default: `false`,
			description: `On a stretched rail, true shares the rail's whole length evenly among the items, like a mobile tab bar; false keeps them together in the centre, like the macOS dock. Reflects as data-fill.`,
		},
		{
			name: `surface`,
			type: `string`,
			default: `'frosted'`,
			description: `frosted is a see-through fill with a blur. solid paints an opaque bar. Empty is frosted. Any other word is frosted. Reflects as data-surface.`,
			values: [`frosted`, `solid`],
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'vertical'`,
			description: `Large-viewport axis. horizontal or vertical. Empty is vertical. Any other word is vertical. Mobile width buckets collapse any rail to horizontal.`,
			values: [`vertical`, `horizontal`],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--dock-indicator-size`,
			default: `0.3125rem`,
			description: `Dot diameter. Bar mode does not read it.`,
		},
		{
			name: `--dock-indicator-length`,
			default: `1.25rem`,
			description: `Bar length along the rail. Dot mode does not read it.`,
		},
		{
			name: `--dock-indicator-thickness`,
			default: `0.1875rem`,
			description: `Bar thickness across the rail. The light theme sets 2px.`,
		},
		{
			name: `--dock-background`,
			default: `var(--topbar-bg)`,
			description: `The frosted fill. A theme or a design sets it.`,
		},
		{
			name: `--dock-backdrop-filter`,
			default: `var(--popup-glass-blur)`,
			description: `The frosted blur. solid and reduced transparency turn it off.`,
		},
		{
			name: `--dock-solid-background`,
			default: `var(--background-panel)`,
			description: `The opaque fill for surface solid, and for reduced transparency.`,
		},
		{
			name: `--dock-indicator-inset`,
			default: `var(--space-1)`,
			description: `How far the mark floats in from the rail's screen-edge side. The mark takes no band. A horizontal rail sets --space-3: the mark rides over the active item, inside its face under the glyph.`,
		},
	],
	events: [
		{
			name: `dock:select`,
			data: {
				id: `string`,
			},
		},
	],
	sections: [
		{
			title: `Sizing`,
			body: `Default: \`fit-content\` on both axes, \`justify-self\`/\`align-self: center\` so the rail sits on the icon cluster and centres along its app-layout track. Opt-in \`state.stretch\` reflects \`data-stretch\` and stretches the host along that edge with square corners, frosted or solid; the items stay together in the centre of it, and \`state.fill\` shares the edge among them instead. Both apply in either orientation, including the horizontal bar a mobile-width viewport collapses the rail to. No consumer wrapper is required.`,
		},
		{
			title: `Indicator`,
			body: `The mark floats at \`--dock-indicator-inset\` on the screen-edge side of the rail and is centred on the active item. It takes no band, so the rail's padding does not grow for it. A horizontal rail floats it over the active item, inside the item's face under the glyph, so the rail stands as thin as a vertical one. \`indicator\` is \`dot\` (the default), \`bar\`, or \`none\`. \`indicatorMotion\` is \`stretch\` (the default) or \`slide\`. stretch places the mark by both edges, and the edge it travels toward leads. slide moves a mark of fixed length on translate, centred on the item. none draws no mark. Both reflect on the host.`,
		},
	],
	related: [
		`ui-dock-icon-button`,
		`ui-app-layout`,
		`ui-region-bar`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `36c6e2f5034b883a8c4ba187afbe58ec25445ba7320d9032133384ca4a6e12f5`,
			'index.css': `253a6b8eacf86421f54612e516a78b4ff48fc8688719302f7986ce75a44ddb96`,
			'index.js': `124aa4b335921b6b1b25598004e2b9cd6ccf9de8bbdbd20ad7eac71a76c6230e`,
			'manifest.js': `b758d7f020e22da28cca956115ab6f599f26e765c6ae8fa36ea822f61acd17c6`,
		},
	},
};
export default manifest;
