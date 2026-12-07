/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-context`,
	tag: `ui-ai-context`,
	className: `UIAiContext`,
	dirName: `ai-context`,
	version: `1.1.7`,
	description: `Attached-context chip row for files, urls, and selections pinned into a prompt. size is sm, md, or lg. Past a cap, +N more expands the row and Show less collapses it. A long label is cut. The remove control names its item.`,
	category: `ai>messages>composer`,
	tags: [
		`context`,
		`chip`,
		`prompt`,
		`composer`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-context
  .state.items=\${this.state.items}
  .state.maxVisible=\${this.state.maxVisible}
  @ai-context:remove=\${this.handleRemove}></ui-ai-context>`,
			js: `// ai-context:remove detail.data is id, item.
static state = {
  items: [
    {
      id: 'file-1',
      label: 'notes.md',
      kind: 'file',
    },
  ],
  maxVisible: 3,
};
handleRemove(domEvent) {
  const removed = domEvent.detail.data.id;
  const next = [];
  const items = this.state.items;
  for (let index = 0; index < items.length; index += 1) {
    if (items[index].id !== removed) {
      next.push(items[index]);
    }
  }
  this.state.items = next;
}`,
		},
		{
			title: `Overflow`,
			html: `<ui-ai-context
  .state.items=\${this.state.items}
  .state.maxVisible=\${this.state.maxVisible}
  .state.expanded=\${this.state.contextExpanded}
  @ai-context:toggle=\${this.handleToggle}></ui-ai-context>`,
			js: `// ai-context:toggle detail.data is expanded.
static state = {
  contextExpanded: false,
  maxVisible: 3,
  items: [
    {
      id: 'file-1',
      label: 'notes.md',
      kind: 'file',
    },
    {
      id: 'file-2',
      label: 'plan.md',
      kind: 'file',
    },
    {
      id: 'url-1',
      label: 'https://example.test/spec',
      kind: 'url',
    },
    {
      id: 'sel-1',
      label: 'The selected sentence.',
      kind: 'selection',
    },
  ],
};
handleToggle(domEvent) {
  this.state.contextExpanded = domEvent.detail.data.expanded;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Attached context. Each item is { id, label, kind, icon? }.`,
			sample: [
				{
					id: `spec`,
					label: `udsp.md`,
					kind: `file`,
				},
				{
					id: `url`,
					label: `https://viat.example/udsp`,
					kind: `url`,
				},
				{
					id: `sel`,
					label: `selected route`,
					kind: `selection`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The chip's value, and the id a remove reports.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words on the chip.`,
				},
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `file, url, or selection. It picks the glyph when icon is empty. Empty and any other word draw no kind glyph.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph name. It wins over the kind.`,
				},
			],
		},
		{
			name: `maxVisible`,
			type: `number`,
			default: `0`,
			description: `Visible chip cap. 0 means unlimited. Past the cap, +N more expands the row.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'sm'`,
			description: `The chip text size for every row and the overflow chip. Empty and any other word are md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `expanded`,
			type: `boolean`,
			default: `false`,
			description: `When a cap hides items, the row shows every item and a Show less chip. It falls to false, with ai-context:toggle, when the hidden count falls to zero.`,
		},
		{
			name: `moreText`,
			type: `string`,
			default: `'more'`,
			description: `Word after the hidden count. The chip reads +N more.`,
		},
		{
			name: `lessText`,
			type: `string`,
			default: `'Show less'`,
			description: `The chip that collapses an expanded row.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--ai-context-item-max`,
			default: `24ch`,
			description: `Longest an attached item may run. Set on ui-ai-context. ch is the row's font, so the smaller chip text fits more characters than the number.`,
		},
	],
	events: [
		{
			name: `ai-context:remove`,
			data: {
				id: `string`,
				item: `object`,
			},
		},
		{
			name: `ai-context:toggle`,
			data: {
				expanded: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Remove`,
			body: `After a remove whose control held focus, focus moves to the remove now at that place in the row, once the page drops the item. Focus the page has moved elsewhere is left alone. UIAiContextItem.focusRemove() moves focus to its remove and returns whether it landed.`,
		},
	],
	related: [
		`ui-chip`,
		`ui-ai-prompt`,
		`ui-ai-suggestions`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `45064ac6a222b1a2c847058a713403baa3b4ff0ce51bbeb9462ec7dd824a5e1b`,
			'index.css': `5a2ea37d00d431f7dfdbef9bb213ecf0ab11151d230b3091f904dae1ce9a09de`,
			'index.js': `61eec7755489f0f58560503dc82b9542065275c673eb308f9e7474844a2df181`,
			'manifest.js': `641486e7373f91ca6f61776ec51ac27af2034ce67a6bdc5781eaf17b28876303`,
		},
	},
};
export default manifest;
