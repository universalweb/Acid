/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `skeleton`,
	tag: `ui-skeleton`,
	className: `UISkeleton`,
	dirName: `skeleton`,
	version: `1.0.4`,
	description: `Placeholder bars while content loads. text draws lines. rect and circle draw one block.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-skeleton .state.lines=\${3}></ui-skeleton>`,
			js: ``,
		},
		{
			title: `A block`,
			html: `<ui-skeleton
  .state.variant=\${'rect'}
  .state.height=\${'4rem'}
  .state.radius=\${'0.5rem'}></ui-skeleton>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `height`,
			type: `string`,
			default: `'1em'`,
			description: `Block size of each bar.`,
		},
		{
			name: `lines`,
			type: `number`,
			default: `1`,
			description: `How many lines the text variant draws. The last line is shorter.`,
		},
		{
			name: `radius`,
			type: `string`,
			default: `'0.25rem'`,
			description: `Corner radius of each bar.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'text'`,
			description: `text draws one line for each count and shortens the last. circle is a disc. rect uses the radius token. Any other word is one bar at the text line's own radius.`,
			values: [
				`text`,
				`circle`,
				`rect`,
			],
		},
		{
			name: `width`,
			type: `string`,
			default: `'100%'`,
			description: `Inline size of a bar. The last text line stays at 70%.`,
		},
		{
			name: `lineItems`,
			type: `array`,
			default: `[]`,
			derived: true,
			description: `Written from lines and variant. A page does not bind it.`,
			fields: [
				{
					name: `id`,
					type: `number`,
					description: `The line place. The list keys by it.`,
				},
				{
					name: `taper`,
					type: `boolean`,
					description: `True draws the last line of a multi-line text skeleton shorter.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--skeleton-base`,
			default: `color-mix(in oklab, var(--text-main) 6%, transparent)`,
			description: `The bar fill.`,
		},
	],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `ff8aab68882fac59775551a78d8f371af2179347a0c60be1704aaf8abea678b5`,
			'index.css': `27a36e19efaae9260f9d4535e8517cf31a3dcc631cd21973ef9b3dabaaa86e3b`,
			'index.js': `aa74b19aad2e00665e9657f5fefb94a0e7411c260d89b8ca3f620bf614e20207`,
			'manifest.js': `b33d90a84ef2072cc61383ff4b231a997ec8f42eac459c9c108e5b58856cd927`,
		},
	},
};
export default manifest;
