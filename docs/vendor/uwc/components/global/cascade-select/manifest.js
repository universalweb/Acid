/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `cascade-select`,
	tag: `ui-cascade-select`,
	className: `UICascadeSelect`,
	dirName: `cascade-select`,
	version: `1.2.5`,
	description: `ui-cascade-select — a ui-menu preset for a nested single selection. Groups nest in items. children is not read. display is path. deselectable is false. A leaf writes value and livePath and emits cascade-select:change { value, path, item }. path is only the inbound seed. The panel, the rows, and the open flag are ui-menu.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-cascade-select
  .state.items=\${this.state.places}
  .state.placeholder=\${'City'}
  .state.path=\${this.state.path}
  @cascade-select:change=\${this.handlePath}></ui-cascade-select>`,
			js: `// cascade-select:change detail.data is value, path, item.
// path on the event is the path that was picked. The state key path is the seed, and a pick does not write it.
static state = {
  path: [],
  places: [
    {
      label: 'Australia',
      value: 'au',
      items: [
        {
          label: 'Sydney',
          value: 'syd',
        },
        {
          label: 'Melbourne',
          value: 'mel',
        },
      ],
    },
  ],
};
handlePath(domEvent) {
  this.state.path = domEvent.detail.data.path;
}`,
		},
		{
			title: `A header`,
			html: `<ui-cascade-select
  .state.items=\${this.state.places}
  .state.placeholder=\${'City'}
  .state.path=\${this.state.path}
  @cascade-select:change=\${this.handlePath}>
  <span slot="header">Countries</span>
</ui-cascade-select>`,
			js: `// cascade-select:change detail.data is value, path, item.
static state = {
  path: [],
  places: [
    {
      label: 'Australia',
      value: 'au',
      items: [
        {
          label: 'Sydney',
          value: 'syd',
        },
      ],
    },
  ],
};
handlePath(domEvent) {
  this.state.path = domEvent.detail.data.path;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Rows. A group is { label, value, items }. A leaf is { label, value }. children is not read.`,
			sample: [
				{
					label: `Australia`,
					value: `au`,
					items: [
						{
							label: `Sydney`,
							value: `syd`,
							items: [
								{
									label: `Bondi`,
									value: `bondi`,
								},
							],
						},
						{
							label: `Melbourne`,
							value: `mel`,
						},
					],
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The row words.`,
				},
				{
					name: `value`,
					type: `string`,
					description: `The row value. A leaf commits it. A group does not.`,
				},
				{
					name: `items`,
					type: `array`,
					optional: true,
					description: `Child rows. A group has these. A leaf does not. children is not read.`,
				},
			],
		},
		{
			name: `path`,
			type: `Array<string>`,
			default: `[]`,
			description: `Inbound seed. Ancestor values, root first, leaf last. A pick does not write it. The same members are ignored. A different array replaces livePath and sets value to the leaf, or '' when the path is empty, and does not emit. A value that arrives without its path takes the path of the first leaf that holds it.`,
		},
		{
			name: `livePath`,
			type: `Array<string>`,
			default: `[]`,
			description: `The path the field shows. Seeded from path. A value that arrives without its path takes the path of the first leaf that holds it. A leaf pick, clear, and reset write this.`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The leaf value. A pick writes it. A group click does not. A value that arrives without its path takes the path of the first leaf that holds it.`,
			sample: `syd`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `'Select…'`,
			description: `Trigger text when nothing is picked.`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `Name prefix when there is no caption and no aria.label.`,
		},
		{
			name: `selection`,
			type: `string`,
			default: `'single'`,
			description: `Starts at single, one leaf. none is a command menu. multiple toggles a set. Any other word is none.`,
			values: [
				`none`,
				`single`,
				`multiple`,
			],
		},
		{
			name: `display`,
			type: `string`,
			default: `'path'`,
			description: `Starts at path. The trigger joins the picked labels with ' / '. comma joins labels. chip paints chips and applies only while multiple. leaf is the same face as comma on a single selection. Any other word is comma.`,
			values: [
				`comma`,
				`chip`,
				`path`,
			],
		},
		{
			name: `deselectable`,
			type: `boolean`,
			default: `false`,
			description: `Starts off, so a second press on the leaf does not clear it.`,
		},
		{
			name: `feature`,
			type: `string`,
			default: `'cascade-select'`,
			description: `Event prefix. The panel, the rows, and the open flag are ui-menu.`,
		},
		{
			name: `showClear`,
			type: `boolean`,
			default: `false`,
			description: `A clear control. Clear writes livePath [] and value '' and emits change.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Trigger words. They win when the slot has words, and they name the trigger.`,
		},
		{
			name: `trigger`,
			description: `Trigger content.`,
		},
		{
			name: `header`,
			description: `Panel content above the rows.`,
		},
		{
			name: `footer`,
			description: `Panel content below the rows.`,
		},
		{
			name: `empty`,
			description: `Replaces the empty message when no option is showing.`,
		},
		{
			name: `value`,
			description: `Replaces the selected label in the trigger.`,
		},
	],
	cssVars: [
		{
			name: `--menu-trigger-hit`,
			default: `unset`,
			description: `The block size of the text trigger at every size. Unset, the trigger reads --control-size for its size. The preset uses the menu sheet.`,
		},
	],
	events: [
		{
			name: `cascade-select:change`,
			data: {
				value: `string`,
				path: `array`,
				item: `object`,
			},
		},
		{
			name: `cascade-select:select`,
			data: {
				value: `string`,
				item: `object`,
				index: `number`,
				href: `string`,
				path: `array`,
			},
		},
		{
			name: `cascade-select:group-change`,
			data: {
				item: `object`,
				path: `array`,
			},
		},
		{
			name: `cascade-select:open`,
		},
		{
			name: `cascade-select:close`,
		},
	],
	sections: [
		{
			title: `Surface`,
			body: `Groups nest in items. The class sets selection single, display path, feature cascade-select, deselectable false, placeholder Select…, and text empty. showClear and fullwidth stay off unless authored. A sized host sizes the field. fullwidth is the fluid field. A leaf pick writes value and livePath and does not write path. A value that arrives without its path takes the path of the first leaf that holds it. Re-applying the same path members leaves the pick. A group click does not commit. The behaviour table is on ui-menu, cascade-select section.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `332fb2db4db396db4f83cd53cd5cea0308604e2a549f314421f56b8de120ae1d`,
			'index.css': `062cb640267feed48ce164f6c764b399136ca2f141de1432764637d6b649fe5b`,
			'index.js': `3d8ddcd290cd30b6efce7b77ac864d4538119e27baaaa33e9e2a0ef5deb84ceb`,
			'manifest.js': `97cc6d28ec0205b4b90bab4c2fb01fb01b6568013544391964c50eacbb9ec8b2`,
		},
	},
};
export default manifest;
