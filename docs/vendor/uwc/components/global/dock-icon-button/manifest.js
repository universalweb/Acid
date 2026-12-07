/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `dock-icon-button`,
	tag: `ui-dock-icon-button`,
	className: `DockIconButton`,
	dirName: `dock-icon-button`,
	version: `1.0.3`,
	description: `An icon button for ui-dock. A press emits the event named by emitName. The default name is dock:select.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-dock-icon-button
  .state.icon=\${'search'}
  .state.tooltip=\${'Search'}
  @dock:select=\${this.handlePick}></ui-dock-icon-button>`,
			js: `// dock:select detail.data is id, icon, active, pressed.
static state = {
  picked: '',
};
handlePick(domEvent) {
  this.state.picked = domEvent.detail.data.icon;
}`,
		},
		{
			title: `Active`,
			html: `<ui-dock-icon-button
  .state.icon=\${'search'}
  .state.active=\${true}
  .state.tooltip=\${'Search'}
  @dock:select=\${this.handlePick}></ui-dock-icon-button>`,
			js: `// dock:select detail.data is id, icon, active, pressed.
static state = {
  picked: '',
};
handlePick(domEvent) {
  this.state.picked = domEvent.detail.data.icon;
}`,
		},
	],
	attributes: [
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `Marks the button as the current one.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Glyph name.`,
			sample: `wallet`,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `Hover text. Bind tooltip. The native title attribute does not reach this key.`,
			sample: `Wallet`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. Set label when the tooltip is not a name.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The accessible name, when the tooltip is not a name.`,
				},
			],
		},
		{
			name: `tooltipPlacement`,
			type: `string`,
			default: `''`,
			description: `top, bottom, left, or right. Empty keeps automatic placement. Any other word keeps automatic placement.`,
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
			description: `Draws the tooltip arrow.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `Forwarded to ui-button. Empty is md. Any other word is set on the face.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `Forwarded to ui-button. Empty is neutral. Any other word is set on the face.`,
			values: [
				`neutral`,
				`primary`,
				`success`,
				`danger`,
				`warning`,
				`subtle`,
				`muted`,
				`info`,
				`inherit`,
			],
		},
		{
			name: `hoverTone`,
			type: `string`,
			default: `''`,
			description: `Tone of the glyph on hover only. Empty and any other word are dropped.`,
			values: [
				``,
				`danger`,
				`warning`,
				`success`,
				`info`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'ghost'`,
			description: `Forwarded to ui-button. Empty and icon are ghost. Any other word is set on the face.`,
			values: [
				`ghost`,
				`solid`,
				`outline`,
				`link`,
			],
		},
		{
			name: `radius`,
			type: `string`,
			default: `''`,
			description: `square is no corner. circle is a disc. Empty and rounded are the slight corner. Any other word is the slight corner.`,
			values: [
				``,
				`square`,
				`circle`,
			],
		},
		{
			name: `circle`,
			type: `boolean`,
			default: `false`,
			description: `Same as radius circle.`,
		},
		{
			name: `iconSize`,
			type: `string`,
			default: `''`,
			description: `xs, sm, md, lg, or xl. Empty lets the glyph follow the button size. Any other word lets the glyph follow the button size.`,
			values: [
				``,
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `iconFilled`,
			type: `boolean`,
			default: `false`,
			description: `Draws the glyph filled.`,
		},
		{
			name: `fill`,
			type: `string`,
			default: `''`,
			description: `inset grows a core to the border on hover. core is the other fill. Empty is a normal fill. Any other word is a normal fill.`,
			values: [
				``,
				`inset`,
				`core`,
			],
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `A press is ignored while this is set.`,
		},
		{
			name: `fullwidth`,
			type: `boolean`,
			default: `false`,
			description: `The button stretches to the row.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `When set, the face is a link.`,
		},
		{
			name: `target`,
			type: `string`,
			default: `''`,
			description: `Link target, used with href.`,
		},
		{
			name: `animated`,
			type: `string`,
			default: `''`,
			description: `Forwarded to the inner button.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `A press is ignored.`,
		},
		{
			name: `emitName`,
			type: `string`,
			default: `'dock:select'`,
			description: `The event a press emits.`,
		},
		{
			name: `popoverTarget`,
			type: `string`,
			default: `''`,
			description: `Popover invoker id, forwarded to the inner button.`,
		},
		{
			name: `expanded`,
			type: `string`,
			default: `''`,
			description: `Forwarded aria-expanded. Empty omits it.`,
		},
		{
			name: `hasPopup`,
			type: `string`,
			default: `''`,
			description: `Forwarded aria-haspopup. Empty omits it.`,
		},
		{
			name: `pressed`,
			type: `boolean|null`,
			default: `null`,
			description: `null is a plain button. true or false is a toggle and sets aria-pressed. The button does not flip this itself.`,
		},
		{
			name: `tabIndex`,
			type: `number`,
			default: `0`,
			description: `Forwarded to the inner control.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--dock-icon-active-color`,
			default: `var(--cyan, var(--teal))`,
			description: `The glyph colour of the active item.`,
		},
	],
	events: [
		{
			name: `dock:select`,
		},
	],
	sections: [
		{
			title: `Hover`,
			body: `The glyph eases its colour on \`--duration-fast\` and \`--ease-out\`, and grows to scale 1.08 on \`--duration-base\` and \`--ease-stretch-settle\`. A press settles to \`--press-scale\` (0.96). The active item wears \`--dock-icon-active-color\`.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1504df2cf664b772f17357a59178e12ded748fc323c22a520d98a1d365d43e60`,
			'index.css': `f435695c626551732f31bb290ccd562bfae1a5e80bbb7b0de48c62e78c4a8c0e`,
			'index.js': `6a18513efd8660821e5fc6564ecd3dd2377c2a73f6b6c5bf27fe9cb4c828f3f1`,
			'manifest.js': `802851dd4de2bdb344cb3327e84f9ce72aed400013515c49e3877e1e6d577431`,
		},
	},
};
export default manifest;
