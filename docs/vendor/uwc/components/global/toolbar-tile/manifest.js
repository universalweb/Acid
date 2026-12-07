/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `toolbar-tile`,
	tag: `ui-toolbar-tile`,
	className: `UIToolbarTile`,
	dirName: `toolbar-tile`,
	version: `1.1.4`,
	description: `ui-toolbar-tile — One action in a tiled toolbar: a square with its icon bare on the face, that fills with a bold colour when pressed. It floats on its own fill, with the action's name in its tooltip. It is the icon button's contract drawn as a Metro part: icon, tooltip, pressed, active, disabled, and icon-button:click. A pressed or active tile fills with its bold palette hue and the glyph takes the palette's dark ink.`,
	examples: [
		{
			title: `Pressed`,
			html: `<ui-toolbar-tile
  .state.icon=\${'pin'}
  .state.tooltip=\${'Pin'}
  .state.hue=\${'amber'}
  .state.pressed=\${this.state.pinned}
  @icon-button:click=\${this.handlePin}></ui-toolbar-tile>`,
			js: `// icon-button:click detail.data is id, icon, active, pressed.
static state = {
  pinned: true,
};
handlePin(domEvent) {
  this.state.pinned = domEvent.detail.data.pressed !== true;
}`,
		},
	],
	attributes: [
		{
			name: `hue`,
			type: `string`,
			default: `''`,
			description: `A Metro hue by name. Empty and any other word take the tile's place among the thirteen.`,
			values: [
				``,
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
		},
		{
			name: `hueIndex`,
			type: `number`,
			default: `0`,
			description: `The tile's place, which picks the hue when the tile names none. The toolbar sets it to the item's index.`,
		},
		{
			name: `glideHover`,
			type: `boolean`,
			default: `false`,
			owner: true,
			description: `The owner draws the hover, so the tile keeps its rest rim under the pointer. The toolbar sets it.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `The glyph ui-icon draws on the face. Inherited from IconButtonBase.`,
			sample: `pin`,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `The tooltip. A text tooltip names the button. A rich tooltip is a card, so the icon name stands in for the accessible name. Inherited from IconButtonBase.`,
		},
		{
			name: `tooltipPlacement`,
			type: `string`,
			default: `''`,
			description: `Forced tooltip side. Empty and any other word keep the automatic placement. Inherited from IconButtonBase.`,
			values: [
				``,
				`top`,
				`bottom`,
				`left`,
				`right`,
			],
		},
		{
			name: `tooltipArrow`,
			type: `boolean`,
			default: `false`,
			description: `The tooltip's follow arrow. Inherited from IconButtonBase.`,
		},
		{
			name: `pressed`,
			type: `boolean|null`,
			default: `null`,
			description: `Toggle state. true sets aria-pressed and lights the tile. null is not a toggle. Inherited from IconButtonBase.`,
		},
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `Lights the tile the same way a press does. Inherited from IconButtonBase.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables the button. A click does not emit. Inherited from IconButtonBase.`,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `A click does not emit while loading. Inherited from IconButtonBase. This face does not paint a spinner.`,
		},
		{
			name: `iconFilled`,
			type: `boolean`,
			default: `false`,
			description: `Draws the glyph filled. Inherited from IconButtonBase.`,
		},
		{
			name: `iconSize`,
			type: `string`,
			default: `''`,
			description: `Glyph step. Empty is md. Any other word is md. The toolbar's sheet also scales the glyph from the tile's width. Inherited from IconButtonBase.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Author aria merged onto the button. Inherited from IconButtonBase.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The button name. It replaces a text tooltip, and it is the name when the tooltip is rich content.`,
				},
			],
		},
		{
			name: `tabIndex`,
			type: `number`,
			default: `0`,
			description: `The button's tabindex. Inherited from IconButtonBase.`,
		},
		{
			name: `emitName`,
			type: `string`,
			default: `icon-button:click`,
			description: `The event a click emits. Inherited from IconButtonBase.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--toolbar-tile-size`,
			default: `3rem`,
			description: `The tile's inline size. The tile is square. A Metro toolbar sets this from the bar's width.`,
		},
		{
			name: `--metro-hue`,
			default: `var(--metro-violet, oklch(0.645 0.199 290))`,
			description: `The bold palette colour the tile writes on its button from hue and hueIndex. metro.css reads it. Change the colour with hue or hueIndex.`,
		},
		{
			name: `--metro-ink`,
			default: `oklch(0.2 0.02 250)`,
			description: `The dark ink the tile writes on its button. A lit glyph and its words take it. metro.css reads it.`,
		},
	],
	events: [
		{
			name: `icon-button:click`,
			data: {
				id: `string`,
				icon: `string`,
				active: `boolean`,
				pressed: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Face`,
			body: `The button is a native button with class toolbar-tile metro-part, not a ui-button. A pressed or active tile sets data-lit="solid": the whole tile fills with its hue and the glyph takes the ink. An unlit tile has no data-lit. Under the pointer or the keys the glyph scales to 1.1. While a pointer holds the host the tile scales to --press-scale (0.96). A disabled tile is at opacity 0.45. The class extends IconButtonBase, so the rest of that state is present (text, classes, size, tone, variant, radius, circle, fill, hover, hoverTone, fullwidth, href, target, animated, swap, popoverTarget, expanded, hasPopup). This face does not paint those keys.`,
		},
	],
	related: [`ui-toolbar`, `ui-icon-button`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b93b3b65f1f4b902789282f09cd0e606717adbb8f783d892c2eeed4467cea399`,
			'index.css': `1c2773267db2a1578b2e83fa00a8cb950daa3ee59dc8e3f403d8d464ef90b6ed`,
			'index.js': `5f88ce7fbf1a97b50b9ec1ca0dc3383cce4d4ef54d7faa4d6e811acf169bd5c3`,
			'manifest.js': `4065f82b047120a96a696581cdd5146a4bd49259513ae80d221c1e6c166f7c08`,
		},
	},
};
export default manifest;
