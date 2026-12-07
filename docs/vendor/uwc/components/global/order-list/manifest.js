/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `order-list`,
	tag: `ui-order-list`,
	className: `UIOrderList`,
	dirName: `order-list`,
	version: `1.1.8`,
	description: `An ordered list of rows. The up and down buttons and a drag commit a new order.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-order-list
  .state.heading=\${'Stops'}
  .state.items=\${this.state.rows}
  @order-list:change=\${this.handleChange}></ui-order-list>`,
			js: `// order-list:change detail.data is items, from, to.
// The list splices the same array. Each row is an order item.
static state = {
  rows: [
    {
      id: 'north',
      label: 'North',
    },
    {
      id: 'south',
      label: 'South',
    },
  ],
};
handleChange(domEvent) {
  this.state.rows = domEvent.detail.data.items;
}`,
		},
		{
			title: `A disabled row`,
			html: `<ui-order-list .state.items=\${this.state.rows}></ui-order-list>`,
			js: `static state = {
  rows: [
    {
      id: 'north',
      label: 'North',
      disabled: true,
    },
    {
      id: 'south',
      label: 'South',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Rows. Each is { id?, label, value?, disabled?, selected? }. A move splices this array in place.`,
			sample: [
				{
					id: `north`,
					label: `North`,
				},
				{
					id: `south`,
					label: `South`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Row id. Empty falls through to the label, then the value.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The row text.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `A name kept when the label is empty.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row cannot be selected or moved.`,
				},
				{
					name: `selected`,
					type: `boolean`,
					optional: true,
					description: `The row is selected.`,
				},
			],
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Title above the rows. Empty leaves it out.`,
			sample: `Regions`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `order-list:input`,
			data: {
				items: `array`,
				from: `number`,
				to: `number`,
			},
		},
		{
			name: `order-list:change`,
			data: {
				items: `array`,
				from: `number`,
				to: `number`,
			},
		},
		{
			name: `order-list:drop`,
			data: {
				items: `array`,
				from: `number`,
				to: `number`,
				id: `string`,
				clientX: `number`,
				clientY: `number`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6007ad9920b46c4a8ad1b9c59fee6de5bcc98f1d08925fb374e197c1479c96ae`,
			'index.css': `f637bf18963560b29453780684c37c23f22590d98393f022964176c19bdafc77`,
			'index.js': `00075a08fcb9a1fac563fe09910d963b260c6c2a4705e0837fae309cc1e37d1b`,
			'manifest.js': `34355dd82d7267f103cfdc886866021679ae5890a49fe23ccc160709046fadc9`,
		},
	},
};
export default manifest;
