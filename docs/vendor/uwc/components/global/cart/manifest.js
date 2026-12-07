/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `cart`,
	tag: `ui-cart`,
	className: `UICart`,
	dirName: `cart`,
	version: `1.1.3`,
	description: `ui-cart — shopping cart. Renders items as ui-cart-item via list().`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-cart
  .state.heading=\${'Cart'}
  .state.items=\${this.state.lines}
  @cart:change=\${this.handleCart}></ui-cart>`,
			js: `// cart:change detail.data is items, the new array after a quantity change or a removal.
static state = {
  lines: [
    {
      id: 'tee',
      label: 'Atlas Tee',
      price: 48,
      quantity: 1,
    },
    {
      id: 'cap',
      label: 'Field Cap',
      price: 24,
      quantity: 2,
    },
  ],
};
handleCart(domEvent) {
  this.state.lines = domEvent.detail.data.items;
}`,
		},
		{
			title: `With a total`,
			html: `<ui-cart
  .state.items=\${this.state.lines}
  @cart:change=\${this.handleCart}></ui-cart>
<ui-checkout-summary
  .state.subtotal=\${this.state.subtotal}
  .state.total=\${this.state.subtotal}></ui-checkout-summary>`,
			js: `// cart:change detail.data is items.
static state = {
  subtotal: 96,
  lines: [
    {
      id: 'tee',
      label: 'Atlas Tee',
      price: 48,
      quantity: 2,
    },
  ],
};
handleCart(domEvent) {
  const items = domEvent.detail.data.items;
  const count = items.length;
  let subtotal = 0;
  for (let index = 0; index < count; index += 1) {
    subtotal += items[index].price * items[index].quantity;
  }
  this.state.lines = items;
  this.state.subtotal = subtotal;
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The title above the lines. Empty hides it.`,
			sample: `Cart`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The lines. Each is { id, label, price, quantity, currency?, maximumQuantity? } and renders as a ui-cart-item. A quantity change or a removal replaces this array and emits cart:change. The parent's own array is not written.`,
			sample: [
				{
					id: `tee`,
					label: `Atlas Tee`,
					price: 48,
					quantity: 1,
				},
				{
					id: `cap`,
					label: `Field Cap`,
					price: 24,
					quantity: 2,
				},
				{
					id: `bag`,
					label: `Day Bag`,
					price: 64,
					quantity: 1,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The line id on cart:change and cart-item:remove.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The line words.`,
				},
				{
					name: `price`,
					type: `number`,
					description: `The unit price.`,
				},
				{
					name: `quantity`,
					type: `number`,
					description: `How many. A change replaces this array.`,
				},
				{
					name: `currency`,
					type: `string`,
					optional: true,
					description: `The price currency. Empty is USD.`,
				},
				{
					name: `maximumQuantity`,
					type: `number`,
					optional: true,
					description: `The stepper cap. Empty is 99.`,
				},
			],
		},
		{
			name: `currency`,
			type: `string`,
			default: `'USD'`,
			description: `The currency of a line that names none. A line's own currency wins. Empty uses USD.`,
			values: [
				`USD`,
				`EUR`,
				`GBP`,
				`JPY`,
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `cart:change`,
			data: {
				items: `array`,
			},
		},
		{
			name: `cart:remove`,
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
			'README.md': `f4b247ef6aab0b6e965ad8bc819b6269e67ea299fa0c2907a1921a612e67c6f5`,
			'index.css': `a94a9dd4a3bf49169ab92ce7f22ce2f28d8c01303aa0c45816650d657f2ae0bf`,
			'index.js': `ebf18d671980dea7aa9422ae8331dbef578dcd9c64bcce6cd0119f4d570c0c9f`,
			'manifest.js': `ff93050b302feb52c3c4aa1b84607416bf01f4a8a3f2629e7b71fefbd0734040`,
		},
	},
};
export default manifest;
