/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `bar-list`,
	tag: `ui-bar-list`,
	className: `UIBarList`,
	dirName: `bar-list`,
	version: `1.3.0`,
	description: `ui-bar-list — a list of horizontal bars. Each row is a label, a bar sized against the largest value, and the value at the end. Rows keep the order given. A row with an href is a link. A row color, a #hex or a chart series colour, paints that bar. Any other value leaves the list tone.`,
	examples: [
		{
			title: `Scores`,
			html: `  <ui-bar-list .state.items=\${[
    { label: '5 stars', value: 212, color: '#e65100' },
    { label: '4 stars', value: 96 },
    { label: '3 stars', value: 31 },
  ]} .state.tone=\${'accent'}></ui-bar-list>`,
			js: `  import { UIBarList } from './index.js';
  const list = new UIBarList({
    items: [{ label: 'Search', value: 9410, href: '#search' }, { label: 'Direct', value: 6120 }],
  });
  document.body.append(list);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The rows, in the order given. Each is { label, value, href? }. The list does not sort them. A row with an href is a link.`,
			sample: [
				{
					label: `Reads`,
					value: 80,
				},
				{
					label: `Writes`,
					value: 40,
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The row words. They are also the tooltip.`,
				},
				{
					name: `value`,
					type: `number`,
					description: `The amount. The longest bar is the full track, and the others take their share.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `Makes the label a link. Empty keeps it text.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `A hex or series fill for this bar. Anything else keeps the list tone.`,
				},
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `It colours the bars and their end caps. Empty and any other word are accent.`,
			values: [
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `format`,
			type: `string`,
			default: `''`,
			description: `How the value at the end of each row prints, in a house measure format: number is grouped with at most two decimals, compact is 1.2K, and percent reads a value already in percent points, so 52.1 prints 52.1%. Empty and any other word print number. A row prints in the format the list holds when it is drawn.`,
			values: [
				`number`,
				`compact`,
				`percent`,
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Bars`,
			body: `Each bar is a share of the largest value in the list, so the longest bar fills its track. A bar is never under 2% wide, so a small value still shows. The value is printed at the end of the row in format, a grouped number by default. A value that is not a number prints nothing and draws the 2% bar.`,
		},
		{
			title: `Labels`,
			body: `The label never crosses the end cap of its bar. It sits inside the bar when it fits. A label longer than its bar goes after the cap when the bar is under half the track, and is cut with an ellipsis inside the bar otherwise. The type is monospace, so the sheet works this out from the number of characters and measures nothing. Wide characters count as two. Every label carries its whole text as its tooltip, so a label that was cut can still be read by pointing at it.`,
		},
		{
			title: `Notes`,
			body: `Use it for a breakdown the reader compares by length: scores from five stars down to one, traffic by source, votes. The order is the caller order, so pass ranked items already sorted. REJECTED: sorting inside the list (a score breakdown must stay five to one); measuring each label in script (the column count does it in the sheet).`,
		},
	],
	related: [
		`ui-meter-group`,
		`ui-progress-bar`,
		`ui-rating`,
	],
	author: `Universal Web`,
	date: `2026-12-02`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `98bf24ca4c5969091aed2f686c80de617b75bbbd83c3902630a0218650ac576d`,
			'index.css': `20a82b9ab4ff6f78da7a324cc03d8f8db13b8806ca54d7119fc61c9b2d2fe5ea`,
			'index.js': `85fbd8255488b471eae4ba622d9102e93f6cf59c42c6588d9e7d7aa242d79db3`,
			'manifest.js': `baaeda51a466bd9ffea71e33ab326e3118e6bb9d701ba0a66dcbc1259405b103`,
		},
	},
};
export default manifest;
