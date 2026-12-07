/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `price`,
	tag: `ui-price`,
	className: `UIPrice`,
	dirName: `price`,
	version: `1.1.2`,
	description: `ui-price — formatted currency amount. Blank-slate primitive; the caller supplies \`amount\` and \`currency\`. Optional \`original\` paints a strike-through compare price and a computed discount percent.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-price
  .state.amount=\${1299}
  .state.currency=\${'USD'}
  .state.size=\${'lg'}></ui-price>`,
			js: ``,
		},
		{
			title: `A sale`,
			html: `<ui-price
  .state.amount=\${2590}
  .state.original=\${4317}></ui-price>`,
			js: ``,
		},
		{
			title: `A plan price`,
			html: `<ui-price
  .state.amount=\${399}
  .state.trim=\${true}
  .state.cadence=\${'Once'}
  .state.size=\${'display'}></ui-price>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `amount`,
			type: `number`,
			default: `0`,
			description: `The price, formatted as currency in en-US: 1299 paints $1,299.00. A value that is not a number paints nothing.`,
		},
		{
			name: `currency`,
			type: `string`,
			default: `'USD'`,
			description: `The currency code. Empty uses USD.`,
			values: [
				`USD`,
				`EUR`,
				`GBP`,
				`JPY`,
			],
		},
		{
			name: `original`,
			type: `number`,
			default: `null`,
			description: `A compare price, struck through before the amount. Hidden when empty, not a number, or equal to amount.`,
		},
		{
			name: `showPercent`,
			type: `boolean`,
			default: `true`,
			description: `Shows the discount beside a compare price, rounded: 2590 against 4317 paints -40%. The percent shows only when original is above amount. false hides it.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `display is the pricing-tier size, on the scale of the display text variant. Any other word is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
				`display`,
			],
		},
		{
			name: `cadence`,
			type: `string`,
			default: `''`,
			description: `Small caps after the amount, on its baseline. Empty hides it.`,
			sample: `Once`,
		},
		{
			name: `trim`,
			type: `boolean`,
			default: `false`,
			description: `True drops the fraction of a whole amount: $399, not $399.00. An amount with cents keeps both digits.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `00ca25cc46531c9cdda45df6dae4a1c56cd879a6052d4e76803bcfabb8088272`,
			'index.css': `64d64a0e1355c74413b08f83ad8824860441d0c0e94458002dccfecb1a84c8af`,
			'index.js': `f0530495fae0075c75b394790007220292b987931dd60ff6c47229c9112ea028`,
			'manifest.js': `c6e551ea10db29ffba41d039ea254d8c54f54eedf3c1aa79e5d0168d2fedb222`,
		},
	},
};
export default manifest;
