/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `tree-select`,
	tag: `ui-tree-select`,
	className: `UITreeSelect`,
	dirName: `tree-select`,
	version: `1.2.0`,
	description: `ui-tree-select — form select over hierarchical tree data. Trigger + overlay; the panel hosts <ui-tree> (no second flatten). The panel is \`popover="auto"\` so it paints in the top layer (escapes preview \`.demo\` paint-contain / overflow clip).`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-tree-select
  .state.items=\${this.state.nodes}
  .state.placeholder=\${'Pick a file'}
  .state.value=\${this.state.path}
  @tree-select:change=\${this.handlePick}></ui-tree-select>`,
			js: `// tree-select:change detail.data is value, item.
static state = {
  path: '',
  nodes: [
    {
      id: 'core',
      label: 'Core',
      children: [
        {
          id: 'base',
          label: 'base.js',
        },
      ],
    },
  ],
};
handlePick(domEvent) {
  this.state.path = domEvent.detail.data.value;
}`,
		},
		{
			title: `A filter`,
			html: `<ui-tree-select
  .state.items=\${this.state.nodes}
  .state.query=\${this.state.query}
  .state.value=\${this.state.path}
  @tree-select:input=\${this.handleQuery}
  @tree-select:change=\${this.handlePick}></ui-tree-select>`,
			js: `// tree-select:input detail.data is value. It is the filter text.
// tree-select:change detail.data is value, item.
static state = {
  path: '',
  query: '',
  nodes: [
    {
      id: 'core',
      label: 'Core',
      children: [
        {
          id: 'base',
          label: 'base.js',
        },
      ],
    },
  ],
};
handleQuery(domEvent) {
  this.state.query = domEvent.detail.data.value;
}
handlePick(domEvent) {
  this.state.path = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Tree nodes. A branch is { id, label, children }. A leaf omits children.`,
			sample: [
				{
					id: `core`,
					label: `Core`,
					children: [
						{
							id: `base`,
							label: `base.js`,
							children: [
								{
									id: `util`,
									label: `util.js`,
								},
							],
						},
						{
							id: `keys`,
							label: `keys.js`,
						},
					],
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The node id. Empty keeps value.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words. Empty keeps value, then id.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The selection value. Empty keeps id.`,
				},
				{
					name: `children`,
					type: `array`,
					optional: true,
					description: `The child nodes. A leaf omits them.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `True blocks the node.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The picked node path. A pick writes it and emits tree-select:change.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `'Select…'`,
			description: `Trigger text when nothing is picked.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `The panel is showing. The popover writes it back.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The trigger does not open.`,
		},
		{
			name: `query`,
			type: `string`,
			default: `''`,
			description: `Filter text. Typing writes it and emits tree-select:input.`,
		},
		{
			name: `expandDepth`,
			type: `number`,
			default: `1`,
			description: `How many levels start open.`,
		},
		{
			name: `branchPress`,
			type: `string`,
			default: `'toggle'`,
			description: `What a press on a branch row in the panel does. toggle opens or closes it and picks nothing. select picks a branch with a press, and the caret opens it. both opens it and picks it. Any other word is both. Enter picks the focused branch, and under a filter a press picks it.`,
			values: [
				`both`,
				`toggle`,
				`select`,
			],
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'No matches.'`,
			description: `Text when the filter matches nothing.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. The submitted value is the path.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an empty path.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `tree-select:input`,
			data: {
				value: `string`,
			},
		},
		{
			name: `tree-select:change`,
			data: {
				value: `string`,
				item: `object`,
			},
		},
		{
			name: `tree-select:open`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `tree-select:close`,
			data: {
				open: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends FormControl. The model is the path string. An empty path submits nothing. The trigger is the anchor, and a fieldset disable blocks opening.`,
		},
		{
			title: `Notes`,
			body: `HideOnScroll dismisses on any ancestor scroller, including shadow-tree stage scroll.`,
		},
		{
			title: `Surface`,
			body: `Never add a second surface: the panel hosts \`<ui-tree>\`; \`ui-tree\` holds \`ui-tree-node\` rows. state.open is the shared open flag in core/dom/openFlag.js. True shows the panel, false hides it, and the popover toggle writes it back. A disabled control forces it false. A programmatic open does not emit tree-select:open. The toggle still does. An open panel registers on the layer stack, and Escape closes that panel alone. The panel wears the shared popover motion (core/dom/popover-motion.css): it grows out of its anchor on a spring and leaves quicker on --ease-in, held in the top layer through the leave. It opens on :popover-open.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `27229677bc84434ecc5c57e3789c2a7be76d33542678a8f5c2a4d97a4efdfa92`,
			'index.css': `1ff61139a7144c69f3e302323bf47b545341a56254ed227fe33215c8f4af32fe`,
			'index.js': `ff29aa008ca66dc5c71304ecb05791df350fdc703ac77b1ef362abcdddaeb094`,
			'manifest.js': `c208b084b366023c04e2d79795704af12ce90ef14c9de23f668e8cf00796baf6`,
		},
	},
};
export default manifest;
