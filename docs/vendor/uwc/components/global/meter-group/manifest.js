/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `meter-group`,
	tag: `ui-meter-group`,
	className: `UIMeterGroup`,
	dirName: `meter-group`,
	version: `1.1.9`,
	description: `A row of meters that share one track, or one rail each. A segment press selects that item.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-meter-group
  .state.items=\${this.state.parts}
  @meter-group:select=\${this.handleSelect}></ui-meter-group>`,
			js: `// meter-group:select detail.data is id, item, index.
// A press writes active on the item. activeIndex is stored and nothing reads it.
static state = {
  parts: [
    {
      id: 'used',
      label: 'Used',
      value: 40,
    },
    {
      id: 'free',
      label: 'Free',
      value: 60,
    },
  ],
  picked: '',
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.id;
}`,
		},
		{
			title: `Rails`,
			html: `<ui-meter-group
  .state.variant=\${'linear'}
  .state.orientation=\${'vertical'}
  .state.items=\${this.state.parts}></ui-meter-group>`,
			js: `static state = {
  parts: [
    {
      id: 'cpu',
      label: 'CPU',
      value: 80,
    },
    {
      id: 'ram',
      label: 'RAM',
      value: 55,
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
			description: `Segments. Each is { id?, label, value, tone?, icon?, color?, active? }. A press writes active on the chosen item and clears the others. A segment with no tone takes the next of accent, success, warning, info and danger.`,
			sample: [
				{
					id: `used`,
					label: `Used`,
					value: 40,
				},
				{
					id: `free`,
					label: `Free`,
					value: 60,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The segment key.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The segment name.`,
				},
				{
					name: `value`,
					type: `number`,
					description: `The segment amount.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The segment colour. Empty takes the next of accent, success, warning, info and danger. Any other word is set on the segment.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `A colour that wins over the tone.`,
				},
				{
					name: `active`,
					type: `boolean`,
					optional: true,
					description: `The chosen segment. A press sets it and clears the others.`,
				},
			],
		},
		{
			name: `min`,
			type: `number`,
			default: `0`,
			description: `Low end of each value.`,
		},
		{
			name: `max`,
			type: `number`,
			default: `100`,
			description: `High end of each value.`,
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `The track follows it. Empty and any other word are horizontal.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `labelOrientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `How a legend label sits. Empty and any other word are horizontal.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `labelPosition`,
			type: `string`,
			default: `'bottom'`,
			description: `Where the legend sits against the track. block-start is top, block-end is bottom, left is start and right is end. Empty and any other word are bottom.`,
			values: [
				`top`,
				`bottom`,
				`start`,
				`end`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'multiple'`,
			description: `multiple is one shared track. linear is one rail per item. Empty and any other word are multiple.`,
			values: [`multiple`, `linear`],
		},
		{
			name: `showLegend`,
			type: `boolean`,
			default: `true`,
			description: `Labels for the segments. false leaves them out.`,
		},
		{
			name: `showIcon`,
			type: `boolean`,
			default: `false`,
			description: `The legend mark uses item.icon. Off, the mark is a colour dot.`,
		},
		{
			name: `animated`,
			type: `boolean`,
			default: `true`,
			description: `The shares ease in the first time the group shows. false paints them at once.`,
		},
		{
			name: `activeIndex`,
			type: `string`,
			default: `null`,
			description: `Written with the selected item's id, or its index when the item has no id. Nothing reads it. Selection is item.active.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes for the group.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The group name. Empty keeps Meter.`,
				},
			],
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `Hover text on the track. Empty shows none.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `meter-group:select`,
			data: {
				id: `string`,
				item: `object`,
				index: `number`,
			},
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `Intro scale-in on mount; live value writes animate flex-grow. showIcon swaps the legend mark from a color circle to <ui-icon>. orientation: horizontal | vertical (track axis). labelPosition: top | bottom | start | end (legend vs track). Aliases: block-start→top, block-end→bottom, left→start, right→end. Default bottom. labelOrientation: horizontal | vertical (legend wrap). variant: multiple (one shared track, default) | linear (one rail per item). TONE_CYCLE is exported, so a table listing the same items paints a toneless item the same.`,
		},
	],
	related: [
		`ui-usage-table`,
		`ui-bar-list`,
		`ui-progress-bar`,
	],
	author: `Universal Web`,
	date: `2026-11-25`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5bdd2f3d9d306d5997e163b684842953a0ca1ab1fc1fff6ad7717926de5fa491`,
			'index.css': `c8653d5dba82522ed39933fc5ee316635fc0f32e4d4d35f13123bb0970e84467`,
			'index.js': `026ce536528fa0c2aa26f000c579676b960ca549bb7c6b3721ef48debb35cf62`,
			'manifest.js': `8b93ae378610a17580a3bded3261f0d8731b0494d6c7224b175c090149af1387`,
		},
	},
};
export default manifest;
