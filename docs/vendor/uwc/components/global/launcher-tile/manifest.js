/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `launcher-tile`,
	tag: `ui-launcher-tile`,
	className: `UILauncherTile`,
	dirName: `launcher-tile`,
	version: `1.2.3`,
	description: `One tile in ui-launcher: a place to go or a thing to make. The control is a metro part (core/metro/metro.css). A navigate tile with a safe link is an anchor. Everything else is a button. A current tile wears data-lit. While the owner's pill fills it, the tile wears data-pill-lit and clears its own fill. A press emits launcher-tile:select.`,
	category: `base>overlays>system`,
	tags: [
		`navigation`,
		`tile`,
		`link`,
		`launcher`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-launcher-tile
  .state.itemId=\${'tasks'}
  .state.label=\${'Tasks'}
  .state.icon=\${'list-checks'}
  .state.description=\${'What is open'}
  .state.href=\${'/tasks'}
  .state.badge=\${'3'}
  @launcher-tile:select=\${this.handleSelect}></ui-launcher-tile>`,
			js: `// launcher-tile:select detail.data is id, action, href, and item.
static state = {
  lastId: '',
};
handleSelect(domEvent) {
  this.state.lastId = domEvent.detail.data.id;
}`,
		},
		{
			title: `Spawn`,
			html: `<ui-launcher-tile
  .state.itemId=\${'note'}
  .state.label=\${'New note'}
  .state.icon=\${'file-plus'}
  @launcher-tile:select=\${this.handleSelect}></ui-launcher-tile>`,
			js: `// launcher-tile:select detail.data is id, action, href, and item. action is spawn here.
static state = {
  lastMade: '',
};
handleSelect(domEvent) {
  this.state.lastMade = domEvent.detail.data.id;
}`,
		},
		{
			title: `Compact`,
			html: `<ui-launcher-tile
  .state.itemId=\${'files'}
  .state.label=\${'Files'}
  .state.icon=\${'folder'}
  .state.href=\${'/files'}
  .state.compact=\${true}
  .state.current=\${true}></ui-launcher-tile>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `itemId`,
			type: `string`,
			default: `''`,
			description: `The id on launcher-tile:select. The panel copies id onto itemId before paint.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The words on the tile.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `The icon name.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A line under the label. Empty leaves it out. The compact face hides it.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `Where a navigate tile goes. A safe link draws an anchor. Empty, or a link that is not safe, draws a button.`,
		},
		{
			name: `target`,
			type: `string`,
			default: `''`,
			description: `The anchor's target. _blank sets rel to noopener noreferrer.`,
		},
		{
			name: `action`,
			type: `string`,
			default: `''`,
			description: `navigate or spawn. Empty navigates when href is a safe link and spawns when it is not. spawn always draws a button.`,
		},
		{
			name: `current`,
			type: `boolean`,
			default: `false`,
			description: `The page the reader is on. The tile wears data-lit: a tint of --metro-hue, the hue on the rim, and the icon disc filled in --metro-ink. It sets aria-current page, drops the glyph, and shows a Current badge under the label. The theme accent is not used.`,
		},
		{
			name: `badge`,
			type: `string`,
			default: `''`,
			description: `A short count or word under the label, such as 3 or New. Empty leaves it out.`,
		},
		{
			name: `compact`,
			type: `boolean`,
			default: `false`,
			description: `The icon over the label, centred, and the glyph in the corner. A panel of three or four columns sets it.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `True blocks the press and draws a button, so the link is not followed.`,
		},
		{
			name: `glideHover`,
			type: `boolean`,
			default: `false`,
			description: `The panel sets it while the panel draws the hover, so the tile drops its own. A tile on its own, with this false, fills itself in its hue on hover or keyboard focus.`,
		},
		{
			name: `hue`,
			type: `string`,
			default: `''`,
			values: [
				`violet`,
				`emerald`,
				`amber`,
				`sky`,
				`rose`,
				`blue`,
				`lime`,
				`magenta`,
				`coral`,
				`teal`,
				`gold`,
				`orchid`,
				`green`,
			],
			description: `A Metro hue by name: violet, emerald, amber, sky, rose, blue, lime, magenta, coral, teal, gold, orchid or green. Empty takes the slot of the tile's place among the thirteen. Inherited from ui-control-center-tile.`,
		},
		{
			name: `hueIndex`,
			type: `number`,
			default: `0`,
			description: `The tile's place in its grid. The panel sets it. It picks the hue when the tile names none.`,
		},
		{
			name: `lit`,
			type: `boolean`,
			default: `false`,
			description: `The panel sets it while its pill fills the tile. The tile wears data-pill-lit and clears its fill, border and blur. Its words, disc and glyph take the dark ink.`,
		},
		{
			name: `floor`,
			type: `boolean`,
			default: `false`,
			description: `The panel sets it in its open floor plan: the tile floats on its own fill in a grid of square cells, and the host carries its face, large or small, as data-floor. The panel never sets compact on a floor plan tile. Inherited from ui-control-center-tile.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `''`,
			values: [`small`],
			description: `small is one cell in the open floor plan: the icon alone in a disc at the centre, the label and description out of view as the control's name, and the label as its tooltip. The glyph and the Current badge do not show. Outside the floor plan it changes nothing. Inherited from ui-control-center-tile.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--metro-hue`,
			default: `var(--metro-violet, oklch(0.645 0.199 290))`,
			description: `The bold palette colour the tile writes from hue and hueIndex. metro.css reads it. Inherited from ui-control-center-tile.`,
		},
		{
			name: `--metro-ink`,
			default: `oklch(0.2 0.02 250)`,
			description: `The dark ink the tile writes for a filled disc. metro.css reads it. Inherited from ui-control-center-tile.`,
		},
	],
	events: [
		{
			name: `launcher-tile:select`,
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
			title: `Face`,
			body: `The control is a metro part (core/metro/metro.css). A current tile wears data-lit. A navigate tile with a safe link is an anchor. A spawn tile, a disabled tile, and a navigate tile with no safe link are buttons. The glyph is an arrow that goes or a plus that makes. The panel lays current, compact, lit, glideHover, floor and hueIndex over the item and does not write them onto it. While lit, the tile wears data-pill-lit and clears its fill, border and blur, and its words, disc and glyph take the dark ink. The hue is --metro-hue and the disc ink is --metro-ink. A tile on its own fills itself in its hue on hover or keyboard focus. hueColor(), controlElement() and focus() come from ui-control-center-tile.`,
		},
	],
	related: [
		`ui-launcher`,
		`ui-control-center-tile`,
		`ui-launcher-row`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `c3f039110083efabfc2e866bef392f2512f607273c9ebe21b012792a5d208581`,
			'index.css': `ea73e74780cba0624b311a9f756aa5e2473dba0db2a18cc76ab36fd85dd81256`,
			'index.js': `b780712028be8ca978360b42330910779ba7eadc5bc0418ecf0bd430d24cc09d`,
			'manifest.js': `bdc8dad5db7d3bdf03a838949a5ded9cb1472be79cdf58762f4aecae8a193cdd`,
		},
	},
};
export default manifest;
