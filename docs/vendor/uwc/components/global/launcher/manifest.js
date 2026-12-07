/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `launcher`,
	tag: `ui-launcher`,
	className: `UILauncher`,
	dirName: `launcher`,
	version: `2.0.5`,
	description: `A panel of places to go and things to make. It opens in the middle of the viewport and keeps the control center's shell: the glass, the motion, the glide pill, the arrow-key walk, focus that moves in on open and back on close, and the dismissal. A pick emits launcher:select.`,
	category: `base>overlays>system`,
	tags: [
		`navigation`,
		`launcher`,
		`destinations`,
		`overlay`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-button .state.text=\${'Open launcher'} @button:click=\${this.handleOpen}></ui-button>
<ui-launcher #launcher
  .state.heading=\${'Workspace'}
  .state.tiles=\${this.state.places}
  .state.items=\${this.state.links}
  .state.current=\${'tasks'}
  @launcher:select=\${this.handlePick}></ui-launcher>`,
			js: `// launcher:select detail.data is id, action, href, and item.
static state = {
  places: [
    { id: 'overview', label: 'Overview', icon: 'layout-dashboard', href: '/overview' },
    { id: 'tasks', label: 'Tasks', icon: 'list-checks', href: '/tasks', badge: '3' },
    { id: 'agents', label: 'Agents', icon: 'bot', description: '2 running', href: '/agents' },
  ],
  links: [
    { id: 'settings', label: 'Settings', icon: 'settings', description: 'Theme, keys and accounts', href: '/settings' },
  ],
  lastPick: '',
};
handleOpen() {
  this.refs.launcher.open();
}
handlePick(domEvent) {
  this.state.lastPick = domEvent.detail.data.id;
}`,
		},
		{
			title: `Spawn`,
			html: `<ui-button .state.text=\${'New'} @button:click=\${this.handleOpen}></ui-button>
<ui-launcher #launcher
  .state.heading=\${'Create'}
  .state.tiles=\${this.state.makers}
  .state.items=\${this.state.makerRows}
  @launcher:select=\${this.handleMake}></ui-launcher>`,
			js: `// launcher:select detail.data is id, action, href, and item. action is spawn here.
static state = {
  makers: [
    { id: 'agent', label: 'New agent', icon: 'bot' },
    { id: 'note', label: 'New note', icon: 'file-plus' },
    { id: 'window', label: 'New window', icon: 'app-window', disabled: true },
  ],
  makerRows: [
    { id: 'terminal', label: 'New terminal', icon: 'square-terminal', shortcut: ['ctrl', 't'] },
  ],
  lastMade: '',
};
handleOpen() {
  this.refs.launcher.open();
}
handleMake(domEvent) {
  this.state.lastMade = domEvent.detail.data.id;
}`,
		},
		{
			title: `Launcher`,
			html: `<ui-launcher #launcher
  .state.heading=\${'Apps'}
  .state.columns=\${3}
  .state.tiles=\${this.state.apps}
  .state.current=\${'files'}
  @launcher:select=\${this.handlePick}></ui-launcher>`,
			js: `// launcher:select detail.data is id, action, href, and item.
static state = {
  apps: [
    { id: 'mail', label: 'Mail', icon: 'mail', href: '/mail', badge: '12' },
    { id: 'files', label: 'Files', icon: 'folder', href: '/files' },
    { id: 'compose', label: 'Compose', icon: 'pen-line' },
  ],
  lastPick: '',
};
handlePick(domEvent) {
  this.state.lastPick = domEvent.detail.data.id;
}`,
		},
		{
			title: `Stays open`,
			html: `<ui-launcher #launcher
  .state.heading=\${'Create'}
  .state.tiles=\${this.state.makers}
  .state.closeOnSelect=\${false}
  @launcher:select=\${this.handleMake}></ui-launcher>`,
			js: `// launcher:select detail.data is id, action, href, and item.
static state = {
  makers: [
    { id: 'agent', label: 'New agent', icon: 'bot' },
    { id: 'note', label: 'New note', icon: 'file-plus' },
  ],
  lastMade: '',
};
handleMake(domEvent) {
  this.state.lastMade = domEvent.detail.data.id;
}`,
		},
	],
	attributes: [
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `Presence attribute. open() sets it and shows the panel. close() clears it. Opening moves focus into the panel and keeps Tab there. Closing hands focus back. The panel emits nothing when it closes.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `'Navigate'`,
			description: `The title, and the dialog name. Empty uses Navigation, the class's panelName.`,
		},
		{
			name: `tiles`,
			type: `array`,
			default: `[]`,
			description: `Places and makers in the grid. Each is { id, label, icon?, description?, href?, target?, action?, badge?, disabled?, hue?, size? }. hue is one of the thirteen Metro hue names; empty takes the tile's place. size small is one cell in the floor plan, the icon alone in a disc with the label as its tooltip; the panel variant ignores it. The panel holds each tile. Empty leaves the grid out.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The tile. The panel copies it to itemId for the tile component.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words on the tile. Small size uses them as the tooltip.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The glyph.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line under the label.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The place a navigate tile opens.`,
				},
				{
					name: `target`,
					type: `string`,
					optional: true,
					description: `The link target.`,
				},
				{
					name: `action`,
					type: `string`,
					optional: true,
					description: `navigate or spawn. Empty navigates when href is a safe link and spawns when it is not.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `A short count or word, such as 3 or New.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The tile does not answer.`,
				},
				{
					name: `hue`,
					type: `string`,
					optional: true,
					description: `A Metro hue name. Empty takes the tile place.`,
				},
				{
					name: `size`,
					type: `string`,
					optional: true,
					description: `small is the icon alone in one floor cell. The panel variant ignores it.`,
				},
			],
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Places and makers in the rows. Each is a tile plus shortcut?, ui-keyboard values. Empty leaves the rows out.`,
			sample: [
				{
					id: `boards`,
					label: `Boards`,
					icon: `layout-dashboard`,
				},
				{
					id: `files`,
					label: `Files`,
					icon: `folder`,
				},
				{
					id: `note`,
					label: `New note`,
					icon: `square-pen`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The tile. The panel copies it to itemId for the tile component.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words on the tile. Small size uses them as the tooltip.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The glyph.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line under the label.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The place a navigate tile opens.`,
				},
				{
					name: `target`,
					type: `string`,
					optional: true,
					description: `The link target.`,
				},
				{
					name: `action`,
					type: `string`,
					optional: true,
					description: `navigate or spawn. Empty navigates when href is a safe link and spawns when it is not.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `A short count or word, such as 3 or New.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The tile does not answer.`,
				},
				{
					name: `hue`,
					type: `string`,
					optional: true,
					description: `A Metro hue name. Empty takes the tile place.`,
				},
				{
					name: `size`,
					type: `string`,
					optional: true,
					description: `small is the icon alone in one floor cell. The panel variant ignores it.`,
				},
				{
					name: `shortcut`,
					type: `array`,
					optional: true,
					description: `Key tokens for ui-keyboard, such as ctrl and t. Empty leaves the hint out.`,
				},
			],
		},
		{
			name: `current`,
			type: `string`,
			default: `''`,
			description: `The id of the tile or row the reader is on. That tile wears the lit metro face (data-lit: a tint of its hue and the hue on its rim), and a Current badge. That row wears the selected fill and a Current badge. Empty marks none.`,
		},
		{
			name: `columns`,
			type: `number`,
			default: `2`,
			description: `Tile columns, from 1 to 4. A value outside that range clamps. 3 and 4 draw the compact face and widen the panel. The host carries the count as data-columns.`,
		},
		{
			name: `closeOnSelect`,
			type: `boolean`,
			default: `true`,
			description: `A pick closes the panel. False keeps it open, for making several in a row.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Extra dialog names, merged after the heading.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The dialog name. It replaces the heading.`,
				},
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'floor'`,
			values: [`floor`, `panel`],
			description: `From ui-control-center. floor is the open floor plan: no frame and no heading, each tile floating on its own fill. panel is the glass panel with its heading, which moves as one.`,
		},
		{
			name: `intro`,
			type: `string`,
			default: `'expand'`,
			values: [`expand`, `rise`],
			description: `From ui-control-center. How the floor plan's tiles arrive: expand or rise.`,
		},
		{
			name: `outro`,
			type: `string`,
			default: `'contract'`,
			values: [
				`contract`,
				`fall`,
				`shrink`,
			],
			description: `From ui-control-center. How the floor plan's tiles leave: contract, fall or shrink.`,
		},
		{
			name: `placement`,
			type: `string`,
			default: `'center'`,
			values: [`center`, `top-end`],
			description: `Where the panel opens. center, the default, sits in the middle of the viewport, the page behind dims, and the panel's height stops at the viewport less --space-8 and scrolls. top-end sits under the top bar on the trailing side.`,
		},
		{
			name: `backdrop`,
			type: `string`,
			default: `''`,
			values: [`dim`, `clear`],
			description: `The layer behind the open panel: dim, or clear, which draws nothing so the app stays in view while a press outside still closes the panel. Empty dims the page, since the tiles have no frame to set them apart from it.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Extra panel content under the body.`,
		},
	],
	cssVars: [
		{
			name: `--control-center-width`,
			default: `22.5rem`,
			description: `The shell's inline size. Columns 3 sets 25rem and columns 4 sets 28rem.`,
		},
	],
	events: [
		{
			name: `launcher:select`,
			data: {
				id: `string`,
				action: `string`,
				href: `string`,
				item: `object`,
			},
		},
	],
	sections: [
		{
			title: `Items`,
			body: `A tile or a row is a destination or a spawner. action navigate or spawn wins. Empty navigates when href is a safe link and spawns when it is not. A navigate item with a safe link is an anchor the browser or the app router follows. A spawn item, a disabled item, and a navigate item with no safe link are buttons. The corner glyph is an arrow that goes or a plus that makes.`,
		},
		{
			title: `Keyboard`,
			body: `The arrow-key walk comes from ui-control-center. In the floor plan each arrow moves to the nearest item on its side, and with nothing on that side the focus stays. In the panel variant the arrows walk the tiles by column, down from the last tile row enters the rows, up from the top row stops, and left and right step and wrap. In both, Home and End go to the first and last item a press can reach, a disabled item is skipped, and a row's focus is its link or button.`,
		},
		{
			title: `Pill`,
			body: `One glide pill marks the hovered or keyboard-focused item. The shell owns the pill. This panel's tiles clear their own fill while lit, so the pill is a fill in that tile's hue and the colour glides from tile to tile. The hue rides --control-center-pill-hue on the body. Never bind style on the pill: the glide indicator writes its inline edges, and a style binding erases them. Behind a row the pill is a wash. The ring over a tile, when the shell's hoverVariant is ring, is .metro-ring from core/metro/metro.css, and on paper its rim takes that same hue. The wash and the fill stay in the control-center sheet. The panel sets glideHover on each item, so the item drops its own hover.`,
		},
	],
	related: [
		`ui-control-center`,
		`ui-launcher-tile`,
		`ui-launcher-row`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `38ad8c5cdd431005cdd3a3c1048b302d5ee82fb1beeddf07b9fb8370a21fafe6`,
			'index.css': `de8043190a894e159883ae9d66b3d6bad0d8a4f5eef15e326c8671b758845014`,
			'index.js': `0b26367b75416ddbd2a75fb8edf6fd919ebc7c7071539620f7ed690c45e4c78a`,
			'manifest.js': `812b3fa71f65f23c69891c4ea709ee4c5898f5bb9142263eb4d98a1915dcf406`,
		},
	},
};
export default manifest;
