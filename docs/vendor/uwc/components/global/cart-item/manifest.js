/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `cart-item`,
	tag: `ui-cart-item`,
	className: `UICartItem`,
	dirName: `cart-item`,
	version: `1.0.3`,
	description: `ui-cart-item — one cart line: label, price, qty stepper, remove.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-cart-item
  .state.id=\${'tee'}
  .state.label=\${'Atlas Tee'}
  .state.price=\${48}
  .state.quantity=\${this.state.quantity}
  @cart-item:change=\${this.handleQuantity}></ui-cart-item>`,
			js: `// cart-item:change detail.data is id, value. value is the new quantity.
static state = {
  quantity: 1,
};
handleQuantity(domEvent) {
  this.state.quantity = domEvent.detail.data.value;
}`,
		},
		{
			title: `Remove`,
			html: `<ui-cart-item
  .state.id=\${'tee'}
  .state.label=\${'Atlas Tee'}
  .state.price=\${48}
  @cart-item:remove=\${this.handleRemove}></ui-cart-item>`,
			js: `// cart-item:remove detail.data is id.
// The line stays until the parent drops it. ui-cart drops it for you.
static state = {
  removed: '',
};
handleRemove(domEvent) {
  this.state.removed = domEvent.detail.data.id;
}`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The line id. Both events carry it.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The product name.`,
			sample: `Atlas Tee`,
		},
		{
			name: `price`,
			type: `number`,
			default: `0`,
			description: `The unit price, painted by ui-price.`,
			sample: 48,
		},
		{
			name: `quantity`,
			type: `number`,
			default: `1`,
			description: `The stepper value. A step writes it and emits cart-item:change.`,
		},
		{
			name: `currency`,
			type: `string`,
			default: `'USD'`,
			description: `The currency code of the price. Empty uses USD.`,
			values: [
				`USD`,
				`EUR`,
				`GBP`,
				`JPY`,
			],
		},
		{
			name: `maximumQuantity`,
			type: `number`,
			default: `99`,
			description: `The stepper's upper bound. The lower bound is 1.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `cart-item:change`,
			data: {
				id: `string`,
				value: `number`,
			},
		},
		{
			name: `cart-item:remove`,
			data: {
				id: `string`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d92fb7651845093fd9b476b7af968af90325d0ac26d34d9587b9e29b13b96249`,
			'index.css': `bcfa5397840e2b7b353f342405724f1f48175881afc1f6ac72f0f5f9a6806dc0`,
			'index.js': `96699df3f55786e554bd95ad0975686d1df90f1389c85fee7265f325a87fd61d`,
			'manifest.js': `f3f1e71b5c3f2d6d18840d3078674dbd738234c048a632c5665ae0a90d8f41a4`,
		},
	},
};
export default manifest;
