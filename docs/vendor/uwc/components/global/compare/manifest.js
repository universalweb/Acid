/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `compare`,
	tag: `ui-compare`,
	className: `UICompare`,
	dirName: `compare`,
	version: `1.1.8`,
	description: `A before and after pair. A wipe clips the after image, or a fade blends the two.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-compare
  .state.before=\${'/images/compare/before.svg'}
  .state.after=\${'/images/compare/after.svg'}
  .state.value=\${this.state.split}
  @compare:change=\${this.handleChange}></ui-compare>`,
			js: `// compare:change detail.data is value.
// compare:input detail.data is value, while the handle is moving.
static state = {
  split: 50,
};
handleChange(domEvent) {
  this.state.split = domEvent.detail.data.value;
}`,
		},
		{
			title: `Vertical`,
			html: `<ui-compare
  .state.before=\${'/images/compare/before.svg'}
  .state.after=\${'/images/compare/after.svg'}
  .state.orientation=\${'vertical'}
  .state.value=\${this.state.split}
  @compare:change=\${this.handleChange}></ui-compare>`,
			js: `// compare:change detail.data is value.
static state = {
  split: 50,
};
handleChange(domEvent) {
  this.state.split = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `number`,
			default: `50`,
			description: `Split from 0 to 100. A drag writes it. el.value reads and writes it, clamped to that range. A write from code sends no event.`,
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `horizontal splits left and right. vertical splits top and bottom. Any other word is horizontal.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'wipe'`,
			description: `wipe clips the after image. transparency fades it and hides the handle. Any other word is wipe.`,
			values: [`wipe`, `transparency`],
		},
		{
			name: `before`,
			type: `string`,
			default: `''`,
			description: `Address of the before image. A path the app serves. beforeSrc writes this same key. Empty hides the image.`,
			sample: `/images/compare/before.svg`,
		},
		{
			name: `after`,
			type: `string`,
			default: `''`,
			description: `Address of the after image. A path the app serves. afterSrc writes this same key. Empty hides the image.`,
			sample: `/images/compare/after.svg`,
		},
		{
			name: `beforeAlt`,
			type: `string`,
			default: `'Before'`,
			description: `Alt text for the before image.`,
		},
		{
			name: `afterAlt`,
			type: `string`,
			default: `'After'`,
			description: `Alt text for the after image.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes on the handle. The name defaults to Compare. aria.label overrides it. orientation, valuemin, valuemax, and valuenow are the handle's own.`,
		},
		{
			name: `slideOnHover`,
			type: `boolean`,
			default: `false`,
			description: `The pointer moves the wipe without a press. Off for transparency.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The handle ignores pointer and keys.`,
		},
		{
			name: `dragging`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `True while the handle is pressed. The pointer writes it. A page does not bind it.`,
		},
	],
	slots: [
		{
			name: `before`,
			description: `Replaces the before image. Empty uses the before address.`,
		},
		{
			name: `after`,
			description: `Replaces the after image. Empty uses the after address.`,
		},
	],
	cssVars: [
		{
			name: `--compare-position`,
			default: `50%`,
			description: `Written from value as the wipe position. A page sets value.`,
		},
		{
			name: `--compare-opacity`,
			default: `0.5`,
			description: `Written from value as the fade. A page sets value.`,
		},
	],
	events: [
		{
			name: `compare:input`,
			data: {
				value: `number`,
			},
		},
		{
			name: `compare:change`,
			data: {
				value: `number`,
			},
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `\`orientation\` matches ui-tabs / ui-splitter / ui-slider: horizontal = drag left/right (vertical separator); vertical = drag up/down (horizontal separator). One pointer engine serves both.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `843266530436c9b63981d409bbad1d46a5a5ac91d2fc42a52e64eaf487d2b065`,
			'index.css': `18753d545f75d618c11556d42314d1ca7842e8b56a8fcdb10b90ee9d61b2a961`,
			'index.js': `1103f0c0684d3d364d5fdcd54a0dae0f11dfd7c745335cff694b0dad59a24d05`,
			'manifest.js': `c9d72c1c7fb8d9923d9df4df7163f920e31a17fbd06f1df8c68ebf6ffcc94e22`,
		},
	},
};
export default manifest;
