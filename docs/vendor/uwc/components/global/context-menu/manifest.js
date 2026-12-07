/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `context-menu`,
	tag: `ui-context-menu`,
	className: `UIContextMenu`,
	dirName: `context-menu`,
	version: `1.1.8`,
	description: `A menu that opens at the pointer, on the slotted target.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-context-menu
  .state.items=\${this.state.actions}
  @menu:select=\${this.handleSelect}>
  <span>The row</span>
</ui-context-menu>`,
			js: `// menu:select detail.data is value, item, index, href, and path.
static state = {
  picked: '',
  actions: [
    {
      value: 'copy',
      label: 'Copy',
    },
    {
      value: 'paste',
      label: 'Paste',
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
		{
			title: `Leave closes`,
			html: `<ui-context-menu
  .state.items=\${this.state.actions}
  .state.closeOnLeave=\${true}
  @menu:select=\${this.handleSelect}
  @menu:close=\${this.handleClose}>
  <span>The row</span>
</ui-context-menu>`,
			js: `// menu:select detail.data is value, item, index, href, and path.
// menu:close detail.data is empty.
static state = {
  picked: '',
  closed: false,
  actions: [
    {
      value: 'copy',
      label: 'Copy',
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
handleClose() {
  this.state.closed = true;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Rows: { label, value, description?, icon?, activeIcon?, leadText?, keyboard?, endIcon?, href?, checkable?, checked?, active?, danger?, disabled?, separator?, heading? }. description is a second line. heading: true is a group label. Null is stored as []. clearItems() sets this to []. An empty source closes a non-inline panel. A filter miss keeps the source, so the panel stays open.`,
			sample: [
				{
					label: `Copy`,
					value: `copy`,
					icon: `copy`,
				},
				{
					label: `Rename`,
					value: `rename`,
					icon: `pencil`,
				},
				{
					label: `Delete`,
					value: `delete`,
					icon: `trash-2`,
					danger: true,
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The row words. A heading uses it as the group label.`,
				},
				{
					name: `value`,
					type: `string`,
					description: `The row value.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph before the label.`,
				},
				{
					name: `activeIcon`,
					type: `string`,
					optional: true,
					description: `The glyph while the row is active.`,
				},
				{
					name: `leadText`,
					type: `string`,
					optional: true,
					description: `Short text before the label, in place of a glyph.`,
				},
				{
					name: `keyboard`,
					type: `string`,
					optional: true,
					description: `A shortcut hint.`,
				},
				{
					name: `endIcon`,
					type: `string`,
					optional: true,
					description: `A glyph at the end of the row.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The row is a link.`,
				},
				{
					name: `checkable`,
					type: `boolean`,
					optional: true,
					description: `The row can be checked.`,
				},
				{
					name: `checked`,
					type: `boolean`,
					optional: true,
					description: `The row is checked.`,
				},
				{
					name: `active`,
					type: `boolean`,
					optional: true,
					description: `The row is the active one.`,
				},
				{
					name: `danger`,
					type: `boolean`,
					optional: true,
					description: `The row is a destructive action.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row does not answer.`,
				},
				{
					name: `separator`,
					type: `boolean`,
					optional: true,
					description: `A rule, not a choice.`,
				},
				{
					name: `heading`,
					type: `boolean`,
					optional: true,
					description: `A group label, not a choice.`,
				},
			],
		},
		{
			name: `checkMode`,
			type: `string`,
			default: `'auto'`,
			values: [
				`auto`,
				`always`,
				`active`,
				`none`,
			],
			description: `auto: a menu with a checkable, checked or active row is a choice menu; checkbox rows show an idle circle, active rows show nothing until picked. A panel whose rows only open submenus reserves nothing. A leaf panel, and a panel that mixes groups and leaves, keeps the column. always: every row shows the idle glyph. active: only the picked row shows a glyph. none: no check glyph at all, including on a checked row. always, active and none win over the group-panel rule. The glyphs are the check column, not the row's own icon.`,
		},
		{
			name: `checkIcon`,
			type: `string`,
			default: `''`,
			description: `Idle glyph for the check column of a choice menu. Given, it shows on every row.`,
		},
		{
			name: `activeCheckIcon`,
			type: `string`,
			default: `''`,
			description: `The picked row's check glyph. Empty is check. Ignored when activeCheckFilled is set and the idle glyph is circle.`,
		},
		{
			name: `activeCheckFilled`,
			type: `boolean`,
			default: `false`,
			description: `A choice menu whose idle check is circle keeps that glyph when picked and fills it. The empty and filled circles cross-fade on the icon swap tokens and the close waits for that swap. The colour is the check column's success colour. Any other idle glyph still uses activeCheckIcon.`,
		},
		{
			name: `checkPosition`,
			type: `string`,
			default: `'start'`,
			values: [`start`, `end`],
			description: `start places the check column before the row's own lead icon. end places it after the row's own end icon.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Caption beside the button. Empty hides it. In a selection it is the accessible-name prefix, after aria.label.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. On a selection button, aria.label replaces only the name prefix and the value stays in the name; label and labelledby stay owned. A plain menu, and the entry and native faces, let aria.label replace the whole name. Expanded, haspopup, controls and invalid stay on the component.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The accessible name. On a selection button it replaces only the name prefix. On a plain menu it replaces the whole name.`,
				},
			],
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `An icon name. On a command menu it replaces the trigger words with an icon trigger (data-icon), and text still names the button. A selection with icon set shows that glyph in the trigger, ahead of the value, and does not set data-icon. iconFace uses it only when the picked row has no icon of its own.`,
		},
		{
			name: `iconFace`,
			type: `boolean`,
			default: `false`,
			description: `Single selection only. The trigger is a ui-icon-button (#trigger, part trigger) showing the picked row's icon, or icon when that row has none. size is its size step (xs, sm, md by default, lg), so the button shrinks and grows like every icon button. Hover shows that row's label, or the placeholder. There is no value text or caret. The accessible name is unchanged; aria-expanded and aria-haspopup ride on the button. It is not the popover invoker: a press toggles the panel, and the press that light-dismissed an open panel leaves it closed. Keys are the menu's: Enter, Space and the arrows open. Editable, native and inline ignore it. A command menu ignores it. ui-icon-menu turns it on.`,
		},
		{
			name: `text`,
			type: `string`,
			default: `'Menu'`,
			description: `Button text. An icon trigger hides it. With no slotted words it is the accessible name. In a selection with no caption and no aria.label it is the name prefix.`,
		},
		{
			name: `selection`,
			type: `string`,
			default: `'none'`,
			description: `none is a command menu. single is one value: rows are options, the panel floors to the button, and a pick writes value. multiple toggles values and does not write value.`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The selected item value when selection is single. Multiple leaves it alone.`,
		},
		{
			name: `values`,
			type: `Array<string>`,
			default: `[]`,
			description: `Inbound seed for a multiple menu. A parent may re-apply it. Picks do not write it. The same members are ignored. A different array replaces liveValues and does not emit.`,
		},
		{
			name: `liveValues`,
			type: `Array<string>`,
			default: `[]`,
			description: `The multiple set the menu shows. Seeded from values. Picks, clear, and reset write this and emit change. Order is pick order.`,
		},
		{
			name: `path`,
			type: `Array<string>`,
			default: `[]`,
			description: `Inbound seed for a single nested selection. Ancestor values, root first, leaf last. A parent may re-apply it. Picks do not write it. The same members are ignored. A different array replaces livePath and sets value to the leaf, or '' when the path is empty, and does not emit.`,
		},
		{
			name: `livePath`,
			type: `Array<string>`,
			default: `[]`,
			description: `The nested path the menu shows. Seeded from path. A leaf pick, clear, and reset write this. The change payload carries a copy only when the top level has groups.`,
		},
		{
			name: `display`,
			type: `string`,
			default: `'comma'`,
			values: [
				`comma`,
				`chip`,
				`leaf`,
				`path`,
			],
			description: `comma joins multiple labels. chip paints chips and is multiple only. leaf and path are single nested faces. In single mode comma reads as leaf. path joins the labels with ' / '. The accessible name uses that same face text after the prefix.`,
		},
		{
			name: `selectAllText`,
			type: `string`,
			default: `'Select all'`,
			description: `Words on the multiple header checkbox.`,
		},
		{
			name: `selectedItemsText`,
			type: `string`,
			default: `'{0} items selected'`,
			description: `Value text once the picked labels pass maxSelectedLabels. {0} is the number of picked labels.`,
		},
		{
			name: `maxSelectedLabels`,
			type: `number|null`,
			default: `null`,
			description: `null shows every picked label. A count past this number collapses the value text to selectedItemsText. 0 collapses any non-empty set. It counts item labels.`,
		},
		{
			name: `selectionLimit`,
			type: `number|null`,
			default: `null`,
			description: `null does not cap. Once the set reaches the number, further unselected rows disable. 0 is a real cap. Picked rows stay operable.`,
		},
		{
			name: `showToggleAll`,
			type: `boolean`,
			default: `true`,
			description: `Multiple draws a header checkbox that selects or clears the visible enabled options. false hides it. Ignored unless selection is multiple.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `'Select…'`,
			description: `Trigger text when a selection has nothing picked.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `''`,
			values: [
				`compact`,
				`text`,
				`filled`,
			],
			description: `'' | compact (chip) | text (quiet until hover or open) | filled.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `''`,
			values: [
				`xs`,
				`sm`,
				`lg`,
			],
			description: `'' | xs | sm | lg. Empty keeps the menu hit size.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables the trigger.`,
		},
		{
			name: `invalid`,
			type: `boolean`,
			default: `false`,
			description: `Sets aria-invalid and a danger outline on the trigger.`,
		},
		{
			name: `fullwidth`,
			type: `boolean`,
			default: `false`,
			description: `The host fills its container. The face, the control, the non-icon trigger and the entry fill whatever width the host has, so an author width sizes the field the same way. An unsized host stays the content width. An icon trigger keeps the hit box.`,
		},
		{
			name: `sizing`,
			type: `string`,
			default: `'adaptive'`,
			description: `adaptive hugs the current selection. fixed holds the widest label, including the placeholder, with hidden sizers.`,
		},
		{
			name: `feature`,
			type: `string`,
			default: `'menu'`,
			description: `Event prefix. A preset sets its own so the events are not menu:select, menu:change, menu:open, menu:close, menu:focus and menu:blur.`,
		},
		{
			name: `autoOptionFocus`,
			type: `boolean`,
			default: `false`,
			description: `A pointer open leaves the panel unhighlighted. true focuses the selected row, or the first, as the panel opens. A keyboard open focuses a row either way.`,
		},
		{
			name: `selectOnFocus`,
			type: `boolean`,
			default: `false`,
			description: `Arrow, Home, End, Page and type-ahead write the selection while the panel is open. The pick event still waits for Enter or a click.`,
		},
		{
			name: `focusOnHover`,
			type: `boolean`,
			default: `true`,
			description: `Hover moves the roving focus. false leaves that to the keys.`,
		},
		{
			name: `highlightSelected`,
			type: `boolean`,
			default: `true`,
			description: `In selection mode the picked row keeps a tint from --menu-option-selected. false leaves it plain until hover or focus.`,
		},
		{
			name: `filter`,
			type: `boolean`,
			default: `false`,
			description: `Shows ui-search-input at the top of the panel. Rows go through filter(); the keep-test reads filterValue and refreshView rebuilds membership. No second filter engine.`,
		},
		{
			name: `filterValue`,
			type: `string`,
			default: `''`,
			description: `The panel query. A change emits <feature>:filter { value }.`,
		},
		{
			name: `filterPlaceholder`,
			type: `string`,
			default: `'Search…'`,
			description: `Placeholder on the panel search.`,
		},
		{
			name: `filterMatchMode`,
			type: `string`,
			default: `'contains'`,
			values: [
				`contains`,
				`startsWith`,
				`endsWith`,
				`none`,
			],
			description: `contains, startsWith, endsWith or none. none keeps every row. Anything else is contains.`,
		},
		{
			name: `filterFields`,
			type: `Array<string>`,
			default: `['label']`,
			description: `Item keys the query is matched against. Empty falls back to label.`,
		},
		{
			name: `filterLocale`,
			type: `string`,
			default: `''`,
			description: `Passed to toLocaleLowerCase. Empty uses the runtime locale.`,
			values: [
				``,
				`en`,
				`de`,
				`tr`,
			],
		},
		{
			name: `resetFilterOnHide`,
			type: `boolean`,
			default: `true`,
			description: `Clears filterValue when the panel closes.`,
		},
		{
			name: `autoFilterFocus`,
			type: `boolean`,
			default: `false`,
			description: `A pointer open focuses the search. A keyboard open still lands on the row it asked for.`,
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'No available options'`,
			description: `Shown when the list has no options. The empty slot replaces it.`,
		},
		{
			name: `emptyFilterMessage`,
			type: `string`,
			default: `'No results found'`,
			description: `Shown when a query matches nothing. filterUsesEmptyMessage paints emptyMessage there instead.`,
		},
		{
			name: `filterUsesEmptyMessage`,
			type: `boolean`,
			default: `false`,
			description: `A filter miss paints emptyMessage instead of emptyFilterMessage. The combobox preset sets this.`,
		},
		{
			name: `filterMessage`,
			type: `string`,
			default: `'{0} results are available'`,
			description: `Polite live text while a query is set. {0} is the visible option count.`,
		},
		{
			name: `selectionMessage`,
			type: `string`,
			default: `'{0} items selected'`,
			description: `Polite live text for a selection with a value and no query. {0} is 1 in single mode and the set size in multiple mode.`,
		},
		{
			name: `emptySelectionMessage`,
			type: `string`,
			default: `'No selected item'`,
			description: `Polite live text for a selection with no value and no query.`,
		},
		{
			name: `showClear`,
			type: `boolean`,
			default: `false`,
			description: `A clear control in the trigger while a selection value is set. Single writes value '' and emits change. Multiple clears values, emits change, and focuses the trigger. It does not open the panel. On an editable face it is not a tab stop. On the plain face it is.`,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `ui-spinner replaces the caret. Rows still render. loadingIcon names a glyph instead of the spinner.`,
		},
		{
			name: `maxHeight`,
			type: `string`,
			default: `'14rem'`,
			description: `Panel max block size, capped at 60dvh. The property is maxHeight because scrollHeight is an element property.`,
		},
		{
			name: `caretIcon`,
			type: `string`,
			default: `''`,
			description: `ui-icon name for the caret. Empty keeps ui-invert-arrow.`,
		},
		{
			name: `clearIcon`,
			type: `string|object`,
			default: `''`,
			description: `ui-icon name for the clear control. An object uses its name. Empty is x.`,
			fields: [
				{
					name: `name`,
					type: `string`,
					optional: true,
					description: `The glyph. Empty is x.`,
				},
			],
		},
		{
			name: `clearText`,
			type: `string`,
			default: `''`,
			description: `Accessible name of the clear control. Empty is Clear.`,
		},
		{
			name: `loadingIcon`,
			type: `string`,
			default: `''`,
			description: `ui-icon name that replaces the spinner while loading. Empty keeps ui-spinner.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A selection publishes validity with or without a name. setFormValue runs only while the name is set and the author has not disabled the control. Disabled, or a cleared name, publishes null. Single publishes the value string, or null when it is empty. Multiple publishes a FormData with one entry per value, or null when the set is empty. That FormData is the restore state. A command menu does not publish. Empty stays out of the form.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `A required selection with an empty value fails validity with valueMissing, named or not. A required multiple selection fails while the set is empty. The message is Please select an item. The anchor is the face.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written by the form, not the author. The control is inert when disabled or formDisabled. Clearing formDisabled does not clear disabled. A menu whose isFormControl() is false ignores the callback.`,
			derived: true,
		},
		{
			name: `virtual`,
			type: `object|null`,
			default: `null`,
			description: `{ estimatedHeight, overscan } windows the row list through ListVirtualController. estimatedHeight is px and required. overscan defaults inside the controller. Read once, on the first render: set it before the element connects. A later write does not window the list. A window change emits <feature>:load { first, last } with last inclusive.`,
			fields: [
				{
					name: `estimatedHeight`,
					type: `number`,
					description: `The row height in pixels. Required before the element connects.`,
				},
				{
					name: `overscan`,
					type: `number`,
					optional: true,
					description: `How many rows to draw past the window. Empty uses the controller default.`,
				},
			],
		},
		{
			name: `align`,
			type: `string`,
			default: `'start'`,
			values: [
				`start`,
				`center`,
				`end`,
			],
			description: `start, center, or end. The menu opens from the pointer on this side of the point.`,
		},
		{
			name: `matchWidth`,
			type: `boolean`,
			default: `false`,
			description: `Floor the panel's width to the trigger's. The trigger never changes size.`,
		},
		{
			name: `closeOnSelect`,
			type: `boolean|null`,
			default: `null`,
			description: `null follows the mode: a multiple menu stays open and every other mode closes. true or false is the author's choice. A row's own closeOnSelect true or false wins for that pick. A group row set false keeps a pick inside its list from closing the root. A nested menu that stays open does not dismiss the root. A nested menu copies this value, so null lets that menu resolve its own mode. Ignored when inline is set.`,
		},
		{
			name: `deselectable`,
			type: `boolean`,
			default: `false`,
			description: `A second pick of the current single value clears it and emits change with value ''. Multiple already toggles, so this does not apply there. Default false, so a select stays selected.`,
		},
		{
			name: `showTrigger`,
			type: `boolean`,
			default: `false`,
			description: `False draws no button. The slotted target is the face. True draws the menu button as well.`,
		},
		{
			name: `native`,
			type: `boolean`,
			default: `false`,
			description: `A real select instead of the trigger. It applies only to a single selection that is not editable, not inline, and still shows its trigger. Other modes ignore it. The panel does not open, and open true is written back to false. Options are the items, skipping separators, headings, and rows that open a submenu. An item with value '' is an ordinary option and stays after a pick. With no such item, a disabled lead holds the placeholder and hides once a row matches the value, including 0. A coarse pointer uses the OS picker. A fine pointer keeps the base-select picker. The select's name is the caption, or the trigger words, and nothing when both are empty. It does not include the value. A caption uses aria-labelledby menu_caption.`,
		},
		{
			name: `inline`,
			type: `boolean`,
			default: `false`,
			description: `The panel stays in the page, always visible. No popover, no trigger, and no close on leave, scroll, or pick. The panel is one tab stop. Focus moves onto the selected row, or the first. Arrows, type-ahead and a pick still run. Escape does not dismiss it. An empty source does not close it. A press outside the menu, any button, closes an open flyout submenu.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `True shows the panel. False hides it. A disabled control forces it false. The popover toggle writes it back. Menubar and nav-section do not use this flag.`,
		},
		{
			name: `submenuIcon`,
			type: `string`,
			default: `'chevron-right'`,
			description: `Glyph on a row whose item has a non-empty items array. Every nested level uses the root menu's glyph. It flips on the inline axis in RTL.`,
		},
		{
			name: `submenuDelay`,
			type: `number`,
			default: `150`,
			description: `Milliseconds a hover waits before it opens a submenu. A popover allows that hover once it is open. An inline menu allows it only after a click or a key.`,
		},
		{
			name: `layout`,
			type: `string`,
			default: `'stack'`,
			values: [`stack`, `columns`],
			description: `Forwarded to ui-menu-pane. stack is a column. columns is the grid.`,
		},
		{
			name: `columnCount`,
			type: `number`,
			default: `0`,
			description: `Forwarded to ui-menu-pane. With layout columns, the column count. 0 stays a stack.`,
		},
		{
			name: `side`,
			type: `string`,
			default: `'bottom'`,
			values: [
				`top`,
				`bottom`,
				`left`,
				`right`,
			],
			description: `The side of the pointer the panel prefers: top, bottom, left, or right.`,
		},
		{
			name: `offset`,
			type: `number`,
			default: `2`,
			description: `Pixels between the pointer and the panel.`,
		},
		{
			name: `closeOnLeave`,
			type: `boolean`,
			default: `false`,
			description: `True closes the menu when the pointer leaves. False keeps it until a pick, Escape, or a press outside.`,
		},
		{
			name: `leaveScope`,
			type: `string`,
			default: `'box'`,
			description: `Used when closeOnLeave is true. box stays open over the target and the panel. panel closes once the pointer has entered the panel and then leaves it.`,
		},
		{
			name: `closeOnScroll`,
			type: `boolean`,
			default: `false`,
			description: `True closes the menu when the page scrolls.`,
		},
		{
			name: `exclusive`,
			type: `boolean`,
			default: `true`,
			description: `True closes this menu when another context menu opens.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `The target. A right-click or a long press on it opens the menu.`,
			sample: `<ui-text .state.text=\${'Right-click this line'}></ui-text>`,
		},
		{
			name: `trigger`,
			description: `Trigger content. A slotted ui-invert-arrow turns while the panel is open.`,
		},
		{
			name: `header`,
			description: `Panel content above the search.`,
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
			description: `Replaces the selected label in the trigger. The default is the picked label or the placeholder.`,
		},
	],
	cssVars: [
		{
			name: `--menu-max-height`,
			default: `14rem`,
			description: `Written from maxHeight. A page sets maxHeight.`,
		},
	],
	events: [
		{
			name: `context-menu:open`,
		},
		{
			name: `menu:select`,
			data: {
				value: `string`,
				item: `object`,
				index: `number`,
				href: `string`,
				path: `Array`,
			},
		},
		{
			name: `menu:change`,
			data: {
				value: `string`,
				item: `object`,
			},
		},
		{
			name: `menu:open`,
		},
		{
			name: `menu:close`,
		},
		{
			name: `menu:focus`,
		},
		{
			name: `menu:blur`,
		},
		{
			name: `menu:filter`,
			data: {
				value: `string`,
			},
		},
		{
			name: `menu:load`,
			data: {
				first: `number`,
				last: `number`,
			},
		},
	],
	methods: [
		{
			name: `openAt`,
			params: [
				{
					name: `clientX`,
					type: `number`,
					description: `Viewport x of the point.`,
				},
				{
					name: `clientY`,
					type: `number`,
					description: `Viewport y of the point.`,
				},
			],
			returns: `Promise`,
			description: `Open the menu at a viewport point. The promise settles once the manual popover is up and outside presses can close it, or once the menu has gone.`,
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `Extends \`ui-menu\`: it INHERITS the item schema, \`renderItems\`, keyboard roving, \`handleKey\`/\`handleClick\`/\`selectIndex\` and the native-Popover dismiss — the ONLY differences from a dropdown are (1) there is no trigger button; the host's slotted content IS the trigger region, and (2) the panel opens at the POINTER, not under an anchor. The face is the default slot, via menuFace(). The panel is UIMenu's panel: filter, the empty state, header and footer slots, the live region, virtual rows, and maxHeight (14rem, capped at 60dvh). popoverMode() returns manual, and position() anchors a 0×0 rect at the cursor. The host listens for contextmenu. The surface is \`popover="manual"\`. An auto popover opened inside the contextmenu handler is light-dismissed by the right-click's trailing pointer events, so the root owns outside-pointerdown, Escape, and select. Nested submenus are manual popovers, so the owning row's pointerdown does not dismiss them. The closed branch of the toggle still closes them, because a manual root does not take them down. Escape that a nested level already prevented is left alone. closeOnLeave stays false, so the root pointer watch stays armed for hover and leaving does not close the menu.`,
		},
		{
			title: `TieredMenu`,
			body: `A nested row is a ui-menu, same as ui-menu. submenuMode auto is a flyout at md and an inline accordion below it. Escape closes one level (WAI-ARIA APG), not the whole submenu chain. The closed toggle still takes the submenus down with the manual root. command receives the select event or the keydown. Selection mode ignores nested items. Hierarchical picking is ui-cascade-select. nav-section stays a disclosure of nav-link rows.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `44b34ec00c9d8e3219974b5e00bc67713999ab9b5cdfe7996a0c9c9e1cfe3805`,
			'index.css': `2a8ed16c33e5c5ab4af70cb5e297bdc9d64fd2487a2e2f4e4741c0d4d6f79f43`,
			'index.js': `849bcafea798f372f7b31cee08e56c95e734a08231aa2e7249688566e37fb38f`,
			'manifest.js': `f769353d42b8e42d5c28522193cb6c8a714c9cc19c95a44482fc1e7d89a6204d`,
		},
	},
};
export default manifest;
