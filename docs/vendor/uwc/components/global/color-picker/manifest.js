/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `color-picker`,
	tag: `ui-color-picker`,
	className: `UIColorPicker`,
	dirName: `color-picker`,
	version: `1.1.3`,
	description: `ui-color-picker — an inline HSL color picker. The format control is a menu. A copy button left of the value writes that text. showComplements adds a harmony menu. Output is modern CSS Color 4.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-color-picker
  .state.color=\${this.state.color}
  .state.format=\${'hex'}
  @color-picker:change=\${this.handleColor}></ui-color-picker>`,
			js: `// color-picker:change detail.data is hex, rgb, rgba, hsl, hsla, alpha, format, value.
// color is read once, when the element connects. A later write of color does not move the picker.
// The event does not write state.color. value is the formatted text.
static state = {
  color: '#6366f1',
  picked: '',
};
handleColor(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
		{
			title: `Harmony`,
			html: `<ui-color-picker
  .state.color=\${this.state.color}
  .state.showComplements=\${true}
  .state.harmony=\${'triadic'}
  @color-picker:change=\${this.handleColor}></ui-color-picker>`,
			js: `// color-picker:change detail.data is hex, rgb, rgba, hsl, hsla, alpha, format, value.
// color is read once, when the element connects. A later write of color does not move the picker.
static state = {
  color: '#6366f1',
  picked: '',
};
handleColor(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `color`,
			type: `string`,
			default: `''`,
			description: `A starting color in any notation. Read once, when the element connects, before the first paint, into hue, saturation, and lightness. An rgba or hsla notation also sets alpha. A later write of this key does not move the picker, and a reconnect keeps the current color. color-picker:change does not write this key. Empty keeps the hue, saturation, and lightness defaults.`,
		},
		{
			name: `hue`,
			type: `number`,
			default: `210`,
			description: `Hue, 0 through 360. The live source of the color, with saturation and lightness.`,
		},
		{
			name: `saturation`,
			type: `number`,
			default: `78`,
			description: `Saturation, 0 through 100.`,
		},
		{
			name: `lightness`,
			type: `number`,
			default: `56`,
			description: `Lightness, 0 through 100.`,
		},
		{
			name: `alpha`,
			type: `number`,
			default: `100`,
			description: `Opacity, 0 through 100. Opaque notations leave a separate alpha in place.`,
		},
		{
			name: `format`,
			type: `string`,
			default: `'hex'`,
			description: `The value text. hex, rgb, rgba, hsl, or hsla. Any other word prints hex.`,
			values: [
				`hex`,
				`rgb`,
				`rgba`,
				`hsl`,
				`hsla`,
			],
		},
		{
			name: `presets`,
			type: `array`,
			default: `['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#64748b']`,
			description: `Swatch colors. A press sets the picker to that color.`,
		},
		{
			name: `showComplements`,
			type: `boolean`,
			default: `false`,
			description: `Off until the host sets it. Shows the harmony menu and the swatches that menu generates.`,
		},
		{
			name: `harmony`,
			type: `string`,
			default: `'complement'`,
			description: `Which set showComplements draws. complement: one color, 180° opposite. analogous: two neighbors, 30° to either side. triadic: two colors, 120° and 240° around the wheel. split: two colors, 150° and 210°, beside the opposite. square: three colors, 90°, 180°, and 270°. Any other word is complement.`,
			values: [
				`complement`,
				`analogous`,
				`triadic`,
				`split`,
				`square`,
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `color-picker:change`,
			data: {
				hex: `string`,
				rgb: `string`,
				rgba: `string`,
				hsl: `string`,
				hsla: `string`,
				alpha: `number`,
				format: `string`,
				value: `string`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `The picker is a form control. name submits the color. required never fails, because a color is always filled. disabled blocks it. The value is the color in the current format, the text the field shows. A write takes hex, rgb, rgba, hsl or hsla, alpha included, and an opaque notation is fully opaque. The format stays, and the write sends no color-picker:change. Text that does not parse is ignored. Reset puts back the exact color, format and alpha from when the element connected. A platform restore reads the text as a write. The color seed is applied once, before the first paint, and moving the picker keeps the current color. disabled, or a disabled fieldset, dims the face and makes it inert. A person's pick still sends color-picker:change.`,
		},
		{
			title: `Notes`,
			body: `A saturation/lightness square (pointer-drag), a hue slider, an ALPHA slider (its own dial, checkerboard track), a format menu (ui-menu, selection single, labels HEX / RGB / RGBA / HSL / HSLA), and a preset swatch grid all stay in sync on one HSL+alpha source of truth. The value row leads with ui-copy-button, icon only, and that button writes the text the field is showing. Output is modern CSS Color 4: rgb(r g b), rgb(r g b / a), hsl(h s% l%), hsl(h s% l% / a). Typed input accepts the comma form and the space/slash form; an alpha component selects rgba or hsla. Emits \`color-picker:change\` with { hex, rgb, rgba, hsl, hsla, alpha, format, value }. showComplements adds a second menu. complement returns one color 180° opposite. analogous returns two neighbors 30° to either side. triadic returns two colors at 120° and 240°. split returns two colors at 150° and 210°. square returns three colors at 90°, 180°, and 270°. A harmony swatch click sets the picker to that color. Wrap it in ui-popover for a trigger-driven picker.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `ca40af8b39f36e8aa2021885cabf40e9699673b902f845a04b644d2c867f7521`,
			'index.css': `4ed328fc00cd1a6fadee353861efe545ebbdcbe37ae04e414a49ebe066c98012`,
			'index.js': `f0bc97786a840547ab3f2500220066556a1db452314fed0df5b06b952ad80fed`,
			'manifest.js': `ec3c445b9868dab499b49742394edfe384eccde04642827f766424d253f371ad`,
		},
	},
};
export default manifest;
