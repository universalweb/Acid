/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `launcher-row`,
	tag: `ui-launcher-row`,
	className: `UILauncherRow`,
	dirName: `launcher-row`,
	version: `1.0.3`,
	description: `One row in ui-launcher: a place to go or a thing to make, with a line under its label and an optional key hint. A navigate row with a safe link is an anchor. Everything else is a button. A press emits launcher-row:select.`,
	category: `base>overlays>system`,
	tags: [
		`navigation`,
		`row`,
		`link`,
		`shortcut`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-launcher-row
  .state.itemId=\${'settings'}
  .state.label=\${'Settings'}
  .state.icon=\${'settings'}
  .state.description=\${'Theme, keys and accounts'}
  .state.href=\${'/settings'}
  @launcher-row:select=\${this.handleSelect}></ui-launcher-row>`,
			js: `// launcher-row:select detail.data is id, action, href, and item.
static state = {
  lastId: '',
};
handleSelect(domEvent) {
  this.state.lastId = domEvent.detail.data.id;
}`,
		},
		{
			title: `Spawn`,
			html: `<ui-launcher-row
  .state.itemId=\${'terminal'}
  .state.label=\${'New terminal'}
  .state.icon=\${'square-terminal'}
  .state.description=\${'A shell in this folder'}
  .state.shortcut=\${this.state.keys}
  @launcher-row:select=\${this.handleSelect}></ui-launcher-row>`,
			js: `// launcher-row:select detail.data is id, action, href, and item. action is spawn here.
static state = {
  keys: ['ctrl', 't'],
  lastMade: '',
};
handleSelect(domEvent) {
  this.state.lastMade = domEvent.detail.data.id;
}`,
		},
		{
			title: `Current`,
			html: `<ui-launcher-row
  .state.itemId=\${'overview'}
  .state.label=\${'Overview'}
  .state.icon=\${'layout-dashboard'}
  .state.href=\${'/overview'}
  .state.current=\${true}></ui-launcher-row>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `itemId`,
			type: `string`,
			default: `''`,
			description: `The id on launcher-row:select. The panel copies id onto itemId before paint.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The row caption.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `An icon name beside the caption.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A second line under the caption. Empty leaves it out.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `Where a navigate row goes. A safe link draws an anchor. Empty, or a link that is not safe, draws a button.`,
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
			description: `The page the reader is on. The row wears the selected fill, aria-current page, and a Current badge in place of the glyph.`,
		},
		{
			name: `badge`,
			type: `string`,
			default: `''`,
			description: `A short count or word before the glyph, such as 3 or New. Empty leaves it out.`,
		},
		{
			name: `shortcut`,
			type: `Array<string>`,
			default: `[]`,
			description: `Key tokens for ui-keyboard, such as ctrl and t. Empty leaves the hint out.`,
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
			owner: true,
			description: `The panel sets it. The panel draws the hover, so the row paints none of its own.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `launcher-row:select`,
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
			body: `A navigate row with a safe link is an anchor. A spawn row, a disabled row, and a navigate row with no safe link are buttons. shortcut is a ui-keyboard hint. The panel lays current and glideHover over the item and does not write them onto it. While glideHover is set, the row paints none of its own hover.`,
		},
	],
	related: [
		`ui-launcher`,
		`ui-control-center-row`,
		`ui-launcher-tile`,
	],
	author: `Universal Web`,
	date: `2026-11-18`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d9b23fbbb27aa0315bab6f16e8b9e7d0d165742b8c54a4ab3d7a962dd3f4d6c8`,
			'index.css': `3a2e863be2bee35173cf8901ecc764089e2362cee53842a5a7203f15d3321345`,
			'index.js': `a556e9247caf4e8cfd8bb8479914ee7fede49a5cc2672bbdf04047e1aefbe2e2`,
			'manifest.js': `4334be584d66d9aca484bdab32a19210112869bee11061615e4c5e10d95b4596`,
		},
	},
};
export default manifest;
