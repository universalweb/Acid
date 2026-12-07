/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `checkout-summary`,
	tag: `ui-checkout-summary`,
	className: `UICheckoutSummary`,
	dirName: `checkout-summary`,
	version: `1.0.2`,
	description: `ui-checkout-summary — subtotal / tax / total + submit. Composes ui-price and ui-button. Caller supplies the figures.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-checkout-summary
  .state.subtotal=\${96}
  .state.tax=\${8}
  .state.total=\${104}></ui-checkout-summary>`,
			js: ``,
		},
		{
			title: `Submit`,
			html: `<ui-checkout-summary
  .state.subtotal=\${96}
  .state.tax=\${8}
  .state.total=\${104}
  .state.submitLabel=\${'Pay now'}
  .state.busy=\${this.state.busy}
  @checkout-summary:submit=\${this.handleSubmit}></ui-checkout-summary>`,
			js: `// checkout-summary:submit detail.data is subtotal, tax, total.
// placeOrder is the app's own method.
static state = {
  busy: false,
};
async handleSubmit(domEvent) {
  this.state.busy = true;
  try {
    await this.placeOrder(domEvent.detail.data);
  } finally {
    this.state.busy = false;
  }
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `'Summary'`,
			description: `The title.`,
		},
		{
			name: `subtotal`,
			type: `number`,
			default: `0`,
			description: `The subtotal row.`,
			sample: 96,
		},
		{
			name: `tax`,
			type: `number`,
			default: `0`,
			description: `The tax row.`,
			sample: 8,
		},
		{
			name: `total`,
			type: `number`,
			default: `0`,
			description: `The total row. The summary does not add subtotal and tax. The parent supplies all three figures.`,
			sample: 104,
		},
		{
			name: `currency`,
			type: `string`,
			default: `'USD'`,
			description: `The currency code of all three rows. Empty uses USD.`,
			values: [
				`USD`,
				`EUR`,
				`GBP`,
				`JPY`,
			],
		},
		{
			name: `submitLabel`,
			type: `string`,
			default: `'Checkout'`,
			description: `The button words.`,
		},
		{
			name: `busy`,
			type: `boolean`,
			default: `false`,
			description: `Disables the button and shows its loading state, so a second press does not submit again. The parent sets it while the order is in flight and clears it after.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `checkout-summary:submit`,
			data: {
				subtotal: `number`,
				tax: `number`,
				total: `number`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b70dc80077acde35c745a8cb3fa8b493b83d6890dac54adeee6e7056edda79f8`,
			'index.css': `a186a9c5e3e63b18ccb26e758cc79a9dfb4e9318718174abaeda9ffd85c32a0b`,
			'index.js': `4a3d5fff1183c80b60ca9b0a6f36af144d5e1e35cf7c8009d5e40ba8bdf032dc`,
			'manifest.js': `68062882f7e6ba1d93480feb31c2ddc0e1ab672ceaab5615d9aff954c321426d`,
		},
	},
};
export default manifest;
