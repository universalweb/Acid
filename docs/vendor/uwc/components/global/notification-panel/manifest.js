/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `notification-panel`,
	tag: `ui-notification-panel`,
	className: `UINotificationPanel`,
	dirName: `notification-panel`,
	version: `2.2.2`,
	description: `ui-notification-panel — history pane for notifications. Composes ui-drawer (dragToClose, floor variant). The sheet is the top layer. This panel does not add a second popover. showFilter adds an All and Unread choice, showKindFilter adds a multi-select kind filter at its end (a search, A to Z), and the actions slot puts a host's own controls in the sheet header.`,
	examples: [
		{
			title: `Open`,
			html: `<button type="button" @click=\${this.handleOpen}>Open</button>
<ui-notification-panel
  .state.open=\${this.state.open}
  .state.heading=\${'Notifications'}
  .state.items=\${this.state.items}
  @notification-panel:close=\${this.handleClose}></ui-notification-panel>`,
			js: `// notification-panel:close detail.data is open.
static state = {
  open: false,
  items: [
    {
      id: 'note-1',
      itemId: 'note-1',
      heading: 'Quote',
      message: 'The yard is open.',
    },
  ],
};
handleOpen() {
  this.state.open = true;
}
handleClose() {
  this.state.open = false;
}`,
		},
		{
			title: `Clear`,
			html: `<ui-notification-panel
  .state.items=\${this.state.items}
  .state.showClear=\${true}
  @notification-panel:clear=\${this.handleClear}></ui-notification-panel>`,
			js: `// notification-panel:clear detail.data is empty.
static state = {
  items: [
    {
      id: 'note-1',
      itemId: 'note-1',
      heading: 'Quote',
      message: 'The yard is open.',
    },
  ],
  seen: false,
};
handleClear() {
  const items = this.state.items;
  const count = items.length;
  for (let index = 0; index < count; index += 1) {
    items[index].seen = true;
  }
  this.state.seen = true;
}`,
		},
		{
			title: `Unread filter and header actions`,
			html: `<ui-notification-panel
  .state.items=\${this.state.items}
  .state.showFilter=\${true}
  @notification-panel:filter=\${this.handleFilter}>
  <ui-icon-button
    slot="actions"
    .state.icon=\${'settings'}
    .state.tooltip=\${'Notification settings'}
    .state.variant=\${'ghost'}
    .state.size=\${'sm'}
    .state.circle=\${true}></ui-icon-button>
</ui-notification-panel>`,
			js: `// notification-panel:filter detail.data is value.
static state = {
  items: [
    {
      id: 'note-1',
      itemId: 'note-1',
      heading: 'Quote',
      message: 'The yard is open.',
      seen: false,
      readToggle: true,
    },
  ],
  filter: 'all',
};
handleFilter(domEvent) {
  this.state.filter = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The history. Each is { id, itemId, heading, message, itemType, seen }, and a row also takes createdAt, timeLabel, readToggle, copy and progress (ui-notification-center-item). The search keeps a row whose heading or message contains query.`,
			sample: [
				{
					id: `build`,
					itemId: `build`,
					heading: `Build finished`,
					message: `The release build passed every check.`,
					itemType: `success`,
					seen: false,
				},
				{
					id: `comment`,
					itemId: `comment`,
					heading: `New comment`,
					message: `Ana replied on the pricing card.`,
					itemType: `info`,
					seen: true,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The row key in the list.`,
				},
				{
					name: `itemId`,
					type: `string`,
					description: `The id on notification:activate and notification:remove.`,
				},
				{
					name: `heading`,
					type: `string`,
					description: `The title line. The search matches it.`,
				},
				{
					name: `message`,
					type: `string`,
					description: `The line under the title. The search matches it.`,
				},
				{
					name: `itemType`,
					type: `string`,
					description: `Paints the row accent. success and danger are the named accents. Anything else uses the default accent.`,
				},
				{
					name: `seen`,
					type: `boolean`,
					description: `False marks the row unseen. The Unread filter keeps it.`,
				},
				{
					name: `createdAt`,
					type: `number`,
					optional: true,
					description: `When the row landed, in epoch ms. 0 paints no time.`,
				},
				{
					name: `timeLabel`,
					type: `string`,
					optional: true,
					description: `The host's own short time words. They win over the words createdAt derives.`,
				},
				{
					name: `readToggle`,
					type: `boolean`,
					optional: true,
					description: `Shows the read toggle first among the row actions.`,
				},
				{
					name: `copy`,
					type: `boolean`,
					optional: true,
					description: `Shows the copy icon on the row. It copies the heading and the message.`,
				},
				{
					name: `progress`,
					type: `object`,
					optional: true,
					description: `{ value, max, label }: a bar under the message while something runs. value that is not a number sweeps.`,
				},
			],
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `True shows the sheet. open() writes it true and close() writes it false. The sheet writes it false when it closes and emits notification-panel:close with open.`,
			trigger: true,
		},
		{
			name: `heading`,
			type: `string`,
			default: `'Notifications'`,
			description: `The sheet title.`,
		},
		{
			name: `query`,
			type: `string`,
			default: `''`,
			description: `The search text. The field writes it. A page may set it.`,
		},
		{
			name: `filter`,
			type: `string`,
			default: `'all'`,
			description: `all keeps every row. unseen keeps the rows whose seen is not true. The choice writes it and emits notification-panel:filter. A page may set it.`,
		},
		{
			name: `dragToClose`,
			type: `boolean`,
			default: `true`,
			description: `The sheet can be dragged closed.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'floor'`,
			values: [
				`panel`,
				`floor`,
				`page`,
				`plain`,
			],
			description: `The sheet: panel, floor, page or plain. panel is frosted, floor lets the pieces paint themselves, page fills the view, and plain sits flush on its wall. Anything else is panel.`,
		},
		{
			name: `showSearch`,
			type: `boolean`,
			default: `true`,
			description: `True shows the search field.`,
		},
		{
			name: `showFilter`,
			type: `boolean`,
			default: `false`,
			description: `True shows the All and Unread choice under the search.`,
		},
		{
			name: `showKindFilter`,
			type: `boolean`,
			default: `false`,
			description: `True adds a multi-select menu at the end of the read filter's line, with a search field, that keeps the rows of the picked kinds. A row's kind is its kind, else its itemType when that is not default. Picks work with the read filter and the search. A row of the default type has no kind, so it shows only while no kind is picked.`,
		},
		{
			name: `kinds`,
			type: `Array<object>`,
			default: `[]`,
			description: `Kinds a page names, in the order it wants. A kind a row carries and this list leaves out joins the list. Empty takes every kind from the rows.`,
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The kind. It matches a row's kind.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The name in the menu. Blank reads the value as words: new-quote is New quote.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph beside the name.`,
				},
			],
		},
		{
			name: `kindValues`,
			type: `Array<string>`,
			default: `[]`,
			description: `The kinds picked. Empty keeps every kind. A page may write it, and a pick in the menu writes it and emits notification-panel:kind-change.`,
		},
		{
			name: `kindItems`,
			type: `Array<object>`,
			default: `[]`,
			derived: true,
			description: `The menu's rows, written by the panel from kinds and the rows. A page does not set it.`,
		},
		{
			name: `kindMenu`,
			type: `Record<string, unknown>`,
			default: `{ selection: 'multiple', filter: true, sort: 'label', showToggleAll: true, showClearAll: true, maxSelectedLabels: 1, size: 'sm' }`,
			description: `State for the kind menu, passed on to the ui-menu. A page changes its size or its sort here.`,
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `The names the kind filter paints, key by key over the defaults: kindsLabel (Filter by kind), kindsPlaceholder (All kinds), kindsSearch (Search kinds), kindsSelected ({0} kinds) and kindsEmpty (No kinds yet).`,
			fields: [
				{
					name: `kindsLabel`,
					type: `string`,
					optional: true,
					description: `The menu's accessible name.`,
				},
				{
					name: `kindsPlaceholder`,
					type: `string`,
					optional: true,
					description: `The trigger words while no kind is picked.`,
				},
				{
					name: `kindsSearch`,
					type: `string`,
					optional: true,
					description: `The menu's search field placeholder.`,
				},
				{
					name: `kindsSelected`,
					type: `string`,
					optional: true,
					description: `The trigger words once several kinds are picked, with {0} for the count.`,
				},
				{
					name: `kindsEmpty`,
					type: `string`,
					optional: true,
					description: `The words when the list has no kinds.`,
				},
			],
		},
		{
			name: `showClear`,
			type: `boolean`,
			default: `false`,
			description: `True shows the mark-read button. A press emits notification-panel:clear and does not change the rows.`,
		},
		{
			name: `showDelete`,
			type: `boolean`,
			default: `true`,
			description: `True shows the clear-all button. A press emits notification-panel:delete and does not change the rows.`,
		},
		{
			name: `searchState`,
			type: `Record<string, unknown>`,
			default: `{ value: '', placeholder: 'Search notifications', size: 'sm' }`,
			description: `State for the search field, passed on unchanged to the ui-search-input. The field writes value as the query changes.`,
		},
		{
			name: `filterGroup`,
			type: `Record<string, unknown>`,
			default: `{ items: [{ value: 'all', label: 'All' }, { value: 'unseen', label: 'Unread' }], value: 'all', size: 'sm', aria: { label: 'Show notifications' } }`,
			description: `State for the filter, passed on unchanged to the ui-toggle-group. A host replaces it whole to rename the choices. value follows filter.`,
		},
		{
			name: `clearButton`,
			type: `Record<string, unknown>`,
			default: `{ icon: 'check-check', tooltip: 'Mark all as read', variant: 'ghost', size: 'sm', tone: 'neutral', circle: true }`,
			description: `State for the mark-read button, passed on unchanged to the ui-icon-button.`,
		},
		{
			name: `deleteButton`,
			type: `Record<string, unknown>`,
			default: `{ icon: 'list-x', tooltip: 'Clear all', variant: 'ghost', size: 'sm', tone: 'neutral', circle: true }`,
			description: `State for the clear-all button, passed on unchanged to the ui-icon-button.`,
		},
		{
			name: `closeButton`,
			type: `object`,
			default: `{ label: 'Close notifications', size: 'sm' }`,
			description: `The sheet close control. label is its name.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The accessible name of the close control, handed to the ui-drawer as closeLabel.`,
				},
			],
		},
		{
			name: `emptyInbox`,
			type: `Record<string, unknown>`,
			default: `{ heading: 'No notifications', hint: 'New activity will land here.' }`,
			description: `The empty history, passed on unchanged to the ui-empty-state. Shown when items is empty.`,
		},
		{
			name: `emptyFilter`,
			type: `Record<string, unknown>`,
			default: `{ heading: 'No matches', hint: 'Try a different search.' }`,
			description: `State for the ui-empty-state, passed on unchanged. Shown when items has rows and the query keeps none.`,
		},
		{
			name: `emptyUnseen`,
			type: `Record<string, unknown>`,
			default: `{ heading: 'All caught up', hint: 'No unread notifications.' }`,
			description: `State for the ui-empty-state, passed on unchanged. Shown when the filter is unseen, the query is blank, and every row is seen.`,
		},
		{
			name: `scrollArea`,
			type: `Record<string, unknown>`,
			default: `{ maxHeight: 'calc(100dvh - 10rem)', orientation: 'vertical' }`,
			description: `State for the list scroller, passed on unchanged to the ui-scroll-area.`,
		},
	],
	slots: [
		{
			name: `actions`,
			description: `A host's own controls in the sheet header, before the mark-read and clear-all buttons.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `notification-panel:open`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `notification-panel:close`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `notification-panel:clear`,
		},
		{
			name: `notification-panel:delete`,
		},
		{
			name: `notification-panel:filter`,
			data: {
				value: `string`,
			},
		},
		{
			name: `notification-panel:kind-change`,
			data: {
				values: `Array<string>`,
			},
		},
	],
	methods: [
		{
			name: `open`,
			description: `Open the panel and emit notification-panel:open. An open panel stays as it is.`,
		},
		{
			name: `close`,
			description: `Close the panel and emit notification-panel:close. A closed panel stays as it is.`,
		},
	],
	sections: [
		{
			title: `Kind filter`,
			body: `showKindFilter adds a menu at the end of the read filter's line. Its rows are the kinds of the notifications: the ones kinds names first, then any a row carries that the list leaves out. A row's kind is its own kind, else its itemType when that is not default, so a row of the default type has no kind and shows only while none is picked. The menu has a search field, Select all and Clear all, and its trigger reads All kinds, the one kind picked, or a count. A pick filters the list, together with the read filter and the search, and emits notification-panel:kind-change with the picked values. The panel keeps kindItems up to date as the rows change and writes nothing while the kinds stay the same. Rows can take a kind from ui-notification-center-item's kind.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f077d804e5bebb5ca1a792b877e62c67bfae6594324b7e11b5bd461d80c78ac1`,
			'index.css': `771f0c7ac44f637d23699a74a777b221990e601b7215430d1a53cf19449136e5`,
			'index.js': `61d02ebe4d13b5a2933a08454dcc42424b375637aadeca0233517e093b89abd7`,
			'manifest.js': `8d790a948a0f776eef3b3df5a94f552174e769267187dfc5a0ab94a932854015`,
		},
	},
};
export default manifest;
