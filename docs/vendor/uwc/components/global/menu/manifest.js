/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `menu`,
	tag: `ui-menu`,
	className: `UIMenu`,
	dirName: `menu`,
	version: `1.25.0`,
	description: `Dropdown menu and single-choice select on a native top-layer popover. Rows are ui-menu-item. label is the caption beside the button. text is the button text. The default slot is the trigger words and wins when it has words. Slotted words name the trigger through aria-labelledby and are not copied into aria-label. A filled trigger slot with its own words names the button. Text stays the name when that slot has no words. On a selection button, aria.label replaces only the name prefix, and the picked label or the placeholder stays. A selection with icon set shows that glyph in the trigger, ahead of the value, and does not set data-icon. A row's iconTone colours its lead glyph, and a single pick's tone colours the value lead and the iconFace button. iconFace on a selection makes the trigger a ui-icon-button, sized by size, with no value text or caret. A single pick shows that row's icon and that row's label in the tooltip. A multiple set keeps one glyph, the menu icon or list-checks, in neutral ink, with the pick count on a decorative badge and the picked labels in the tooltip. showValue draws the label beside the glyph, leaves the tooltip off, and hides the count. An unsized host is fit-content and keeps its content width in a flex, grid, or block parent. fullwidth fills it. One hover pill per panel glides between rows on the stretch clocks. A command menu's icon trigger centres its glyph, and tooltip names it unless aria.label does. A name whose two halves match is said once. Editable, native and inline ignore iconFace. A filled slot then uses that composed aria-label instead of aria-labelledby. A plain menu, and the entry and native faces, still let aria.label replace the whole name. selection single writes value and stamps each row as an option without copying the caller items. selection multiple toggles liveValues and keeps values as the inbound seed. deselectable defaults to false. When it is true, a second pick of the current single value clears it. It stamps aria-multiselectable, and stays open unless closeOnSelect is true. A choice menu marks rows with a check column (checkMode) and holds its close until a pick's new check has landed. Escape closes the menu with focus back on its trigger, and so does a pick made while focus is in the panel; focus a pick handler moved elsewhere stays there. open defaults to false: true shows the panel, false hides it, and a disabled control forces it false. The popover toggle writes it back. An editable menu renders the input and the caret and omits the trigger button. A plain menu renders the trigger and omits the input and the caret. editable can change after connect. clearItems() sets items to []. Null items are stored as []. An empty source closes a non-inline panel. An emptied editable draft commits '' and emits change even when forceSelection is set. Focus leaving the component commits that draft and closes the panel. The editable caret and clear button are not tab stops. The plain face's clear button stays tabbable. native, default false, draws a real select instead of the trigger when the menu is a single selection that is not editable, not inline, and still shows its trigger. The panel does not open. An item with value '' is an ordinary option. Host focus lands on the face. A popup builds its head, its scroller (the hover pill, the empty copy and the rows pane), its search and its select-all on the first open. fillPanel() builds them from openSurface, from the surface's beforetoggle on a popovertarget press, and from the context menu's openAtPointer. The surface and the live region stay built, because the surface is the popover a native trigger opens. An inline menu builds those parts at connect. warmPanel preloads the row class and the pane at connect. An open whose parts are still mounting waits for them before the reveal. A close before that reveal emits no close and clears revealQuiet and keepFocus. The clear control is built while it shows, and kept for the next time it shows.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-menu .state.text=\${'Sort'} .state.items=\${[
    { label: 'Newest first', value: 'newest', checkable: true, checked: true },
    { label: 'Name', value: 'name', checkable: true },
  ]} @menu:select=\${this.onSort}></ui-menu>`,
			js: `  import { UIMenu } from './index.js';
  const host = new UIMenu({ text: 'Actions', items: [{ label: 'Rename', value: 'rename' }] });
  document.body.append(host);`,
		},
		{
			title: `Selection`,
			html: `  <ui-menu .state.selection=\${'single'} .state.label=\${'Sort'} .state.value=\${'newest'} .state.items=\${[
    { value: 'newest', label: 'Newest first' },
    { value: 'name', label: 'Name' },
  ]} @menu:change=\${this.onSort}></ui-menu>`,
			js: `  import { UIMenu } from './index.js';
  const host = new UIMenu({ selection: 'single', label: 'Sort', value: 'newest', items: [{ value: 'newest', label: 'Newest first' }] });
  document.body.append(host);`,
		},
		{
			title: `Icon face`,
			html: `<ui-menu
  .state.selection=\${this.state.selection}
  .state.iconFace=\${this.state.iconFace}
  .state.icon=\${this.state.icon}
  .state.values=\${this.state.values}
  .state.items=\${this.state.items}
  @menu:change=\${this.handlePicks}></ui-menu>`,
			js: `// menu:change detail.data carries values and items.
static state = {
  selection: 'multiple',
  iconFace: true,
  icon: 'list-filter',
  values: ['todo', 'doing'],
  items: [
    {
      label: 'To do',
      value: 'todo',
      icon: 'circle',
      iconTone: 'muted',
    },
    {
      label: 'Doing',
      value: 'doing',
      icon: 'circle-dot',
      iconTone: 'info',
    },
  ],
};
handlePicks(domEvent) {
  this.state.values = domEvent.detail.data.values;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Rows: { label, value, description?, icon?, iconTone?, activeIcon?, leadText?, keyboard?, endIcon?, actions?, href?, checkable?, checked?, active?, danger?, disabled?, separator?, heading? }. iconTone colours that row's lead glyph. description is a second line. actions are the row's own buttons, and a press emits menu:action. heading: true is a group label. Null is stored as []. clearItems() sets this to []. An empty source closes a non-inline panel. A filter miss keeps the source, so the panel stays open.`,
			sample: [
				{
					label: `Newest first`,
					value: `newest`,
				},
				{
					label: `Name`,
					value: `name`,
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The row label.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The value a pick writes.`,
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
					description: `The lead glyph.`,
				},
				{
					name: `iconTone`,
					type: `string`,
					optional: true,
					description: `The lead glyph tone.`,
				},
				{
					name: `activeIcon`,
					type: `string`,
					optional: true,
					description: `The lead glyph while the row is active.`,
				},
				{
					name: `leadText`,
					type: `string`,
					optional: true,
					description: `Letters in place of the lead glyph.`,
				},
				{
					name: `keyboard`,
					type: `string`,
					optional: true,
					description: `The shortcut text at the end of the row.`,
				},
				{
					name: `endIcon`,
					type: `string`,
					optional: true,
					description: `A glyph at the end of the row.`,
				},
				{
					name: `tooltip`,
					type: `string|ComponentPartialTemplate|ComponentHTMLTemplate|Element`,
					optional: true,
					description: `The row's hover text, or a rich card (a template or an element) that says more than the label. Empty draws none.`,
				},
				{
					name: `actions`,
					type: `Array<{ id, icon, label }>`,
					optional: true,
					description: `The row's own buttons at its end. A press emits menu:action and leaves the row unpicked.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `An address. A pick navigates there.`,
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
					description: `The row is a danger action.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row does not pick.`,
				},
				{
					name: `separator`,
					type: `boolean`,
					optional: true,
					description: `A rule, not a pick.`,
				},
				{
					name: `heading`,
					type: `boolean`,
					optional: true,
					description: `A group label, not a pick.`,
				},
			],
		},
		{
			name: `checkMode`,
			type: `string`,
			default: `'auto'`,
			description: `auto: a menu with a checkable, checked or active row is a choice menu; checkbox rows show an idle circle, active rows show nothing until picked. A panel whose rows only open submenus reserves nothing. A leaf panel, and a panel that mixes groups and leaves, keeps the column. always: every row shows the idle glyph. active: only the picked row shows a glyph. none: no check glyph at all, including on a checked row. always, active and none win over the group-panel rule. Any other word is auto. The glyphs are the check column, not the row's own icon.`,
			values: [
				`auto`,
				`always`,
				`active`,
				`none`,
			],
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
			description: `start places the check column before the row's own lead icon. end places it after the row's own end icon. Any other word is start.`,
			values: [`start`, `end`],
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Caption beside the button. Empty leaves it out. In a selection it is the accessible-name prefix, after aria.label.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. On a selection button, aria.label replaces only the name prefix and the value stays in the name; label and labelledby stay owned. A plain menu, and the entry and native faces, let aria.label replace the whole name. A name whose prefix and tail are the same string is said once. An icon trigger with no aria.label is named by tooltip. Expanded, haspopup, controls and invalid stay on the component.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The name. On a selection button it replaces only the prefix. On a plain menu it replaces the whole name.`,
				},
			],
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A lucide glyph. On a command menu it replaces the trigger words with an icon trigger (data-icon), and text still names the button. tooltip is that trigger's hover label, and its accessible name unless aria.label is set. The trigger uses padding 0 at every size step, and the caret cluster hides when it has nothing to show, so the glyph stays centred. A selection with icon set shows that glyph ahead of the value and does not set data-icon. iconFace on a single selection uses it only when the picked row has no icon. On a multiple selection the iconFace glyph is this icon, then a lone pick's icon, then list-checks.`,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `Hover label for a command menu's icon trigger. It also names that trigger unless aria.label is set. Empty leaves the tooltip off. It steps aside while the panel is open, so Escape still closes the panel. A selection does not use it. iconFace names itself from the picks.`,
		},
		{
			name: `iconFace`,
			type: `boolean`,
			default: `false`,
			description: `A selection's trigger is a ui-icon-button (#trigger, part trigger). size is its size step (xs, sm, md by default, lg). A single pick shows that row's icon, or icon when the row has none, and that row's label on hover, or the placeholder. The button takes the row's tone: muted and subtle are muted, accent is primary, success, warning, danger and info stay, and any other tone is neutral. A multiple set keeps one glyph, icon, then a lone pick's icon, then list-checks, in neutral ink. A decorative ui-overlay-badge on the corner shows the pick count and hides when the set is empty or showValue is on. Hover lists the picked labels. There is no value text or caret. showValue draws the picked label beside the glyph and leaves the tooltip off. The accessible name is unchanged. aria-expanded and aria-haspopup ride on the button. It is not the popover invoker: a press toggles the panel, and the press that light-dismissed an open panel leaves it closed. Keys are the menu's: Enter, Space and the arrows open. The tooltip steps aside while the panel is open. Editable, native and inline ignore it. A command menu ignores it. ui-icon-menu turns it on.`,
		},
		{
			name: `iconAnimated`,
			type: `string`,
			default: `''`,
			description: `The iconFace glyph's motion recipe, passed to ui-icon's animated key. These hover recipes play under the pointer and ease back as the pointer leaves. Empty keeps the glyph still.`,
			values: [
				``,
				`rainbow`,
				`bob`,
				`settings`,
				`sidebar`,
				`flip`,
				`compass`,
				`hop`,
				`daynight`,
				`palette`,
			],
		},
		{
			name: `showValue`,
			type: `boolean`,
			default: `false`,
			description: `With iconFace, the trigger also shows the picked label beside the glyph. The tooltip stays off, because the words are on the face, and a multiple set draws no count badge. Off keeps the icon-only trigger. The model picker sets it. Other icon menus leave it off.`,
		},
		{
			name: `iconSwap`,
			type: `string`,
			default: `''`,
			description: `The iconFace glyph's swap, forwarded to ui-icon. Empty is the house cross-fade. spring spins the old glyph out and springs the new one in. pop scales it. Any other word is the house cross-fade. ui-icon-menu sets spring. Reduced motion plays none.`,
			values: [
				``,
				`spring`,
				`pop`,
			],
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
			description: `none is a command menu. single is one value: rows are options, the panel floors to the button, and a pick writes value. multiple toggles values and does not write value. Any other word is none.`,
			values: [
				`none`,
				`single`,
				`multiple`,
			],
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
			description: `Inbound seed for a single nested selection. Ancestor values, root first, leaf last. A parent may re-apply it. Picks do not write it. The same members are ignored. A different array replaces livePath and sets value to the leaf, or '' when the path is empty, and does not emit. A value that arrives without its path takes the path of the first leaf that holds it.`,
		},
		{
			name: `livePath`,
			type: `Array<string>`,
			default: `[]`,
			description: `The nested path the menu shows. Seeded from path. A value that arrives without its path takes the path of the first leaf that holds it. A leaf pick, clear, and reset write this. The change payload carries a copy only when the top level has groups.`,
		},
		{
			name: `display`,
			type: `string`,
			default: `'comma'`,
			description: `comma joins multiple labels. chip paints chips and applies only while multiple. path joins a single nested selection's labels with ' / '. leaf is the same face as comma on a single selection. Any other word is comma. A value that arrives without its path takes the path of the first leaf that holds it. The accessible name uses that same face text after the prefix.`,
			values: [
				`comma`,
				`chip`,
				`path`,
			],
		},
		{
			name: `selectAllText`,
			type: `string`,
			default: `'Select all'`,
			description: `Words on the multiple Select all row.`,
		},
		{
			name: `clearAllText`,
			type: `string`,
			default: `'Clear all'`,
			description: `The Select all row's words once every visible enabled option is picked. A press then clears them. Empty keeps selectAllText. It is also the tooltip of the clear-all button on that row.`,
		},
		{
			name: `selectedItemsText`,
			type: `string`,
			default: `'{0} items selected'`,
			description: `Value text once the picked labels pass maxSelectedLabels. {0} is the number of picked labels.`,
		},
		{
			name: `maxSelectedLabels`,
			type: `number|null|string`,
			default: `null`,
			description: `null shows every picked label. auto is the same as null: a comma display never collapses, and only the chip field measures it. A count past this number collapses the value text to selectedItemsText. 0 collapses any non-empty set. It counts item labels.`,
			values: [
				null,
				0,
				1,
				3,
			],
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
			description: `Multiple draws a Select all row above the options. It selects the visible enabled options, and once they are all picked it reads clearAllText and clears them. false hides it. Ignored unless selection is multiple.`,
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
			description: `Empty is the resting face. compact is the chip face. text stays quiet until hover or open. filled paints a filled trigger. Any other word is empty.`,
			values: [
				``,
				`compact`,
				`text`,
				`filled`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `''`,
			description: `Empty is the md text control. xs, sm and lg are the other steps. Any other word is empty. An unsized trigger inherits its context's font. An sm text trigger reads --text-sm, the sm ui-input's step. A text trigger's block size is --control-size-xs, -sm, -md or -lg. Each size's trigger padding fits under its --control-size, so the floor sets the height. --menu-trigger-hit set on the element replaces that size at every text size. An icon trigger keeps its own step on a fine pointer: xs is 1.75rem, sm is 2rem, empty is 2.75rem, and lg is 3.25rem. A coarse pointer floors the icon box at 44px.`,
			values: [
				``,
				`xs`,
				`sm`,
				`lg`,
			],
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
			description: `The host fills its container. The face, the control, the non-icon trigger and the entry fill whatever width the host has, so an author width sizes the field the same way. The words stay at the start and the caret at the end, as on a native select. An unsized host is fit-content, so it keeps its content width in a flex column, a grid, and a block parent. fullwidth is the way to fill. An icon trigger keeps the hit box.`,
		},
		{
			name: `sizing`,
			type: `string`,
			default: `'adaptive'`,
			description: `adaptive hugs the current selection. fixed holds the widest label, including the placeholder, with hidden sizers. Any other word is adaptive.`,
			values: [`adaptive`, `fixed`],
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
			description: `contains, startsWith, endsWith or none. none keeps every row, for rows the caller already chose for the query, as a remote search does. Any other word is contains.`,
			values: [
				`contains`,
				`startsWith`,
				`endsWith`,
				`none`,
			],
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
			description: `Polite live text while a query is set, unless announcePicks. {0} is the visible option count.`,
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
			name: `announcePicks`,
			type: `boolean`,
			default: `false`,
			description: `Runtime. Select all, or Ctrl or Cmd+A, changed the picks under a query, so the live region reads the picked count instead of filterMessage until the query changes.`,
		},
		{
			name: `showClear`,
			type: `boolean`,
			default: `false`,
			description: `A clear segment at the end of the field while a selection value is set: the face joins the rail shell and the clear is its trail, past a hairline, never a glyph over the words. The icon face shows none. Single writes value '' and emits change. Multiple clears values, emits change, and focuses the trigger. It does not open the panel. On an editable face it is not a tab stop. On the plain face it is.`,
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
			description: `Panel max block size, capped at 60dvh. Empty is 14rem. Any other length works. The property is maxHeight because scrollHeight is an element property.`,
			values: [
				`14rem`,
				`18rem`,
				`20rem`,
			],
		},
		{
			name: `scrollFade`,
			type: `boolean`,
			default: `false`,
			description: `true fades the list's scrolling edges with the shared adaptive fade (the one ui-scroll-area draws): the edge the list rests on stays clear and fades in as the list scrolls away from it, so a fade always means more rows wait that way. It rides the list's own scroll timeline; an engine without scroll timelines shows no fade, because a static one would cover the first and the last row at rest. Every ui-menu variant (select, combobox, multi-select, cascade, context menu, split button, account menu) takes it. ui-menubar and ui-nav-section draw their own panels and do not.`,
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
					description: `The row height in px. The window stays off without it.`,
				},
				{
					name: `overscan`,
					type: `number`,
					optional: true,
					description: `Extra rows outside the window. Empty uses the controller default.`,
				},
			],
		},
		{
			name: `align`,
			type: `string`,
			default: `''`,
			description: `start, center or end. Empty is auto: start in selection mode, center otherwise. Any other word is that auto.`,
			values: [
				``,
				`start`,
				`center`,
				`end`,
			],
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
			values: [
				null,
				true,
				false,
			],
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
			default: `true`,
			description: `false draws no button. show() and showFrom(anchor) open the panel. showFrom(anchor, { focus: false }) leaves focus where it is, so a field keeps its caret while the rows show. focusFirst() moves focus to the first enabled row. A close that still has focus in the panel returns focus to that anchor.`,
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
			description: `Forwarded to ui-menu-pane. stack is a column. columns is the grid, and only while columnCount is above 0: a row's column places it, and the panel widens to 48rem and scrolls sideways past that. Any other word is the column.`,
			values: [`stack`, `columns`],
		},
		{
			name: `columnCount`,
			type: `number`,
			default: `0`,
			description: `Forwarded to ui-menu-pane. With layout columns, the column count. 0 stays a stack.`,
		},
		{
			name: `editable`,
			type: `boolean`,
			default: `false`,
			description: `The selection face is a text input. Typing writes filterValue, and Enter picks the cursor row or an exact label match. An emptied draft commits ''. Editable hides the panel search.`,
		},
		{
			name: `forceSelection`,
			type: `boolean`,
			default: `false`,
			description: `Editable commit when the draft is not exactly one option label. True restores the committed label and emits nothing. False stores the typed text. An emptied draft commits '' either way.`,
		},
		{
			name: `side`,
			type: `string`,
			default: `'bottom'`,
			description: `Viewport side the panel opens from. Empty is bottom. A nested menu asks for right, and RTL asks for left so the flip still has an opposite.`,
			values: [
				`bottom`,
				`top`,
				`left`,
				`right`,
			],
		},
		{
			name: `offset`,
			type: `number`,
			default: `6`,
			description: `Gap in pixels between the trigger and the panel. 0 and any value that is not a number read as 6.`,
		},
		{
			name: `closeOnLeave`,
			type: `boolean`,
			default: `true`,
			description: `Close when the pointer leaves the trigger and the panel. A context menu turns it off.`,
		},
		{
			name: `closeOnScroll`,
			type: `boolean`,
			default: `true`,
			description: `Close when the page, or any ancestor scroll root, scrolls.`,
		},
		{
			name: `submenuMode`,
			type: `string`,
			default: `'auto'`,
			description: `auto follows the viewport: an inline accordion below submenuBreakpoint, a flyout from that bucket up. flyout and inline are fixed. Empty and any other word are auto. Nested menus inherit the mode.`,
			values: [
				`auto`,
				`flyout`,
				`inline`,
			],
		},
		{
			name: `submenuBreakpoint`,
			type: `string`,
			default: `'md'`,
			description: `Width bucket where submenuMode auto switches from an accordion to a flyout. The buckets are xs, sm, md, lg, xl and xxl. Empty is md. A name that is not a bucket reads as wide, so auto stays a flyout.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
				`xxl`,
			],
		},
		{
			name: `showClearAll`,
			type: `boolean`,
			default: `true`,
			description: `A clear-all icon button on the end of the Select all row. It clears every pick, the ones the filter hides included, and rests while nothing is picked. Its tooltip is clearAllText, and an empty clearAllText leaves it with none. false leaves it out. It shows only with the Select all row.`,
		},
		{
			name: `sort`,
			type: `string`,
			default: `''`,
			values: [``, `label`],
			description: `label orders the rows A to Z by label. See Sort. Empty keeps the order items gives.`,
		},
		{
			name: `clearing`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `True while the face's clear motion plays. The menu writes it.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Trigger words. Wins when it has words. Names the trigger through aria-labelledby. Whitespace-only light DOM does not count.`,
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
			name: `--menu-trigger-hit`,
			default: `unset`,
			description: `Set on the ui-menu element, the exact box of an icon trigger, and the block size of a text trigger at every size. Unset, an icon trigger follows size on a fine pointer (xs 1.75rem, sm 2rem, empty 2.75rem, lg 3.25rem) and a text trigger reads --control-size for its size. A coarse pointer floors an icon trigger at 44px, and the control scale itself rises to --hit-minimum. ui-breadcrumbs and ui-panel set it to --control-size-sm.`,
		},
		{
			name: `--menu-face-block`,
			default: `var(--control-size-md, 2.25rem)`,
			description: `The block size of a face: xs, sm, empty and lg read --control-size-xs, -sm, -md and -lg. --menu-trigger-hit replaces whichever size is showing. A text trigger's floor, the chip field's minimum and a text field's shell (ui-combobox) read it, so size changes all three. The clear cell after the hairline is that size wide, so it never makes the field taller. Each face resets it, so a nested menu keeps its own size.`,
		},
	],
	events: [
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
			name: `menu:action`,
			data: {
				id: `string`,
				value: `string`,
				item: `object`,
				index: `number`,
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
	sections: [
		{
			title: `Form`,
			body: `A selection menu extends FormControl. Multiple stores the live set. Single stores the value and the path; a string restore writes the value and leaves the path. A command menu does not publish.`,
		},
		{
			title: `Menu pane`,
			body: `ui-menu-pane is layout only. It has no items. ui-menu, ui-context-menu, ui-split-button and ui-menubar-pane each keep list('items', UIMenuItem) and wrap that list in one ui-menu-pane. The rows are light children of the pane and project through its slot, which is display:contents, so the rows are the flex or grid items of .menu-pane. layout stack (the default) is a column with gap var(--select-option-gap) and no padding of its own. layout columns sets data-grid, data-flow, data-column-gap and --menu-columns on .menu-pane. Check fields are merged into each row by the list. Caller items are not written, so two menus can share one array.`,
		},
		{
			title: `Rows`,
			body: `A row paints its label as text, so markup in the label is escaped. focus() focuses the row's control. A click emits menu-item:select with value and href. focusItem finds that row with findComponent('ui-menu-item', ...) where state.value matches the item, and calls focus(). A row's own button (actions) emits menu-item:action with its id and the row's value. The menu that owns the row names the item, the root menu emits <feature>:action { id, value, item, index } (actionEventName), and the menus close as a pick closes them. The row stays unpicked, so no select or change follows.`,
		},
		{
			title: `Check column`,
			body: `A row keeps its own icon, or leadText, in the lead column, and activeIcon replaces that icon while the row is selected. That column's own ink is muted. iconTone on the item colours the lead glyph: muted, subtle, success, warning, danger, info, or accent. Empty keeps the row ink. The label is unchanged. The check column is separate and carries the success colour, the spring swap and the circle fill.

The menu resolves the check from checkMode, checkIcon, activeCheckIcon, activeCheckFilled and checkPosition, and merges checkIdle, checkActive, checkFilled, checkEnd and rowRole into each row. It does not write the caller's item, so a row that was active does not keep a circle after the pick moves.

checkMode auto treats a menu with a checkable, checked or active row as a choice menu. Checkbox rows show an idle circle. Rows picked by active show nothing until picked. always shows the idle glyph on every row. active shows a glyph only on the picked row. none draws no selection glyphs. A given checkIcon is the idle glyph on every row. The picked glyph is activeCheckIcon, or check when that is empty. activeCheckFilled, when the idle glyph is circle, keeps that circle and fills it on the picked row. The fill is currentColor, so the colour is the check column's success colour. A dashed ring or any other idle glyph does not fill; it still uses activeCheckIcon.

checkPosition start, the default, places the check before the lead icon. end places it after the row's own end icon.

The check column is shown only when the row has a glyph. A checkMode active menu therefore no longer aligns unchecked labels to a check column. Toggle rows and selection rows keep their idle circle, so a check landing on them does not shift the label. A pure action menu shows no check column. A panel whose rows only open submenus reserves no check column under auto: no idle circle and no check slot. A panel that holds a leaf, including a mix of groups and leaves, keeps the column on every row so the labels stay aligned. The leaf that holds the value still shows its check. checkMode always, active and none win over that rule. A flat selection, a multiple selection and a listbox are unchanged. The owner stamps rowRole menuitemcheckbox on a checkable or checked row, and menuitem on the others. A selection menu can stamp option; the row then exposes aria-selected.`,
		},
		{
			title: `Selection`,
			body: `selection single is a listbox button. The trigger shows the menu icon when icon is set, then the picked row's icon or leadText, then the picked label or the placeholder, then a caret. data-icon stays off, so the square icon trigger is only a command menu. iconFace swaps the trigger for a ui-icon-button at the menu's size that shows the picked row's icon (or icon, when the row has none), with the picked label as its tooltip and no value text or caret. The button takes that row's iconTone: muted and subtle are muted, accent is primary, success, warning, danger and info stay, and any other tone is neutral. The text trigger's value lead uses the same iconTone as a raw ui-icon tone, or default when the row sets none. showValue draws the picked label beside the glyph and leaves the tooltip off. The accessible name is still the caption plus that label. A name whose prefix and tail are the same string is said once. Editable, native and inline ignore iconFace. Fixed sizing keeps hidden sizers for every label and the placeholder, and reserves the lead box when the list mixes leads. The panel floors to the button width. align empty opens from the start edge. The owner stamps checkable, checked (item.value === value) and rowRole option. Caller items are not written. Every pick emits <feature>:select. The value is written, and <feature>:change is emitted, only when the value changed. checkMode none draws no check; the picked option is marked by its selected style. aria-haspopup is listbox, the surface role is listbox, and focus moves onto the option. Selection matches top-level items only. Nested items are submenus, not options. Hierarchical picking is ui-cascade-select.

editable, default false, replaces the trigger button with the input and the caret button. Turning it off after connect puts the button back and drops the input and the caret. The clear button stays in either face. An emptied draft, including whitespace, commits value '' and emits <feature>:change { value: '', item: null } even when forceSelection is set. Focus leaving the component commits the same way and closes the panel. The input blur commits that draft as well; a clean field is not committed twice. Escape while the popup is open closes it and keeps the draft. Escape while it is closed and the draft is dirty restores the committed label. A closed clean field leaves the key alone. The caret and the clear button on the editable face are not tab stops, so Tab leaves the control. The plain face's clear button stays tabbable. A non-empty draft that is not an exact label still restores when forceSelection is set. clearItems() sets items to []. Null items are stored as []. An empty source closes a non-inline panel. A filter miss does not, so emptyMessage or emptyFilterMessage can show. open, default false, shows the panel when set and hides it when cleared. Disabled forces open false. The popover toggle writes open back.

native, default false, replaces the trigger with a select. It applies only when the menu is a single selection, not editable, not inline, and showTrigger is on. Editable, inline, showTrigger false, and selection none ignore it. The panel never opens and no rows are created. Setting open true writes it back to false. Separators, headings, and rows with child items are not options. An item whose value is '' is an ordinary option, selected by identity, and it stays after a pick. With no such item, a disabled lead holds the placeholder and hides once a row matches the value, including a value of 0. The pick is the same selectIndex path: select every time, change only when the value changed. The option string is not parsed, so a number stays a number. The select has no name; the host ElementInternals still publish a named selection. Host focus lands on the face for the trigger, the entry, and the select. On a coarse pointer the control uses appearance auto so the phone keeps its OS picker. A fine pointer keeps the base-select picker. The select's accessible name is the caption, or the trigger words when there is no caption, and nothing when both are empty. It does not append the value. A caption uses aria-labelledby menu_caption.`,
		},
		{
			title: `Multiple`,
			body: `selection multiple keeps value for the single mode and writes liveValues. values is only the inbound seed. A pick toggles membership. Every pick emits <feature>:select. <feature>:change { values, items } fires when the set changes. items are the matched rows in values order. Rows are options with aria-selected. The panel sets aria-multiselectable. Caller items are not written. The trigger name is prefix: display text, the same value-carrying rule as single. Two equal halves are said once.

iconFace on a multiple selection keeps one glyph: the menu icon, then a lone pick's icon, then list-checks. The ink stays neutral, even when one row is picked. A decorative ui-overlay-badge on the corner counts the picks and hides when the set is empty. The tooltip lists the picked labels, the same string the value span shows, and steps aside while the panel is open. showValue draws that string beside the glyph, and then there is no badge and no tooltip.

closeOnSelect null follows the mode. Multiple stays open. Single and command menus close. true or false wins. A row's own closeOnSelect true or false wins for that pick. A group row set false keeps a pick inside its list from closing the root. A nested menu that stays open does not dismiss the root. A nested menu copies the raw value, so null lets that menu resolve its own mode.

display comma joins the picked labels in the value span. Past maxSelectedLabels the span shows selectedItemsText, and {0} is the number of picked labels. null shows every label. 0 collapses any non-empty set. auto never collapses that comma display; only the chip field measures it. display chip hides that join while labels are showing. A rail field, a chip field or any face that shows its clear, fuses .menu-control into a rail-shell (railField). The clear button wears the trail, so the field is one bordered surface: chips, then the trigger, then the clear control. The caret stays at the trigger's inline end. The open panel anchors on that shell, so matchWidth follows the field. selectionChips() renders in that shell, before the trigger button, and the base returns nothing. A subclass paints the chips there, outside the button. A collapsed chip set still shows selectedItemsText in the value span. Empty shows the placeholder. Focus and invalid outlines sit on the shell, inset, because the shell clips overflow.

showToggleAll, default true, draws a Select all row, selectAllText, above the list: a button named by the words it shows. It selects every visible enabled option. Once they are all picked its words read clearAllText, and a press clears those options. The two words share one cell and cross-fade, so the row keeps its width. A filter limits that set. The row's own press leaves the picks the filter hides. Disabled rows and submenu rows are not options. data-picked is true, false, or mixed. The row wears the rows' check column: their idle glyph while nothing is picked, a minus (circle-minus beside a circle check) while only some are, and their picked glyph once every visible option is. A menu whose rows draw no check draws none there. ArrowDown from that row moves into the list.

showClearAll, default true, puts a clear-all icon button on the end of that row. It clears every pick, the ones the filter hides included, rests while nothing is picked, and hands focus to Select all. ArrowDown from it moves into the list too.

showClear clears values, emits change, and focuses the trigger. selectionLimit disables further unselected rows. Picked rows stay operable. 0 is a real cap. null does not cap.

Space and Enter toggle the focused row. Shift+Arrow adds the next enabled row and does not wrap. Type-ahead still moves focus and does not pick. Tab closes and does not pick. Escape closes. Backspace on the trigger removes the last pick when display is chip. selectOnFocus does not run. Ctrl+A and Cmd+A add the visible enabled rows and do not clear. A field that holds text, the panel search included, keeps the chord, so it selects that field's text.

A named menu publishes FormData with one entry per value. required fails while the set is empty. Reset restores the connect-time array. native is ignored. editable stays single-only. The live region uses selectionMessage with the real count, and emptySelectionMessage when none. Under a query it reads filterMessage until Select all, or Ctrl or Cmd+A, changes the picks (announcePicks); the next query edit reads the results again.`,
		},
		{
			title: `Keyboard`,
			body: `The trigger and the panel share one key path. A key whose default is already prevented is ignored, so a nested layer can spend it first.

| Key | Trigger (closed) | Panel |
| --- | --- | --- |
| Enter, Space, ArrowDown, Alt+ArrowDown | Open and focus the selected row, or the first | Enter and Space pick a leaf, then close when a pick hides the panel, and focus the trigger. On a submenu row they open that level |
| ArrowUp | Open and focus the selected row, or the last | Move to the previous row |
| ArrowRight | | Open the focused row's submenu and focus its first row. On a leaf with its own buttons, move onto the first of them, and on a button move to the next. Any other leaf ignores it |
| ArrowLeft | | In a nested level, close that level and focus its parent row. On a row's own button, move to the one before it, or back to the row |
| Alt+ArrowUp | Nothing | Pick the focused row and close |
| Home, End | | First row, last row |
| PageUp, PageDown | | Move by the number of rows that fit in the panel, and stop at the ends |
| Tab | | In single selection, pick the focused row, close at once, and let focus move on. Multiple closes without a pick |
| Shift+ArrowUp, Shift+ArrowDown | | Multiple only. Move to the next enabled row and add it. Does not wrap, and does not toggle a picked row off |
| Ctrl+A, Cmd+A | | Multiple only. Add every visible enabled option, up to selectionLimit. Does not clear. A field that holds text keeps the chord |
| Escape | | Close one level and focus the parent row. At the root, close the menu and focus the trigger. An inline root does not dismiss |
| A letter | Open and focus the first row whose label starts with the buffer | Same, without opening. Multiple moves focus and does not pick |

The buffer resets 500 ms after the last letter. The same letter repeated inside that window cycles the rows that start with it. A longer string focuses the first match. ArrowDown from the panel search moves to the first matching row. Escape in an empty search closes. ui-search-input clears a search with text and spends the key, and the panel stays open. show(), hide() and toggle() are the commands. show() on an open panel and hide() on a closed one do nothing: nothing is shown or hidden again, no event is emitted and focus does not move. showFrom(anchor) is the same open as show(), with the anchor kept. showFrom(anchor, { focus: false }) leaves focus where it is, so a field keeps its caret while the rows show. focusFirst() moves focus to the first enabled row. A menu with showTrigger false keeps that anchor, and the close returns focus to it. The panel emits <feature>:open and <feature>:close. Focus entering the menu emits <feature>:focus, and focus leaving it emits <feature>:blur. An inline panel does not emit open or close, and Escape does not dismiss it.

Where this differs: before-show and before-hide do not cancel the open, so there is no before-open. PageUp and PageDown move by a visible page and stop at the ends. A repeated letter cycles the matching rows. Tab in single mode picks and leaves; multiple closes without a pick. Focus moves onto the row, because aria-activedescendant cannot cross the shadow root, so focus and blur mean the menu gained or lost focus rather than the trigger blurring onto its own row. An editable face keeps that focus in the input and paints the cursor as data-roving, the same rule as focus-visible. selectOnFocus writes the value and emits change only, and it does not close. On an editable face it does not run, so arrowing does not replace the draft.`,
		},
		{
			title: `Panel`,
			body: `A popup builds its head, its scroller (the hover pill, the empty copy and the rows pane), its search and its select-all on the first open. fillPanel() builds them from openSurface, from the surface's beforetoggle on a popovertarget press, and from the context menu's openAtPointer. The surface and the live region stay built, because the surface is the popover a native trigger opens. An inline menu builds those parts at connect. warmPanel preloads the row class and the pane at connect. An open whose parts are still mounting waits for them before the reveal. A close before that reveal emits no close and clears revealQuiet and keepFocus. The clear control is built while it shows, and kept for the next time it shows.

filter shows ui-search-input above the rows. editable hides that search: the text face is the query. The rows are filter('items', rowClass, keepFilteredItem). The keep-test reads filterValue, filterMatchMode (contains, startsWith, endsWith, none), filterFields (label by default) and filterLocale. The list freezes the test, so a query change calls refreshView. A query hides separators. A heading stays while a later row in its group matches. <feature>:filter carries { value }. resetFilterOnHide clears the query on close. autoFilterFocus moves a pointer open onto the search; a keyboard open still lands on its row. ArrowDown from the search focuses the first matching row.

emptyMessage, emptyFilterMessage, filterMessage, selectionMessage and emptySelectionMessage are the empty and count strings. The empty ones paint in the panel. The count ones sit in one polite live region. The empty slot replaces the painted message. filterUsesEmptyMessage, default false, paints emptyMessage on a filter miss.

showClear ends the field on a clear segment, the rail trail past a hairline. It writes value '' and emits change, and it does not open. On the editable face that button is not a tab stop. On the plain face it is. loading replaces the caret with ui-spinner, or with loadingIcon. caretIcon and clearIcon name glyphs. maxHeight is the panel max block size (14rem, capped at 60dvh).

Slots: header, footer, empty, value. panelHeader() is the panel's first content, above the header slot. The base returns nothing; a subclass that heads its rows with a block of its own (who is signed in, a summary) returns it there and keeps this panel. A custom option is a UIMenuItem subclass named by static rowClass on the menu subclass. ui-split-button and ui-context-menu render this panel. ui-context-menu overrides popoverMode() and stays manual. A subclass that paints its own panel keeps its own list() call. rowClass names the row for this panel. Groups are rows with heading: true.

The panel wears the shared popover motion (core/dom/popover-motion.css): it grows out of its anchor on a spring and leaves quicker on --ease-in, held in the top layer through the leave. It is shown one task before it is placed, and is-open after that placement is the gate through data-reveal, so until then it takes no pointer; the filter and the hover pill reset after the leave through deferCloseReset and resetAfterClose, and a reopen during the leave flushes that reset first. A control outside the panel that opens it by script names the panel as its popover target, so a press on that control is not a light dismiss of its own panel. The trigger does, and so do the latching halves of ui-split-button. When the component owns the toggle, that button sets popovertargetaction="show" and the click is cancelled, so the button's own action never runs. A button in another shadow root sets popoverTargetElement instead of an id. A press on the control of a pinned panel is one close, and a press on a sibling control switches the panel. Never guard a reopen with a clock. A composed control that cannot carry popovertarget, such as the iconFace button, notes the press with noteAnchorPointerDown, noteAnchorPointerUp and consumeAnchorToggle.

The open panel is focused with focusPanel, which passes focusVisible false. A plain focus() matches :focus-visible, and util-focus then drops the panel's elevation.

menuLatched is the pin, a plain field a subclass sets when a press or a key opens the panel. While it is true the panel stays when the pointer leaves, as with closeOnLeave false, and hover toward a submenu still works. Every close clears it. A hover open leaves it false, so that panel closes on leave. ui-split-button and ui-nav-section set it. The menu's own trigger does not, and ui-menubar opens on no hover and sets none. A click on the control of a hover-opened panel only pins it, and the next click closes. A hover that switches a pinned panel keeps the pin. A subclass whose handleToggle does not call super clears the pin itself. Never add a second latch field, and never override handlePointerWatch to skip the close.

Touch fires pointerenter before pointerdown. Gate a hover-open and a hover-close with pointerHovers from uwc. Never read pointerType for this.

A menu that turns inline builds its rows at once. Each toggle takes the next openTurn, so a close or a newer open drops a reveal that is still waiting.`,
		},
		{
			title: `Single selection`,
			body: `selection single is single selection. The keyboard table is the Keyboard section. This is the rest.

- value. <feature>:change only when it changes. <feature>:select on every pick
- items. { label, value, description?, disabled?, heading? }
- Not supported. The item shape is the contract. Groups are rows with heading: true. Object values are not supported
- The same names. The field is ui-search-input. Rows go through filter(). <feature>:filter { value }
- The same strings. Empty copy paints in the panel. Counts sit in one polite live region
- showClear. Writes value '' and emits change. Does not open
- loading, loadingIcon, caretIcon. clearIcon names the clear glyph
- maxHeight, default 14rem, capped at 60dvh. scrollHeight is an element property
- virtual: { estimatedHeight, overscan }. ListVirtualController. Read once, on the first render. Set it before the element connects
- <feature>:load { first, last }. last is inclusive. The controller's window end is exclusive
- placeholder, disabled, invalid, size, variant ('' / compact / text / filled), fullwidth
- highlightSelected, autoOptionFocus, selectOnFocus, focusOnHover
- Selection face is a text input: role combobox, aria-autocomplete list, aria-expanded, aria-controls the listbox in this shadow. The input and the caret are rendered only while editable is set. A plain menu renders the trigger button and omits both. editable can change after connect. Typing sets filterValue through the same keep-test and emits <feature>:input { value }. Enter picks the cursor row. With no cursor, or on blur, a draft that exactly matches one option label (trimmed, case-insensitive, filterLocale) picks that option. An emptied draft, including whitespace, commits value '' and emits <feature>:change { value: '', item: null } even when forceSelection is set. forceSelection, default false, otherwise restores the committed label and emits nothing. False stores the typed text and the change item is null. Focus stays in the input. The cursor row is data-roving, because aria-activedescendant cannot cross the item shadow. The caret toggles the panel and is not a tab stop. showClear still clears, and on this face it is not a tab stop either, so Tab leaves the control. Focus leaving the component commits the draft and closes the panel. Escape while the popup is open closes it and keeps the draft. Escape while it is closed and the draft is dirty restores the committed label. selectOnFocus does not rewrite the field while arrowing
- Not supported. The panel is a top-layer popover
- Not supported. Parts and tokens: part trigger, --menu-max-height, --menu-option-selected
- The same slot names. empty replaces the empty message
- static rowClass on a UIMenu subclass (a UIMenuItem subclass). Groups are heading rows
- caretIcon, loadingIcon, clearIcon. A glyph name, not a slot
- show(), hide(), toggle(). showFrom(anchor) is show() with the anchor kept. showFrom(anchor, { focus: false }) leaves focus where it is, so a field keeps its caret while the rows show. focusFirst() moves focus to the first enabled row.
- Omitted. They fire and do not cancel the open
- <feature>:open, <feature>:close, <feature>:focus, <feature>:blur, <feature>:filter
- Extends FormControl. el.value reads and writes the model: the value string, or the live set when multiple. .value =, reset, and restore are silent. A user pick still emits change. Internals attach once. Validity runs for every selection. setFormValue runs only while a name is set and the author has not disabled the control. A disabled control publishes null, and publishes again when disabled clears. Removing the name publishes null. An empty model publishes null. Multiple publishes one FormData entry per value, and that FormData is the restore state. Reset restores the connect-time model, and a single selection also restores its path. formDisabled is separate from disabled: the control is inert when either is set, and the form clearing its flag leaves the author's disabled in place. The browser omits a fieldset-disabled control. isFormControl() is false while selection is none, so a command menu does not publish, and neither do ui-split-button, ui-context-menu, ui-menubar, or ui-nav-section. The validity anchor is the face. data-filled follows a filled selection. Float placements are variant over, in, and on. Ifta is variant in-fixed.`,
		},
		{
			title: `Multiple selection`,
			body: `selection multiple is multiple selection. The single-choice rows above still apply. This is what multiple adds.

- selection multiple, values. value stays the single pick. <feature>:change { values, items } when the set changes. <feature>:select on every row pick
- display comma joins labels in the value span. display chip hides that join. A chip field, or a face that shows its clear, is one rail: chips, the trigger, then the clear trail. selectionChips(), before the trigger button, returns nothing. A subclass paints the chips outside the button
- maxSelectedLabels, selectedItemsText. {0} is the picked-label count. null shows every label. auto never collapses a comma display; only the chip field measures it
- selectionLimit. Extra unselected rows disable. 0 is a real cap. null does not cap
- showToggleAll, default true. selectAllText is the row's words, and clearAllText once every visible enabled option is picked. It toggles the visible enabled options, sets data-picked true, false, or mixed, and draws the rows' own check glyph, a minus while only some are picked. A filter limits it. Hidden picks stay
- showClearAll, default true. The icon button on the end of that row clears every pick, hidden ones included
- showClear clears values, emits change, and focuses the trigger
- Shift+ArrowUp and Shift+ArrowDown add the next enabled row. They do not wrap and do not toggle a row off. Ctrl+A and Cmd+A add every visible enabled option, except in a field that holds text
- closeOnSelect null stays open. An explicit true closes
- iconFace keeps one glyph (the menu icon, then a lone pick's icon, then list-checks), a decorative count badge, and the picked labels in the tooltip. The ink stays neutral. showValue spells the picks and drops the badge and the tooltip
- Ignored while multiple. editable stays single-only
- A named menu publishes FormData, one entry per value. required fails on an empty set. Reset restores the connect-time array.`,
		},
		{
			title: `Presentation`,
			body: `The host is inline-block and fit-content, so an unsized menu keeps its content width in a flex column, a grid, and a block parent. fullwidth is the way to fill: the host is then a flex row at the container width. An author width sizes the field the same way. The face, the control, the non-icon trigger and the entry fill the host. An icon trigger keeps the hit box, uses padding 0 at every size step, and hides the caret cluster when every caret in it is hidden, so the glyph stays centred.

showTrigger, default true, draws the button. false draws none. The menu opens with show() or showFrom(anchor). showFrom(anchor, { focus: false }) leaves focus where it is, so a field keeps its caret while the rows show. focusFirst() moves focus to the first enabled row. A close that still has focus in the panel returns focus to that anchor. The nav rail's slim flyout is this menu.

inline, default false, draws the panel in the page and always visible. There is no popover attribute, no trigger, and no close on leave, scroll, or pick. The panel is one tab stop (tabindex 0) until focus is on a row; then the panel leaves the tab order, and Shift+Tab from that row leaves the menu. Focus leaving the menu puts the panel back at 0. Tab moves focus onto the selected row, or the first enabled row. Arrows, Home, End, Page, type-ahead and a pick still run. Escape does not dismiss it. The host carries data-panel=inline. data-inline stays the layout token.

context-menu, menubar, split-button and nav-section render their own faces, so these flags do not change them. context-menu already has no button.`,
		},
		{
			title: `Hover pill`,
			body: `Each panel has one hover pill, a tint that glides onto the lit row on the stretch clocks. The edge it moves toward leads. The other trails and settles a touch past. The lit row is the roving row, and with focusOnHover off it is the row under the pointer. The first light lands in place and fades in. A disabled row is never lit, so the pill stays on the last row it lit. Leaving the rows keeps a key cursor, an editable cursor, and a row whose submenu is open. A pointer-only light leaves. A row the panel no longer draws hides the pill.`,
		},
		{
			title: `Submenus`,
			body: `A row whose item has a non-empty items array hosts a nested ui-menu. The row mounts that menu in its shadow on the first open, with showTrigger false, side right, and align start. Each level is a menu: roving, type-ahead, Page keys, focusOnHover, and the check policy are the menu's own, not a second controller. The chevron is submenuIcon, chevron-right by default, and every nested level uses the root menu's glyph. It flips in RTL. The row sets aria-haspopup=menu and aria-expanded. The nested panel's role is menu and its accessible name is the row label. The owner stamps aria-setsize and aria-posinset per level. Separators and headings are not in that set.

The owner's rowState stamps a plain submenu object onto those rows: checkMode, checkIcon, activeCheckIcon, activeCheckFilled, checkPosition, size, closeOnSelect, focusOnHover, and submenuDelay. It does not stamp feature, so a nested menu does not emit the root's events. The row binds that object onto the nested menu. Placement is right-start. It flips when that side does not fit. RTL asks for left so the flip still has an opposite. A cross-axis offset pulls the panel up by the gap between the panel's top and its first row, so that row lines up with the parent row.

Click, Enter, Space, and ArrowRight open a submenu row. A keyboard open focuses the first nested row. A pointer open leaves focus where it was. A submenu popover is manual, so a pointerdown on its row does not light-dismiss it. A click on a group that is already open leaves it open. ArrowLeft in a nested level closes that level and focuses the parent row. The layer stack owns Escape. Each open command level, including a hover-opened submenu and an expanded accordion, is its own layer. Escape closes that level and returns focus to the parent row, or to the trigger at the root. An inline root is not a layer. A key a deeper level already spent does not close the level under it.

A nested leaf pick is re-emitted by each parent row as menu-item:select, carrying path. path is [{ item, index }, ...] from the root to the leaf. The root emits one <feature>:select { value, item, index, href, path } and closes the chain when a pick hides the panel. The check-swap wait uses the picked level's rows. If the picked item's command is a function, that level calls it with { item, domEvent }. A pointer pick passes the menu-item:select event. A keyboard pick passes the keydown. The event is not a field of menu-item:select or of the root select payload. Nested menus emit no feature events of their own. An item with visible false is not rendered. The keep-test drops it. The source item is not copied. A single selection whose top level has groups commits a nested leaf on the root. See Nested selection. A command menu still does not write a value from a nested pick. nav-section is not a submenu host. It is a disclosure of nav-link rows.

context-menu's root is a manual popover. Submenus are manual too, so the owning row's pointerdown does not dismiss them. The closed branch of the toggle still closes every open submenu, so an outside pointer, a pick, and another context menu opening take them down with the root. Escape closes only the top level. closeOnLeave stays false: the root pointer watch stays armed, and leaving does not close the menu. A menubar ArrowRight opens the focused row's submenu, and otherwise moves to the next menu. ArrowLeft closes the innermost open submenu and focuses its parent row, and otherwise moves to the previous menu. Opening a pane closes open submenus first. Escape in a nested level closes that level. Escape on the pane closes the pane and returns focus to the bar item. A split-button pick emits split-button:select with the same path and closes the chain.

A submenu row opens on hover after submenuDelay, 150 ms by default. Hovering a different row after that delay closes the open submenu, whether or not the new row has children, and a row that has children opens in its place. A diagonal move from the open row toward its submenu stays in a triangle, so the sibling under that path is not hovered and focusOnHover does not close the submenu on the way. A popover allows the hover as soon as it is open. An inline menu does not subscribe to the pointer until a click or a key engages it. isOpen() is not that flag. One subscription sits on the root. Nested menus do not arm one. Open nested surfaces count as inside, and the padded rect still bridges the gap. The watch stays armed when closeOnLeave is false, and then leaving does not close the menu. Scrolling a panel closes the deeper levels it opened. The listener is on that panel, because a scroll does not cross a shadow root.

## Submenu mode

submenuMode auto (the default) is a flyout at the submenuBreakpoint width bucket and an inline accordion below it. The default bucket is md. flyout and inline are fixed, and nested menus inherit the mode. An accordion row owns expanded: the nested menu stays mounted and hides when collapsed, the chevron rotates, and hover does not open or close it. ArrowDown on the last row of a nested accordion bubbles to the next row of the parent. ArrowUp into an expanded row lands on its deepest visible row.

Escape on a command menu closes one level, per the WAI-ARIA APG, through the layer stack. A selection tree is one layer: Escape closes the whole popup and returns focus to the trigger. command receives the select event or the keydown, not a field of the payload. nav-section stays a disclosure of nav-link rows. Never call a method on a nested menu, or write its fields, before that element is upgraded and connected. A face overrides menuFace or triggerFace and does not copy panelSurface. ui-account-menu overrides triggerFace and panelHeader.`,
		},
		{
			title: `Nested selection`,
			body: `A single selection whose top-level items contain a group (a non-empty items array) commits a nested leaf on the root. path is the inbound seed. livePath is the path the menu shows. A pick writes livePath and value and emits <feature>:change { value, path, item }. It does not write path. The same path members are ignored. A different path replaces livePath and sets value to the leaf, or '' when the path is empty, and does not emit. A flat select still emits { value, item } with no path. Multiple is unchanged and does not use path.

display comma and leaf show the leaf. display path joins the labels with ' / '. A value that arrives without its path takes the path of the first leaf that holds it. In single mode comma reads as leaf. chip is multiple only. The trigger name is prefix: face text. The prefix is aria.label, or the caption, or the trigger words. The tail is the same string the face shows.

A group row only opens. It does not commit. selectedItem follows livePath when it is set, otherwise a top-level leaf, otherwise a depth-first leaf. Groups are not returned as leaves. Clear writes livePath [] and value '' and emits. Reset restores the connect-time path and value. Opening the panel reveals a live path of two or more steps and emits <feature>:group-change { item, path } once for each group that goes from closed to open. A click on a group that is already open does not emit again.

The panel role is tree. The trigger is a combobox with aria-haspopup tree and aria-controls menu-pop. Rows are treeitem with aria-level, aria-setsize, aria-posinset, aria-expanded on groups, and aria-selected. A nested menu is selection none and relays the leaf to the root. The select event path stays [{ item, index }, ...]. The change path is the value array.

ui-cascade-select is this mode with display path and deselectable false. showClear and fullwidth stay off unless authored. Its items nest in items.`,
		},
		{
			title: `Cascade selection`,
			body: `ui-cascade-select is a ui-menu preset. The keyboard and the tree roles are Nested selection. This is the rest.

- value. The leaf. <feature>:change { value, path, item } when a group is in the top level
- items
- Not supported. The item shape is the contract. label and value
- display leaf and path on the existing display key. comma reads as leaf in single mode. chip stays multiple
- path is the inbound seed. livePath is the path that is showing. A pick does not write path. A value that arrives without its path takes the path of the first leaf that holds it
- placeholder, showClear, loading, disabled, invalid, variant, size, fullwidth. Fluid is fullwidth. showClear and fullwidth stay off unless authored
- rowClass, the value slot, caretIcon, loadingIcon, submenuIcon (the root glyph at every level), header, footer
- ui-field. over, in, and on are the float placements. Ifta is variant in-fixed. The trigger reads the field's --uwc-float-placeholder (its placeholder is transparent while the label rests on it) and --uwc-float-control-pad-block-start (room for a label parked inside the box)
- Space, Enter, ArrowDown, ArrowUp, Alt+ArrowDown, and type-ahead open. Alt+ArrowUp does not. A keyboard open with a nested value reveals the path and moves focus to that leaf, in its own level. With no value it lands on the first row, or the last for ArrowUp. A pointer open focuses the panel and highlights no row. Highlighting the selected option on every open
- Up and Down stay in the focused level. Home and End. Right opens a group and focuses its first row. Left closes one level and focuses the parent. RTL swaps Right and Left. Enter and Space select a leaf or open a group. Escape closes the whole popup and returns focus to the trigger. Alt+ArrowUp selects the focused leaf and closes. Tab commits a focused leaf and does not take the key
- submenuBreakpoint, default md. auto is a flyout from that bucket up and an inline accordion below it
- autoOptionFocus, default false. A pointer open does not use it to highlight the selected leaf
- focusOnHover, default true. Hover moves the roving row. false leaves that to the keys
- selectOnFocus, default false. Arrow, Home, End, Page and type-ahead write the value while the panel is open. The pick event still waits for Enter or a click. It does not run on an editable face
- state.aria. On a selection, aria.label is only the prefix. The tail is the face text. labelledby is used when the slot has words and the author did not set a label
- selectionMessage and emptySelectionMessage. One polite live region. {0} is the selected count
- filterMessage and emptyFilterMessage. A filter miss can paint emptyMessage when filterUsesEmptyMessage is set. There is no separate searchMessage
- Not supported. The panel is a top-layer popover. part trigger is the button. Tokens are --menu-max-height and --menu-option-selected
- combobox, aria-haspopup tree, aria-expanded, aria-controls. Panel role tree. Rows are treeitem with level, setsize, posinset, expanded, selected
- <feature>:group-change { item, path } once when a group opens. Opening the selected path emits one for each ancestor
- Still [{ item, index }, ...] for command menus. The change path is the value array, and only when the top level has groups
- Default false. The cascade preset leaves it false. A second click does not clear
- manual. A click on the row that already opened the group keeps it open. The root stays auto and its close hides the submenus.`,
		},
		{
			title: `Commit beat`,
			body: `A pick in a choice menu changes its checks (circle to check, or the same circle filling). A fill flip is the glyph cross-fade. Closing on the same tick cut that motion, so the new check was only seen on the next open. The close waits one frame for the host to re-render the rows, then for every row's check to settle (ui-icon glyphSettled), then hides. A glyph swap is about 160ms at --duration-fast. The check uses the spring preset, 2.5 × that. Reduced motion has no transition, so the wait is one frame. Action menus and link rows close at once. An Escape or light dismiss during the beat simply wins.`,
		},
		{
			title: `Source layout`,
			body: `index.js is the class: the fields, onConnect, onRendered, the face and panel renders, and the methods that call super (applyViewportBucket, onConnect, isFilled). Topic files export functions that use the menu as this. One assign(UIMenu.prototype, …) after the class folds them on. That is the same helper core/base.js uses for WebComponent. assign copies every export, so a shared name would be overwritten. tests/topicFold.test.js rejects a topic export that reuses a class method or another topic's export.

- geometry.js — pointer boxes and the submenu aim triangle. Plain functions. Not folded.
- menu-pane.js — ui-menu-pane is its own element (customElements.define at menu-pane.js:56) and is not folded. It is the layout shell the owner slots the rows into: a column on --select-option-gap, or the menubar grid.
- items.js — row shape, lookup, check fields, and the native option list.
- entry.js — the filter query and the typeahead buffer.
- commit.js — the editable field and the pick that writes the value.
- selection.js — the value set, the chips, and the face chrome predicates.
- navigation.js — the keys that move, open, and pick.
- focus.js — roving focus, and focus returning to the trigger. Folded. The host focus method stays on the class and calls focusControl.
- submenus.js — submenu presentation, hover intent, and open or close. openHoveredSubmenu is a plain function the hover timer calls.
- reveal.js — the selection path and a pick that relays through a nested menu.
- naming.js — the accessible name, the roles, and the display label.
- surface.js — the open flag, show and hide, and where the panel sits.`,
		},
		{
			title: `Sort`,
			body: `sort label orders the rows A to Z by label, numbers by value and case and accents aside. Each run between separators and headings is ordered on its own, so those stay where they are, and a group's rows are ordered too. The menu writes an ordered copy to its own items, and the array a page passes keeps its order. Equal labels keep their order.`,
		},
		{
			title: `Clear motion`,
			body: `A press on the face's clear control sweeps the entry or the picked label out toward it while the control turns away. The menu then empties the selection and emits change. A second press while that plays does nothing. prefers-reduced-motion lands it at once.`,
		},
	],
	related: [
		`ui-select`,
		`ui-icon-menu`,
		`ui-overlay-badge`,
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `62c5dedd2bbec176f3dbc1771af9122844b759a950d709da3cb451e96b57077b`,
			'index.css': `4af3271610d914cf333f37e1712cbe29ea6352c261c5cc2f26e3ffdab27df050`,
			'index.js': `5bb0bedf903404f55cd9b7c3e90e43b02d0a28610c53940420f7caa05c86a3bb`,
			'manifest.js': `c248d8d38588f144e3fd868d984c646b736389e704cc51dc2f032af54f919c1e`,
		},
	},
};
export default manifest;
