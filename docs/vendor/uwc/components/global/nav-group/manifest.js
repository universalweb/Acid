/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `nav-group`,
	tag: `ui-nav-group`,
	className: `UINavGroup`,
	dirName: `nav-group`,
	version: `1.3.3`,
	description: `One collapsible group of links in a navigation rail, or one column of a wide navigation panel, under its label. The rail is a vertical ui-nav-rail; with collapsible false it is a column of a ui-nav-section wide panel, and its label is an overline heading over every row. Composes ui-collapsible + list() of ui-nav-link, or of nested ui-nav-group when an item itself carries items.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-nav-group
  .state.label=\${'Library'}
  .state.items=\${this.state.items}
  @nav-group:toggle=\${this.handleToggle}></ui-nav-group>`,
			js: `// nav-group:toggle detail.data is id, open.
// nav-group:flyout detail.data is id.
static state = {
  open: false,
  items: [
    {
      id: 'home',
      label: 'Home',
      href: '/home',
    },
    {
      id: 'notes',
      label: 'Notes',
      href: '/notes',
    },
  ],
};
handleToggle(domEvent) {
  this.state.open = domEvent.detail.data.open;
}`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `Group id. Emitted on nav-group:toggle and nav-group:flyout.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Heading passed to the inner ui-collapsible. With collapsible false, the column's overline heading; empty draws none.`,
			sample: `Layout`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Icon name passed to the inner ui-collapsible.`,
			sample: `layout-dashboard`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `Expanded. Closed groups filter() their children out of the tree; opening notifies items so the keep predicate remounts this group only.`,
			sample: true,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes forwarded to the inner summary. aria.description replaces the count description, so a rail can say how many rows the badge stands for.`,
			fields: [
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `Replaces the count as the summary description.`,
				},
			],
		},
		{
			name: `count`,
			type: `number`,
			default: `0`,
			description: `Count badge on the collapsible heading. The badge is hidden from the summary's name. aria.description replaces the count as the summary's description.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Child rows. A row whose items is an array is a folder, drawn as a nested ui-nav-group. Any other row is a ui-nav-link. A level may mix both: its folders come first, then its links, each in the order they were given. Keyed by linkId ?? id ?? index. A link row takes its linkId and itemIndex as row state, so a pick reports the link's own id and position; the link objects are not written to. A nested group takes the rail, guides and a depth one deeper, through rowState. The rows sit in a column with gap sm, 2xs in a column.`,
			sample: [
				{
					linkId: `surface`,
					label: `Surface`,
					href: `#surface`,
					icon: `square`,
				},
				{
					linkId: `stack`,
					label: `Stack`,
					href: `#stack`,
					icon: `layers`,
				},
				{
					linkId: `button`,
					label: `Button`,
					href: `#button`,
					icon: `mouse-pointer-click`,
				},
			],
			fields: [
				{
					name: `linkId`,
					type: `string`,
					optional: true,
					description: `The row id.`,
				},
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Bridged into linkId. id is a forbidden state key.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The row label.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line. Empty draws none.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The address. Empty is #.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph. Empty draws none.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `A tooltip that differs from the label. Empty uses the label while it is cut.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `Blocks the press.`,
				},
				{
					name: `active`,
					type: `boolean`,
					optional: true,
					description: `The current page.`,
				},
				{
					name: `count`,
					type: `number`,
					optional: true,
					description: `A badge. 0 draws none.`,
				},
				{
					name: `native`,
					type: `boolean`,
					optional: true,
					description: `An unmodified click keeps the browser navigation.`,
				},
				{
					name: `open`,
					type: `boolean`,
					optional: true,
					description: `A folder is expanded.`,
				},
				{
					name: `items`,
					type: `array`,
					optional: true,
					description: `Child rows. Present, the row is a nested group.`,
				},
				{
					name: `collapsible`,
					type: `boolean`,
					optional: true,
					description: `False draws a folder as an overline.`,
				},
			],
		},
		{
			name: `collapsible`,
			type: `boolean`,
			default: `true`,
			description: `false draws no disclosure: the label is an overline heading over every row, which shows whether open is set or not. ui-nav-pane sets it on each column of a wide panel.`,
		},
		{
			name: `rail`,
			type: `string`,
			default: `''`,
			description: `The rail this group sits in: full or slim, empty outside one. ui-nav-rail sets it. Empty leaves data-rail off the inner ui-collapsible and passes rail '' to each row. full and slim set data-rail on that collapsible and on each row, including a nested group. Any other word is set on that collapsible.`,
			values: [
				``,
				`full`,
				`slim`,
			],
		},
		{
			name: `guides`,
			type: `boolean`,
			default: `false`,
			description: `Draws a guide down each open level, under the icon of the group that holds it. A parent hands guides down through rowState, and this group hands them to each nested group the same way.`,
		},
		{
			name: `depth`,
			type: `number`,
			default: `0`,
			description: `How deep the group sits. 0 at the top. A parent group sets it through rowState, one deeper than its own. The open level reads it as data-depth, which picks the guide colour.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--nav-link-padding-inline`,
			default: `0.75rem`,
			description: `The links' inline padding. A column's heading starts this far in, where the link words do.`,
		},
		{
			name: `--nav-guide-indent`,
			default: `1.05rem`,
			description: `How far an open level's rows step in. The guide runs down that room, centred under the holding group's icon.`,
		},
		{
			name: `--nav-guide-width`,
			default: `1px`,
			description: `Thickness of the guide.`,
		},
		{
			name: `--nav-guide-color`,
			default: `color-mix(in oklab, var(--text-main) 14%, transparent)`,
			description: `Guide colour past the sixth level, and for any level whose own colour is left unset.`,
		},
		{
			name: `--nav-guide-color-1`,
			default: `var(--nav-guide-color, color-mix(in oklab, var(--text-main) 14%, transparent))`,
			description: `Guide colour under a top group, depth 0.`,
		},
		{
			name: `--nav-guide-color-2`,
			default: `var(--nav-guide-color, color-mix(in oklab, var(--text-main) 14%, transparent))`,
			description: `Guide colour at depth 1.`,
		},
		{
			name: `--nav-guide-color-3`,
			default: `var(--nav-guide-color, color-mix(in oklab, var(--text-main) 14%, transparent))`,
			description: `Guide colour at depth 2.`,
		},
		{
			name: `--nav-guide-color-4`,
			default: `var(--nav-guide-color, color-mix(in oklab, var(--text-main) 14%, transparent))`,
			description: `Guide colour at depth 3.`,
		},
		{
			name: `--nav-guide-color-5`,
			default: `var(--nav-guide-color, color-mix(in oklab, var(--text-main) 14%, transparent))`,
			description: `Guide colour at depth 4.`,
		},
		{
			name: `--nav-guide-color-6`,
			default: `var(--nav-guide-color, color-mix(in oklab, var(--text-main) 14%, transparent))`,
			description: `Guide colour at depth 5.`,
		},
		{
			name: `--nav-guide-active-color`,
			default: `color-mix(in oklab, var(--cyan, var(--teal)) 65%, transparent)`,
			description: `Guide colour of the level that holds the active link. A direct link of that group.`,
		},
	],
	events: [
		{
			name: `nav-group:toggle`,
			data: {
				id: `string`,
				open: `boolean`,
			},
		},
		{
			name: `nav-group:flyout`,
			data: {
				id: `string`,
			},
		},
	],
	sections: [
		{
			title: `Compose / do not confuse`,
			body: `Lives inside \`ui-nav-rail\`, where it owns one \`ui-collapsible\`, or inside \`ui-nav-pane\` as a column (\`collapsible\` false), where it owns none. Nested collapse is per-group \`open\` — a child toggle does not write this group's open.

\`nav-group:flyout\` fires when \`rail\` is slim. A slim click reads \`state.rail\`.

Do not use \`ui-nav-section\` for a vertical accordion rail — that is the horizontal hover mega-nav.`,
		},
		{
			title: `Guides`,
			body: `With \`guides\` on, each open level's rows step in by \`--nav-guide-indent\` and a guide runs down that room, centred under the icon of the group that holds them. The line is \`--nav-guide-width\`. Colour is per level: \`--nav-guide-color-1\` under a top group, through \`--nav-guide-color-6\`, and \`--nav-guide-color\` past that and for any level left unset. The level whose own link is active takes \`--nav-guide-active-color\`. Set the colours on the rail or any ancestor. The room and the line ease out with \`--nav-fold\`, so a slim rail shows neither. A parent hands \`guides\` and \`depth\` to each nested group through \`rowState\`. A level may mix folders and links: folders first, then links, each in the order they were given. A column (\`collapsible\` false) lists its rows and hands the guides down, and draws no guide of its own.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `013468074fff5c643665b0a14cebcdb9a98ffee49e536fc7c367c7a1bab0d191`,
			'index.css': `24556ce8681c124d2fb48b2591cb8086a1db584350788031cea8be49e2f9eea5`,
			'index.js': `613810ea0a50abee634fd5efb45dfb26fe343e5661566302fcf8ee16cacdac7b`,
			'manifest.js': `6666cc4953cfd6f8091b0b3af2e7b1675bb5a6d02fba1d5f542cbe4416ba73b0`,
		},
	},
};
export default manifest;
