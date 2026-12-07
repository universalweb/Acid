/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-session-list`,
	tag: `ui-ai-session-list`,
	className: `UIAiSessionList`,
	dirName: `ai-session-list`,
	version: `1.1.1`,
	description: `Session list for a chat sidebar with date grouping, search, pin, in-place edit, and remove. Each session is a ui-item row that leads with the session's icon (message-square when it names none). A pinned session marks its top inline-end corner with a small pin in every state, and every row's actions stop short of that corner. The pin action shows a pin on a pinned row and a crossed-out pin on any other. Edit opens an editor in the row: an icon picker (ui-menu) beside the name field (ui-inplace with Save and Cancel). Save, Enter, or focus leaving the editor commits the name and the icon together as ai-session-list:edit; Cancel or Escape drops both, and an empty name keeps the old one. While editing, the row is not a button and its actions hide. The host owns items: UIAiSessionList.nextItems(items, event) returns the next array for a pin (toggle), edit, or remove event, with a new row object so a .state.items binding repaints. Rows pad by the spacing standard's row role; regions sit md apart, a date heading xs above its rows, rows 2xs apart.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-session-list
  .state.items=\${this.state.items}
  @ai-session-list:pin=\${this.handlePin}
  @ai-session-list:edit=\${this.handleEdit}
  @ai-session-list:remove=\${this.handleRemove}></ui-ai-session-list>`,
			js: `// ai-session-list:pin detail.data is id, item.
// ai-session-list:edit detail.data is id, label, icon, item.
// ai-session-list:remove detail.data is id, item.
// UIAiSessionList.nextItems is the list's own method. The app owns items.
static state = {
  items: [
    {
      id: 's1',
      label: 'Ship the row',
      updatedAt: '2026-10-13T12:00:00Z',
    },
  ],
};
handlePin(domEvent) {
  this.state.items = UIAiSessionList.nextItems(this.state.items, domEvent);
}
handleEdit(domEvent) {
  this.state.items = UIAiSessionList.nextItems(this.state.items, domEvent);
}
handleRemove(domEvent) {
  this.state.items = UIAiSessionList.nextItems(this.state.items, domEvent);
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `{ id, label, icon?, updatedAt, pinned?, unread? }. icon is an icon name. SESSION_ICONS (exported) is the set the editor offers.`,
			sample: [
				{
					id: `live`,
					label: `Swap quote`,
					icon: `coins`,
					updatedAt: 1790089200000,
				},
				{
					id: `relay`,
					label: `Relay notes`,
					icon: `lightbulb`,
					updatedAt: 1790013600000,
					pinned: true,
				},
				{
					id: `settle`,
					label: `Settlement path`,
					icon: `chart-line`,
					updatedAt: 1789754400000,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The session id. A press, a pin, an edit, and a remove all report it.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The session name. The search matches it.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `An icon name. Empty uses message-square.`,
				},
				{
					name: `updatedAt`,
					type: `string|number`,
					optional: true,
					description: `When the session changed. It picks Today, Yesterday, the week, or older.`,
				},
				{
					name: `pinned`,
					type: `boolean`,
					optional: true,
					description: `The row wears a pin and says Pinned.`,
				},
				{
					name: `unread`,
					type: `boolean`,
					optional: true,
					description: `The row shows an unread dot.`,
				},
			],
		},
		{
			name: `query`,
			type: `string`,
			default: `''`,
			description: `Search filter over labels. Typing in the list's own field writes it.`,
		},
		{
			name: `search`,
			type: `boolean`,
			default: `true`,
			description: `The list's own search field. false leaves it out of the DOM, for a host whose search sits elsewhere; that host may still drive query.`,
		},
		{
			name: `activeIndex`,
			type: `string`,
			default: `''`,
			description: `Selected item id. A press writes it. Empty selects nothing.`,
			sample: `live`,
		},
		{
			name: `now`,
			type: `number`,
			default: `0`,
			description: `Clock override in ms. 0 uses Date.now().`,
			sample: 1790092800000,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-session-list:select`,
			data: {
				id: `string`,
				item: `object`,
			},
		},
		{
			name: `ai-session-list:pin`,
			data: {
				id: `string`,
				item: `object`,
			},
		},
		{
			name: `ai-session-list:edit`,
			data: {
				id: `string`,
				label: `string`,
				icon: `string`,
				item: `object`,
			},
		},
		{
			name: `ai-session-list:remove`,
			data: {
				id: `string`,
				item: `object`,
			},
		},
	],
	sections: [
		{
			title: `Session row`,
			body: `Sessions are that same \`ui-item\` row: size \`sm\` padded by the row-role tokens, \`current\` when selected, the session's own icon as the lead (\`icon\`, default message-square), a title and a description, actions in the actions slot, and a small corner pin when pinned. Edit swaps the title for a \`ui-inplace\` holding a \`ui-menu\` icon picker and the name field; the row is not \`interactive\` while editing, and Save emits one \`ai-session-list:edit { id, label, icon }\`. Hosts write back with \`UIAiSessionList.nextItems(items, event)\`. The row re-emits \`ai-session-item:select\` and does not stop \`item:select\`. A section head is an overline in the default text tone plus a decorative \`ui-divider\`, not a labelled separator.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `8fc8f4c5fa3c02294e83f9884fd21ea947115bb2b6f92a3a272b743b2fe8705f`,
			'index.css': `02e3a5b0c507cec8918ce90ab903ba21311b32c562ff782d0e73679862540292`,
			'index.js': `2fe8815ee9f9ef3282751ebbcc3d8b7635efeca0d3aff78ada1b2d77aa8a88a0`,
			'manifest.js': `506bbe79778d48e6dcfe375ebcced5cb9d1ab5ea521699f3f1cfec09db8be18f`,
		},
	},
};
export default manifest;
