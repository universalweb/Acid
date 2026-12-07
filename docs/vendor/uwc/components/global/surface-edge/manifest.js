/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `surface-edge`,
	tag: `ui-surface-edge`,
	className: `UISurfaceEdge`,
	dirName: `surface-edge`,
	version: `1.2.1`,
	description: `ui-surface-edge — A coloured bar along one side of a box, in one of the status tones or any colour. The box is its positioned parent. tone is accent, success, warning, danger, info or neutral, and paints the shared tone fill. color paints any CSS colour in place of the tone. With neither, it paints nothing. side is top, bottom, start or end.`,
	examples: [
		{
			title: `Basic`,
			html: `<div style="position: relative">
  <ui-surface-edge .state.tone=\${this.state.tone} .state.side=\${'top'}></ui-surface-edge>
</div>`,
			js: `// A bar along the top of a positioned parent.
static state = {
  tone: 'accent',
};`,
		},
		{
			title: `The end side`,
			html: `<div style="position: relative">
  <ui-surface-edge .state.tone=\${'success'} .state.side=\${this.state.side}></ui-surface-edge>
</div>`,
			js: `// A success bar on the end side.
static state = {
  side: 'end',
};`,
		},
		{
			title: `Any colour`,
			html: `<div style="position: relative">
  <ui-surface-edge .state.color=\${'oklch(0.72 0.17 330)'} .state.side=\${'top'}></ui-surface-edge>
</div>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `tone`,
			type: `string`,
			default: `''`,
			description: `accent, success, warning, danger, info or neutral. Empty and any other word paint nothing unless color is set.`,
			values: [
				``,
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
			sample: `accent`,
		},
		{
			name: `color`,
			type: `string`,
			default: `''`,
			description: `Any CSS colour. It paints the bar in place of the tone's fill, so it wins when both are set. The span carries data-color and the colour as --surface-edge-color. Empty uses the tone.`,
		},
		{
			name: `side`,
			type: `string`,
			default: `'top'`,
			description: `top, bottom, start or end. Any other word draws no bar.`,
			values: [
				`top`,
				`bottom`,
				`start`,
				`end`,
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--surface-edge-size`,
			default: `2px`,
			description: `Thickness of the bar. The block sides use it as block-size; the inline sides use it as inline-size.`,
		},
		{
			name: `--surface-edge-color`,
			default: `the tone's fill`,
			description: `The bar's colour. color writes it on the bar; unset, the bar paints the tone's fill.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Parent`,
			body: `The host is position: absolute with no pointer events. The parent must be positioned, or the bar is placed against a further ancestor. The colour is a side border on a layer that spans the frame, so the edge follows the parent's corner radius. The parent is not clipped. ui-task-card and ui-task-column use this for priority.`,
		},
		{
			title: `Motion`,
			body: `A tone or colour change eases the bar's colour on the lead clock (--stretch-lead), so a ui-ai-worker phase or a ui-alert tone moves to its new colour instead of cutting to it. An owner that draws the bar in or out scales the host itself.`,
		},
	],
	related: [
		`ui-surface`,
		`ui-card`,
		`ui-panel`,
		`ui-ai-worker`,
		`ui-alert`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `bd40a3153a4c64d8eff3553b480d1f47744308c41fcf2a34f77069bf680027ff`,
			'index.css': `38344e3d53174da507acd059345e0db38d2c811749d1d242f5d2b89237a37eae`,
			'index.js': `f2ec7b6c824d53ed71537f3db4ad5b8d358cf7f031cb0c1297c41e29b08c8610`,
			'manifest.js': `fd34fdd5c3ed7efa884773181860ee3d061878ac50a6f228f94d3afb19fc5e77`,
		},
	},
};
export default manifest;
