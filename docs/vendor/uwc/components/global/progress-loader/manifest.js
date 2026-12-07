/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `progress-loader`,
	tag: `ui-progress-loader`,
	className: `UIProgressLoader`,
	dirName: `progress-loader`,
	version: `1.0.6`,
	description: `One progress and loading indicator in several kinds: a ring of dots by default, an arc, or a bar. It is the unified ProgressLoader. Default kind ring is twelve stationary dots that fill as pies; arc is a thin rounded-cap stroke. Also bar and loading. Center slot for glow. label is the caption: forwarded to a bar, and the default accessible name (Loading on the host, ring and loading child; Progress on the bar). aria is forwarded. The host owns valuemin, valuemax and valuenow.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-progress-loader .state.value=\${72}>
    <ui-progress-glow .state.logo=\${'I0'}></ui-progress-glow>
  </ui-progress-loader>`,
			js: `  import { UIProgressLoader } from './index.js';
  const host = new UIProgressLoader({
    value: 72,
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `number`,
			default: `0`,
			description: `Determinate progress on the min..max scale.`,
		},
		{
			name: `min`,
			type: `number`,
			default: `0`,
			description: `Inclusive lower bound.`,
		},
		{
			name: `max`,
			type: `number`,
			default: `100`,
			description: `Inclusive upper bound.`,
		},
		{
			name: `indeterminate`,
			type: `boolean`,
			default: `false`,
			description: `Short rounded arc that sweeps while running.`,
		},
		{
			name: `animated`,
			type: `boolean`,
			default: `true`,
			description: `Boot-screen can disable motion. Fill still follows value.`,
		},
		{
			name: `running`,
			type: `boolean`,
			default: `true`,
			description: `An indeterminate sweep runs. false holds it.`,
		},
		{
			name: `kind`,
			type: `string`,
			default: `'ring'`,
			description: `ring is 12 stationary dots with a pie at the frontier. arc is a thin rounded stroke. bar and loading are a bar. Any other word is ring.`,
			values: [
				`ring`,
				`arc`,
				`bar`,
				`loading`,
			],
		},
		{
			name: `thickness`,
			type: `number`,
			default: `3.5`,
			description: `Arc/ring stroke width in SVG user units.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `The fill. cyan is accent. Empty and any other word are accent.`,
			values: [
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
				`primary`,
			],
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Caption. Forwarded to a bar child. Default accessible name when aria.label is empty.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. Forwarded to the child. aria.label overrides the caption name. The host owns valuemin, valuemax and valuenow.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The loader name. Empty keeps the caption, then Loading or Progress for that face.`,
				},
			],
		},
	],
	slots: [
		{
			name: `default`,
			description: `Center content. Nested ProgressLoader children inherit progress state.`,
		},
	],
	cssVars: [
		{
			name: `--progress-loader-size`,
			description: `Box size. Default 10rem. Boot-screen sets min(12rem, 56vw).`,
		},
		{
			name: `--loader-ratio`,
			description: `0..1 fill. Written by the component from progress.`,
		},
	],
	events: [
		{
			name: `progress-loader:change`,
		},
	],
	sections: [
		{
			title: `Stationary dots`,
			body: `kind ring (the default circular loader, including boot-screen) composes ui-progress-ring variant dots at unitCount 12. Determinate progress fills whole disks behind the frontier and a pie wedge on the one disk that is currently crossing — the ring does not rotate. Indeterminate keeps a chase on the fixed disks. prefers-reduced-motion kills the chase. kind arc remains the thin rounded-cap stroke.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6b622755cfb722549a873158f33de71e79383ec755dd2561f5625097d8fbdfa7`,
			'index.css': `f4985a83e346b6174c5292f86fc77a7e4fe2fd3f2608642ea163c6912e4c5a49`,
			'index.js': `192180667802dcf155dc2175623fdac5c5483663b0f02f335834d9598afcb44e`,
			'manifest.js': `04e2d2b9ef6003a09f58cf0323648a2e30e5112a61beb39cfd50ecfee46a699f`,
		},
	},
};
export default manifest;
