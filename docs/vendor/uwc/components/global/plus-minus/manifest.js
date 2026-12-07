/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `plus-minus`,
	tag: `ui-plus-minus`,
	className: `UIPlusMinus`,
	dirName: `plus-minus`,
	version: `1.1.1`,
	quickDemo: `true`,
	description: `ui-plus-minus — plus/minus glyph. Two ui-icon minus bars share one cell: the second rotates 90deg out of the first (plus) and back onto it (minus). Rest 90deg = plus; 0deg = minus. Minus on \`.state.minus\`, an ancestor's \`--ui-plus-minus-turn: 0deg\`, or a hover where the pointer can hover (touch waits for the press). motion picks fold, spin or close.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-plus-minus .state.minus=\${this.state.collapsed}></ui-plus-minus>`,
			js: `static state = {
  collapsed: false,
};`,
		},
		{
			title: `Minus`,
			html: `<ui-plus-minus .state.minus=\${this.state.collapsed}></ui-plus-minus>`,
			js: `static state = {
  collapsed: true,
};`,
		},
	],
	attributes: [
		{
			name: `minus`,
			type: `boolean`,
			default: `false`,
			description: `Off draws a plus. On draws a minus.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'sm'`,
			description: `The ui-icon steps. Empty is sm. Any other word is set on the icon and draws no step.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `motion`,
			type: `string`,
			default: `'fold'`,
			description: `fold lays the second bar down. spin also turns the whole glyph half over. close keeps the bars crossed and turns the plus an eighth into a cross, for add-and-dismiss buttons. Rides as data-motion. Every motion is a transform. Empty and any other word are fold.`,
			values: [
				`fold`,
				`spin`,
				`close`,
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--ui-plus-minus-turn`,
			description: `How far the second bar stands: 90deg is the plus, 0deg the minus. A parent that owns the open state sets 0deg on itself.`,
		},
		{
			name: `--plus-minus-duration`,
			description: `The turn's length. Defaults to --duration-slower.`,
		},
		{
			name: `--plus-minus-ease`,
			description: `The turn's curve. Defaults to --ease-spring-subtle.`,
		},
	],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `90eb2de30886d296d44df32b9b515a737f80cb637a820c3026d8017a752e26a1`,
			'index.css': `e493d4b2619446f3298cf49456fab33453acd1d4598efd3f04e70d96cadf8093`,
			'index.js': `63e40d2d1385d0bf104324e64c01de1b19f5be741127caf67fd3229693e58222`,
			'manifest.js': `fa7b1a1163e4f7ce42b5318369af0740e17f3fa06de66a03328f34c96537e745`,
		},
	},
};
export default manifest;
