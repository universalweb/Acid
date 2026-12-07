/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `toggle`,
	tag: `ui-toggle`,
	className: `UIToggle`,
	dirName: `toggle`,
	version: `1.0.6`,
	description: `ui-toggle — A button that stays pressed until it is pressed again. Not a switch (binary track) and not toggle-group. Emits toggle:change { pressed }.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-toggle
  .state.label=\${'Bold'}
  .state.pressed=\${this.state.bold}
  @toggle:change=\${this.handleBold}></ui-toggle>`,
			js: `// toggle:change detail.data is pressed.
static state = {
  bold: false,
};
handleBold(domEvent) {
  this.state.bold = domEvent.detail.data.pressed;
}`,
		},
		{
			title: `An icon`,
			html: `<ui-toggle
  .state.variant=\${'ghost'}
  .state.icon=\${'italic'}
  .state.label=\${'Italic'}
  .state.pressed=\${this.state.italic}
  @toggle:change=\${this.handleItalic}></ui-toggle>`,
			js: `// toggle:change detail.data is pressed.
static state = {
  italic: false,
};
handleItalic(domEvent) {
  this.state.italic = domEvent.detail.data.pressed;
}`,
		},
	],
	attributes: [
		{
			name: `pressed`,
			type: `boolean`,
			default: `false`,
			description: `The button is on. A press flips it and emits toggle:change.`,
		},
		{
			name: `value`,
			type: `string`,
			default: `'on'`,
			description: `Token submitted while pressed. Empty submits on.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The button ignores presses.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'outline'`,
			description: `outline, ghost, or solid, the filled face. Any other word draws the resting face.`,
			values: [
				`outline`,
				`ghost`,
				`solid`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg. Any other word is drawn at md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Words on the button. Empty leaves them out.`,
			sample: `Bold`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Glyph before the words. Empty draws none.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A pressed control publishes value.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an unpressed control.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Extra content after the label.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `toggle:change`,
			data: {
				pressed: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends CheckableControl. checkedKey is pressed. value is the token, default on. Unpressed submits nothing. Reset and restore return pressed. The button is the anchor.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f03bf6cb6b18ad3a71c301b11f801afcb1ebfe1c6ebf3fffeed0e720c09b3adc`,
			'index.css': `7ea2e44c7e1ce7c9a8be7655b76ca5259387168cbbf20d4a3ea9f58a170f74e7`,
			'index.js': `3ef0756fee1f0373bef26ff683ce651a118b494c9d4a3034dfd9fbae2a342dbc`,
			'manifest.js': `8408d0cac0c2c90ed81995143eedbc9fb515ec6ff6192827ce8f2a365f953178`,
		},
	},
};
export default manifest;
