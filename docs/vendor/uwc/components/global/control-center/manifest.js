/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `control-center`,
	tag: `ui-control-center`,
	className: `UIControlCenter`,
	dirName: `control-center`,
	version: `2.1.5`,
	description: `A panel of toggle tiles and switch rows. The glide pill and the arrow-key walk live on this shell. It opens under the top bar. Opening moves focus into the panel and keeps Tab there. Closing hands focus back.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-control-center
  .state.heading=\${'Control Center'}
  .state.tiles=\${this.state.tiles}
  .state.items=\${this.state.rows}
  @control-center:change=\${this.handleChange}></ui-control-center>`,
			js: `// control-center:change detail.data is id, checked, kind, and item.
static state = {
  tiles: [
    {
      id: 'wifi',
      label: 'Wi-Fi',
      icon: 'wifi',
      checked: true,
    },
  ],
  rows: [
    {
      id: 'airdrop',
      label: 'AirDrop',
      icon: 'radio',
      checked: false,
    },
  ],
};
handleChange(domEvent) {
  const data = domEvent.detail.data;
  const list = data.kind === 'row' ? this.state.rows : this.state.tiles;
  const row = list.find((item) => item.id === data.id);
  if (row) {
    row.checked = data.checked;
  }
}`,
		},
		{
			title: `Open`,
			html: `<button type="button" @click=\${this.handleOpen}>Open</button>
<ui-control-center
  #center
  .state.heading=\${'Control Center'}
  .state.tiles=\${this.state.tiles}
  @control-center:change=\${this.handleChange}></ui-control-center>`,
			js: `// control-center:change detail.data is id, checked, kind, and item.
static state = {
  tiles: [
    {
      id: 'wifi',
      label: 'Wi-Fi',
      icon: 'wifi',
      checked: true,
    },
  ],
};
handleOpen() {
  this.refs.center?.open();
}
handleChange(domEvent) {
  const data = domEvent.detail.data;
  const row = this.state.tiles.find((item) => item.id === data.id);
  if (row) {
    row.checked = data.checked;
  }
}`,
		},
	],
	attributes: [
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `Presence attribute. open() sets it and shows the panel. close() clears it. Opening moves focus into the panel and keeps Tab there. Closing hands focus back. The panel emits nothing when it closes, so a parent that binds this stays true after a close and a later write of true does not open it.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `'Control Center'`,
			description: `The title, and the dialog name. Empty uses Control Center.`,
		},
		{
			name: `tiles`,
			type: `array`,
			default: `[]`,
			description: `Icon toggles. Each is { id, label, icon?, checked?, disabled?, tone?, hue?, size? }. hue is one of the thirteen Metro hue names; empty takes the tile's place. size small is one cell in the floor plan, the icon alone in a disc with the label as its tooltip; the panel variant ignores it. The center holds each tile and lays glideHover, hueIndex and floor over it, never onto the item. Empty leaves the tile grid out, so a center of rows alone keeps no gap above them.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The tile. The center copies it to itemId for the tile component.`,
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
					description: `Sent with the toggle. The face does not paint it.`,
				},
				{
					name: `checked`,
					type: `boolean`,
					optional: true,
					description: `The tile is on.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The tile does not answer.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The tone. Empty is neutral.`,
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
			description: `Switch rows. Each is { id, label, icon?, description?, checked?, disabled?, group? }. A row whose group differs from the row before it opens that group under its name. Empty leaves the row list out. The center holds each row.`,
			sample: [
				{
					id: `wifi`,
					label: `Wi-Fi`,
					icon: `wifi`,
					checked: true,
				},
				{
					id: `bluetooth`,
					label: `Bluetooth`,
					icon: `bluetooth`,
					checked: false,
				},
				{
					id: `focus`,
					label: `Focus`,
					icon: `moon`,
					description: `Silences alerts`,
					checked: false,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The row. The center copies it to itemId for the row component.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The row words.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph before the words.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line.`,
				},
				{
					name: `checked`,
					type: `boolean`,
					optional: true,
					description: `The switch is on.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row does not answer.`,
				},
				{
					name: `group`,
					type: `string`,
					optional: true,
					description: `A row whose group differs from the row before it opens that group.`,
				},
			],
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
			description: `floor is the open floor plan: no frame and no heading, and each tile floats on its own fill in a grid of square cells, two each way, or one for a small tile. panel is the glass panel with its heading, which moves as one.`,
		},
		{
			name: `intro`,
			type: `string`,
			default: `'expand'`,
			values: [`expand`, `rise`],
			description: `How the floor plan's tiles arrive: expand, out from the centre as they fade in, or rise, each up into its cell. An unknown kind expands. The panel variant ignores it.`,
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
			description: `How the floor plan's tiles leave: contract, in to the centre as they fade; fall, off the bottom of the screen; or shrink, each into its own centre. An unknown kind contracts. The panel variant ignores it.`,
		},
		{
			name: `placement`,
			type: `string`,
			default: `'top-end'`,
			values: [`top-end`, `center`],
			description: `Where the panel opens. top-end sits under the top bar on the trailing side, and the page behind stays clear; its height stops at the room under its top less --space-4, so a short window never cuts it off. center sits in the middle of the viewport, the page behind dims, and the panel's height stops at the viewport less --space-8. Either way the panel scrolls inside past its cap, keeps the wheel, and follows the window's width and height as it resizes. backdrop overrides either.`,
		},
		{
			name: `backdrop`,
			type: `string`,
			default: `''`,
			values: [`dim`, `clear`],
			description: `The layer behind the open panel: dim, or clear, which draws nothing so the app stays in view while a press outside still closes the panel. Empty dims behind a panel in the middle and behind the floor plan, whose tiles have no frame to set them apart from the page, and leaves the page clear under the glass panel at the top bar.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Extra panel content under the rows.`,
		},
	],
	cssVars: [
		{
			name: `--top-bar-clearance`,
			default: `5rem`,
			description: `Space the panel keeps under the top bar.`,
		},
		{
			name: `--control-center-width`,
			default: `22.5rem`,
			description: `The panel's inline size, capped so the view keeps the panel's inset, --space-4, on both sides of it. A subclass widens the shell by setting it.`,
		},
	],
	events: [
		{
			name: `control-center:change`,
			data: {
				id: `string`,
				checked: `boolean`,
				kind: `string`,
				item: `object`,
			},
		},
	],
	methods: [
		{
			name: `open`,
			description: `Show the panel and play its entrance.`,
			trigger: true,
		},
		{
			name: `close`,
			returns: `Promise`,
			description: `Hide the panel. An already closed center, or one with no panel, returns nothing. A panel that is leaving returns the promise that finishes the close.`,
		},
		{
			name: `toggle`,
			description: `Close the center when it is open, else open it.`,
		},
		{
			name: `itemFromEvent`,
			params: [
				{
					name: `domEvent`,
					type: `Event`,
					description: `The pointer or key event.`,
				},
			],
			returns: `HTMLElement|null`,
			description: `The tile or row the event came from: the node on its path whose parent is this panel's tile grid or row list. Null when the path has none.`,
		},
	],
	sections: [
		{
			title: `Shell`,
			body: `panelBody() is what sits between the heading and the default slot. A subclass replaces it and keeps the glass, the motion, the focus and the dismissal. panelLabel() is the dialog name: the heading, or the class's panelName while the heading is empty. hideTiles() and hideRows() say a list is empty, and its box then leaves the DOM. hideBody() hides the body when both lists are empty. tileFlags(item, index) and rowFlags(item, index) lay panel settings over each item, the item's id as itemId among them, for every list the page sets. The list merges them into the component and never writes them onto the item. tileHoverVariant() answers ring. columnCount() answers 2. tileTag and rowTag name the tags the key walk focuses. tileClass and rowClass name the classes tilesPart() and rowsPart() build, so a subclass's panelBody() places pillPart(), tilesPart() and rowsPart() and gets its own tiles and rows. hidePill() drops the pill. The panel leaves on --ease-in.`,
		},
		{
			title: `Keyboard`,
			body: `In the floor plan the arrow keys walk by where the items sit: each arrow moves to the nearest item on its side (core/dom/spatialStep.js, docs/library/dom/spatial-step.md), and with nothing on that side the focus stays. In the panel variant they walk the tiles by column and the rows one by one: down from the last tile row enters the rows, up from the top tile row stops, and left and right step one item and wrap. In both, Home and End go to the first and last item a press can reach, a disabled item is skipped, and a row's focus is its switch.`,
		},
		{
			title: `Pill`,
			body: `One glide pill marks the item under the pointer or the keys. hoverVariant is internal: ring over a tile, wash behind a row, or fill under a tile that clears its own fill. The ring over a tile is .metro-ring from core/metro/metro.css, and it hands the ring --control-center-pill-hue as --metro-lit-hue, so on paper the rim takes the hue the owner gives the pill. This sheet draws the wash and the fill. The shell answers ring from tileHoverVariant(), and wash when the item is a row. The panel sets glideHover on each item, so the item drops its own hover.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1c1e091eb50a3722158391fe510bff36bf5cce2c7972f6b7add317fb2d2a380e`,
			'index.css': `54d7de3ae7ec1b492b06c02238c71b88e478fc0a97639a7fc53c35347489b885`,
			'index.js': `ae044a6b9c3c211ca5f71974c5e53020b0e15c0d412dd6375c2e0878d34175b4`,
			'manifest.js': `b37595ca0601491c738c9c4163348b86a3071e03313020313b9244bf300cb94a`,
		},
	},
};
export default manifest;
