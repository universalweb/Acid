/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `usage-table`,
	tag: `ui-usage-table`,
	className: `UIUsageTable`,
	dirName: `usage-table`,
	version: `1.1.3`,
	description: `A table of how a whole is used. Each part is a row with its amount and share, the title area totals them against limit, and a meter fills to the used share.`,
	category: `base>data>metrics`,
	tags: [
		`usage`,
		`breakdown`,
		`progress`,
		`meter`,
		`share`,
		`context`,
		`quota`,
		`storage`,
		`budget`,
		`capacity`,
	],
	examples: [
		{
			title: `Context window`,
			html: `<ui-usage-table
  .state.heading=\${this.state.heading}
  .state.limit=\${this.state.limit}
  .state.valueHeading=\${this.state.valueHeading}
  .state.items=\${this.state.parts}
  @usage-table:select=\${this.handlePart}></ui-usage-table>`,
			js: `// detail.data: { id, item, index, free } — item is your part, null for the free row
static state = {
  heading: 'Context',
  limit: 200000,
  valueHeading: 'Tokens',
  picked: '',
  parts: [
    { id: 'system', label: 'System prompt', icon: 'scroll-text', tone: 'info', value: 3100 },
    { id: 'tools', label: 'Tool definitions', icon: 'wrench', tone: 'accent', value: 11800 },
    { id: 'messages', label: 'Messages', icon: 'messages-square', tone: 'success', value: 30300 },
  ],
};
handlePart(domEvent) {
  this.state.picked = domEvent.detail.data.item?.label ?? 'Free space';
}`,
		},
		{
			title: `Segments and share bars`,
			html: `<ui-usage-table
  .state.heading=\${this.state.heading}
  .state.limit=\${this.state.limit}
  .state.meter=\${this.state.meter}
  .state.share=\${this.state.share}
  .state.sort=\${this.state.sort}
  .state.items=\${this.state.parts}></ui-usage-table>`,
			js: `static state = {
  heading: 'Context',
  limit: 200000,
  meter: 'segments',
  share: 'bar',
  sort: 'desc',
  parts: [
    { id: 'system', label: 'System prompt', icon: 'scroll-text', value: 3100 },
    { id: 'tools', label: 'Tool definitions', icon: 'wrench', value: 11800 },
    { id: 'messages', label: 'Messages', icon: 'messages-square', value: 30300 },
  ],
};`,
		},
		{
			title: `Storage with a formatter`,
			html: `<ui-usage-table
  .state.heading=\${this.state.heading}
  .state.limit=\${this.state.limit}
  .state.valueHeading=\${this.state.valueHeading}
  .state.ramp=\${this.state.ramp}
  .state.formatValue=\${() => {
    return this.formatSize;
  }}
  .state.items=\${this.state.volumes}></ui-usage-table>`,
			js: `static state = {
  heading: 'Storage',
  limit: 512e9,
  valueHeading: 'Size',
  ramp: 'heat',
  volumes: [
    { id: 'apps', label: 'Applications', icon: 'app-window', tone: 'info', value: 96e9 },
    { id: 'photos', label: 'Photos', icon: 'image', tone: 'accent', value: 214e9 },
    { id: 'system', label: 'System', icon: 'cpu', tone: 'warning', value: 61e9 },
  ],
};
formatSize(value) {
  return \`\${(value / 1e9).toFixed(1)} GB\`;
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Title text at the start of the title area. The meter's accessible name is "<heading> used".`,
			sample: `Storage`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The parts: { id, label, value, icon?, tone? }. value is a number; one that is not finite or not above zero counts as 0. tone colours the icon, the share bar and the segment. muted and subtle fill as neutral. A part with no tone takes the bar's tone, or the meter-group cycle when meter is segments.`,
			sample: [
				{
					id: `code`,
					label: `Code`,
					value: 40,
				},
				{
					id: `assets`,
					label: `Assets`,
					value: 25,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The part id.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The part name.`,
				},
				{
					name: `value`,
					type: `number`,
					description: `The amount used. One that is not finite or not above zero counts as 0.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name before the label.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The part's colour. muted and subtle fill as neutral, and a neutral icon paints muted. Any other word is set on the icon and the bar.`,
				},
			],
		},
		{
			name: `limit`,
			type: `number`,
			default: `0`,
			description: `The whole the parts fill: a context window, a disk, a budget. A positive limit shows "used of limit", the bar and the free row. 0 measures each share against the sum, prints the used total alone and hides the bar.`,
			sample: 100,
		},
		{
			name: `labelHeading`,
			type: `string`,
			default: `'Part'`,
			description: `Header of the label column.`,
		},
		{
			name: `valueHeading`,
			type: `string`,
			default: `'Amount'`,
			description: `Header of the amount column: Tokens, Size, Spent.`,
		},
		{
			name: `shareHeading`,
			type: `string`,
			default: `'Share'`,
			description: `Header of the share column.`,
		},
		{
			name: `share`,
			type: `string`,
			default: `'text'`,
			description: `text prints each share. bar puts a hairline bar in the part's tone before the text. none, and any other word, drops the column. A share above zero never prints 0% (it reads <1%), and one short of the whole never prints 100% (it reads >99%).`,
			values: [
				`text`,
				`bar`,
				`none`,
			],
		},
		{
			name: `meter`,
			type: `string`,
			default: `'bar'`,
			description: `bar is one ui-progress-bar at the used share, and it needs a positive limit. segments is a ui-meter-group with one segment per part and the free share as the empty track. A part with no tone takes the meter-group tone cycle, in the table too. none, and any other word, shows no meter.`,
			values: [
				`bar`,
				`segments`,
				`none`,
			],
		},
		{
			name: `meterSize`,
			type: `string`,
			default: `'sm'`,
			description: `The bar's size. Any other word is md.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `The bar's tone, and the share bar of a part with no tone. Empty is accent. cyan is accent. Any other word paints that same cyan.`,
			values: [
				``,
				`primary`,
				`accent`,
				`success`,
				`danger`,
				`warning`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `ramp`,
			type: `string`,
			default: `''`,
			description: `Empty keeps the tone. heat warms the bar as it fills: the text colour up to half, then blue, yellow and orange, and red from 90%. Any other word keeps the tone.`,
			values: [``, `heat`],
		},
		{
			name: `meterAria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes for the meter, forwarded as its aria. An empty label reads "<heading> used", or "Used" with no heading.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The meter name. Empty reads "<heading> used", or "Used" with no heading.`,
				},
			],
		},
		{
			name: `showTotal`,
			type: `boolean`,
			default: `true`,
			description: `The total at the end of the title row: "45.2K of 200K", or the used total alone when limit is 0. It takes the danger ink once the parts pass limit.`,
		},
		{
			name: `showFree`,
			type: `boolean`,
			default: `true`,
			description: `A last row for what limit leaves over. It shows only while the parts are under a positive limit.`,
		},
		{
			name: `freeLabel`,
			type: `string`,
			default: `'Free space'`,
			description: `Label of the free row.`,
		},
		{
			name: `freeIcon`,
			type: `string`,
			default: `'circle-dashed'`,
			description: `ui-icon name of the free row, painted in the muted tone. Empty paints none.`,
		},
		{
			name: `sort`,
			type: `string`,
			default: `'none'`,
			description: `desc and asc order the parts by value. none, and any other word, keeps the given order. The free row stays last.`,
			values: [
				`none`,
				`desc`,
				`asc`,
			],
		},
		{
			name: `density`,
			type: `string`,
			default: `'sm'`,
			description: `Cell padding, forwarded to ui-table. sm and lg change the padding. md, and any other word, keep the md padding.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'Nothing used yet.'`,
			description: `Shown when there are no rows: no parts and no free row.`,
		},
		{
			name: `formatValue`,
			type: `function|null`,
			default: `null`,
			description: `(value) => string for every amount and the total. It is called with the value alone. null prints the compact form: 4.5K, 1.2M. Pass it through a computed that returns the function, because a function in a template spot runs.`,
		},
	],
	slots: [
		{
			name: `caption`,
			description: `Content for the end of the title row, before the total: a control, a note. The title area shows it even when the total is off.`,
		},
	],
	cssVars: [
		{
			name: `--usage-table-share-bar-size`,
			default: `4rem`,
			description: `Largest inline size of the hairline bar in a share cell when share is bar. A wide table grows the bar to it from spare room; a narrow one shrinks it toward 1.5rem before a label wraps.`,
		},
	],
	events: [
		{
			name: `usage-table:select`,
			data: {
				id: `string|null`,
				item: `object|null`,
				index: `number`,
				free: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `What it derives`,
			body: `Hand it parts and a limit. The component sums the parts, prints each amount and share, adds the free row, writes "used of limit" in the title row and fills the meter, so a live count only rewrites items. A row press emits usage-table:select with your part and its index in items; the free row sends item null, index -1 and free true. With meter segments, a segment press emits the same event, and a second press on that segment clears it with index -1. The table's own table:row-click and the meter's meter-group:select stop at the component.`,
		},
		{
			title: `Share`,
			body: `usageShare(items, limit) returns { used, limit, percent }. used sums the finite positive values of object items and skips anything else. limit is the whole, or 0 when it is not above zero, and then percent is 0. percent is the used share held to 0..100. shareText(percent) is that share in words: 0%, <1% above zero, the rounded percent, >99% short of the whole, or 100%. The meter and ui-ai-prompt's ring both read usageShare.`,
		},
		{
			title: `Recipes`,
			body: `Context window: valueHeading Tokens, limit the model's window, ramp heat. Storage: valueHeading Size, formatValue in GB, limit the disk. Budget: valueHeading Spent, formatValue a currency formatter, limit the budget. Composition with no whole: limit 0 and meter segments, so the track is the parts alone.`,
		},
	],
	related: [
		`ui-table`,
		`ui-progress-bar`,
		`ui-meter-group`,
		`ui-ai-usage`,
		`ui-ai-prompt`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `3380e914a2d7013edd3761292fed7e1170a0bc467cd949cf654981456b850cfa`,
			'index.css': `feaffc62f255987b819d4fbb8eb3bf8ee1d1c8a9c0a054561d8d5f364ffa3ca0`,
			'index.js': `25ff712f5edfeff1cb2c15102a2bf750839e9fe082fb9379ce1106bb49d1a2a2`,
			'manifest.js': `c6ac3e8ade59cc0a6d705aa7c07a67bed3dac76c4f35cc4514bedf40a3596eca`,
		},
	},
};
export default manifest;
