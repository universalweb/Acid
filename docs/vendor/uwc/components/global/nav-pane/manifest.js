/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `nav-pane`,
	tag: `ui-nav-pane`,
	className: `UINavPane`,
	dirName: `nav-pane`,
	version: `1.2.3`,
	description: `One sliding content pane inside ui-nav-section. Owns built-in links via list(ui-nav-link), columns of links via list(ui-nav-group), and a default slot for rich views, all inside a ui-section. A wide pane runs its panel's width and holds its content to the measure.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-nav-pane
  .state.aria=\${this.state.aria}
  .state.links=\${this.state.links}
  @nav-pane:select=\${this.handleSelect}></ui-nav-pane>`,
			js: `// nav-pane:select detail.data is id, item, index, href, panelId.
static state = {
  aria: {
    label: 'Menu',
  },
  links: [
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
  picked: '',
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.href;
}`,
		},
	],
	attributes: [
		{
			name: `panelId`,
			type: `string`,
			default: `''`,
			description: `Stable pane id. list() items that carry id are bridged into panelId (id is a forbidden Element prototype state key). Parent stamps this from the item id/label.`,
		},
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `Reads and writes panelId. A list item's id uses this getter, because id is a forbidden Element prototype state key.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The region name defaults to panelId, then Menu. aria.label overrides it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The region name. Empty keeps panelId, then Menu.`,
				},
			],
		},
		{
			name: `panelIndex`,
			type: `number`,
			default: `0`,
			description: `Index among panel-capable items. Parent stamps at item-sync time.`,
		},
		{
			name: `links`,
			type: `array`,
			default: `[]`,
			description: `Built-in rows, painted with list(ui-nav-link). Empty leaves the list out. Each row takes its linkId (the link's id) and itemIndex as row state; the link objects are not written to.`,
			sample: [
				{
					id: `home`,
					label: `Home`,
					href: `/home`,
					icon: `house`,
				},
				{
					id: `notes`,
					label: `Notes`,
					href: `/notes`,
					icon: `file-text`,
				},
				{
					id: `settings`,
					label: `Settings`,
					href: `/settings`,
					icon: `settings`,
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
			],
		},
		{
			name: `groups`,
			type: `array`,
			default: `[]`,
			description: `Columns of links, each { id, label, items }, painted with list(ui-nav-group) and collapsible false: the label an overline heading over every row. Empty leaves the columns out. Columns keep 11rem and fill from the start edge, so a panel of a few lists leaves the tracks it does not use empty at its end.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The column id.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The overline heading.`,
				},
				{
					name: `items`,
					type: `array`,
					description: `The column links.`,
				},
			],
		},
		{
			name: `wide`,
			type: `boolean`,
			default: `false`,
			description: `ui-nav-section stamps it while its panel opens wide (panelWidth strip, bar or full). The host takes data-wide and runs the panel's width, and its ui-section holds the content to the measure with sm padding. Each link's inline padding hangs past the content edge, so the words of every column start on it. Otherwise the section fills, unpadded.`,
		},
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `Open pane. Parent stamps at open/switch time; reflected onto the host via applySlideFlags.`,
		},
		{
			name: `slideOffset`,
			type: `number`,
			default: `0`,
			description: `Distance from the open panel in pane-track units (0 = active). Parent stamps.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Rich view. Named light-DOM children on ui-nav-section (slot='products') are moved into the matching pane's default slot.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `nav-pane:select`,
			data: {
				id: `string`,
				item: `object`,
				index: `number`,
				href: `string`,
				panelId: `string`,
			},
		},
	],
	sections: [
		{
			title: `Compose / do not confuse`,
			body: `Child of \`ui-nav-section\` (filter of panel-capable items). Forwards \`nav-link:select\` from the built-in links list, the columns, AND slotted rich views that contain \`ui-nav-link\`.

Do not reuse this pane for \`ui-menubar\`. Menubar panes own \`ui-menu-item\` rows; this pane's policy is nav-links + a default slot.`,
		},
	],
	related: [
		`ui-nav-section`,
		`ui-nav-group`,
		`ui-section`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `c9e15708bc3ca0fd51ea15abe7c6364d5952a70d982d057c1aae41583a4e9f32`,
			'index.css': `954f178e6efc71cb6bd824327860b6934264f379f7523e6eef24f5d880a3889b`,
			'index.js': `6aa54540bdddb8760b6d909d7337ec6e40acfbea4143c86e62481b1257dc38b3`,
			'manifest.js': `df513ef91abedea8beaf6a6a5343de56c81977b4d6651b82a1375a2d92deb11c`,
		},
	},
};
export default manifest;
