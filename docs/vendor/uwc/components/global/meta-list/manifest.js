/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `meta-list`,
	tag: `ui-meta-list`,
	className: `UIMetaList`,
	dirName: `meta-list`,
	version: `1.1.2`,
	description: `Inline labelled meta row. Separator is presence-selected: separatorHtml (trusted markup) wins over separatorIcon (sprite name) wins over separator (any character). Empty string = no separator.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-meta-list .state.items=\${[
    { id: 'os', label: 'macOS' },
    { id: 'cpu', label: '10 cores' },
  ]}></ui-meta-list>`,
			js: `  import { UIMetaList } from './index.js';
  const host = new UIMetaList({
    items: [
      { id: 'os', label: 'macOS' },
      { id: 'cpu', label: '10 cores' },
    ],
    separatorIcon: 'chevron-right',
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Meta entries of { id?, label, time? }. time is the instant: epoch milliseconds, a Date, or a date string. A row with time shows its label, then how long ago, kept current, with the exact time as its tooltip. Each timed row has its own. A row without time shows its label.`,
			sample: [
				{
					id: `os`,
					label: `macOS`,
				},
				{
					id: `cpu`,
					label: `10 cores`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The row key.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words.`,
				},
				{
					name: `time`,
					type: `number|string|Date`,
					optional: true,
					description: `The instant. A row with time shows how long ago.`,
				},
			],
		},
		{
			name: `separator`,
			type: `string`,
			default: `'·'`,
			description: `Any character or string painted between items. '' = no character separator. Ignored when separatorIcon or separatorHtml is set.`,
		},
		{
			name: `separatorIcon`,
			type: `string`,
			default: `''`,
			description: `Lucide sprite name. Non-empty wins over separator. Empty skips icon mode (never emits an unnamed ui-icon).`,
		},
		{
			name: `separatorHtml`,
			type: `string`,
			default: `''`,
			description: `Trusted markup (innerHTML via ^html). Non-empty wins over separatorIcon and separator. NEVER pass user input — the string is not escaped. UWC .state sigils in the string are inert; slotted content on the mounted tag is the way to feed visible text.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--meta-list-separator-size`,
			default: `1ch for a character, the icon size for an icon, 1em for markup`,
			description: `The separator's box. The gap between two items is this box with --space-3 on each side, so a wider separator (a word, two characters) sets it to keep that room.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Time`,
			body: `item.time is the instant for that row: epoch milliseconds, a Date, or a date string. A row with time shows its label, then how long ago, kept current, with the exact time as its tooltip. Each timed row has its own. A row without time shows its label.`,
		},
		{
			title: `Wrapping`,
			body: `A separator belongs to the gap before its item, never to a line start. It sits in the column gap, out of the item's flow, and the list clips its own start edge, so an item that wraps starts its line with its label (the right edge under dir="rtl"). Every separator is aria-hidden: the list's items already read as separate.`,
		},
		{
			title: `Separator precedence`,
			body: `There is no mode enum. Presence selects the path: separatorHtml (non-empty) → html, else separatorIcon (non-empty) → icon, else separator (non-empty) → char, else none. data-separator on the list reflects the resolved mode (html | icon | char | none). The first row always hides its separator; the row function MUST use the itemIndex argument, never items.indexOf(item).`,
		},
		{
			title: `Trusted markup`,
			body: `separatorHtml is inserted with the ^html sigil inside the single light-row root. Do not nest a ComponentHTMLTemplate object in the row — that renders as JSON text. The key is an XSS surface: only developer-authored markup, never user input.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `fb876369515c253df7775467f2cc33e70d133de02695caa4ac876de5bd8e6bf1`,
			'index.css': `d62a4a7ab5821197571c4c1cf113459aa74186154100388ca06490357f8dcbf3`,
			'index.js': `678a56b2d4c9ecfcf6b1a4bcb46727c55c0df4ee84933103d8395b3fcf33e53c`,
			'manifest.js': `142a3829a625ec2d62136f2675601b19a4b3340a1a75d575677598449cee0fda`,
		},
	},
};
export default manifest;
