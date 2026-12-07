/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `menubar`,
	tag: `ui-menubar`,
	className: `UIMenubar`,
	dirName: `menubar`,
	version: `1.3.1`,
	description: `ui-menubar — a horizontal application menu bar (File / Edit / View …). Extends ui-menu to reuse its item layer. N triggers feed one shared auto-popover; PaneTrack slides the live panes. ui-menubar-pane stays a sibling file.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-menubar .state.menus=\${[
    { label: 'File', items: [{ label: 'New', value: 'new', keyboard: '⌘N' }, { separator: true }, { label: 'Quit', value: 'quit', danger: true }] },
    { label: 'Edit', items: [{ label: 'Undo', value: 'undo', keyboard: '⌘Z' }, { label: 'Redo', value: 'redo' }] },
  ]} @menu:select=\${this.run}></ui-menubar>`,
			js: `  import { UIMenubar } from './index.js';
  const host = new UIMenubar();
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `menus`,
			type: `array`,
			default: `[]`,
			description: `The bar. Each entry is one menu. items and columns are the two ways to give it rows. A columns list is published onto items.`,
			sample: [
				{
					label: `File`,
					items: [
						{
							label: `New`,
							value: `new`,
						},
						{
							label: `Open`,
							value: `open`,
						},
					],
				},
				{
					label: `Edit`,
					items: [
						{
							label: `Undo`,
							value: `undo`,
						},
						{
							label: `Redo`,
							value: `redo`,
						},
					],
				},
				{
					label: `View`,
					items: [
						{
							label: `Zoom in`,
							value: `in`,
						},
						{
							label: `Zoom out`,
							value: `out`,
						},
					],
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The bar words.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `Hover words. An icon-only item uses this, else its label, as its name.`,
				},
				{
					name: `display`,
					type: `string`,
					optional: true,
					description: `icon, label or icon-label. Empty infers the face from the icon and the label.`,
					values: [
						`icon`,
						`label`,
						`icon-label`,
					],
				},
				{
					name: `items`,
					type: `array`,
					optional: true,
					description: `The menu's rows, the same records ui-menu takes.`,
				},
				{
					name: `columns`,
					type: `array`,
					optional: true,
					description: `Columns of rows. Each is { heading?, items }. The heading becomes a disabled row, and the rows are published onto items.`,
				},
			],
		},
		{
			name: `align`,
			type: `string`,
			default: `'start'`,
			description: `Cross-axis alignment of the open panel under its bar item. The menu reads it.`,
			values: [
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `offset`,
			type: `number`,
			default: `4`,
			description: `Pixels between the bar item and the open panel.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `menu:select`,
			data: {
				value: `string`,
				item: `object`,
				index: `number`,
				href: `string`,
				path: `array`,
				menu: `number`,
			},
		},
	],
	sections: [
		{
			title: `Menu faces`,
			body: `Each menus entry is { label?, icon?, tooltip?, display?, items | columns }. A label alone is a text item. An icon and a label show both. An icon with no label is a square icon-only item: its tooltip, else its label, is the accessible name and shows on hover, and it names that menu's panel. display ('icon', 'label' or 'icon-label') overrides the inference, so display icon keeps a labelled menu icon-only. The rule is faceDisplay from ui-button, the same one ui-tab-button and ui-nav-trigger read.`,
		},
		{
			title: `Presses`,
			body: `A click on a bar item opens its menu, or closes it when it is the open one. A click on another item switches the open menu: the panel stays shown and slides to the new pane. One press is one of those, never a close followed by an open.

Each bar item names the panel as its popover target, with the show action, so a press on an item is not a press outside the panel. The click is cancelled, so the bar's handler is the one toggle.

While a menu is open, a mouse or a pen over another item switches to it. A touch does not: it lands as a press, and its click switches. The panel wears the shared popover motion (core/dom/popover-motion.css): it grows out of its anchor on a spring and leaves quicker on --ease-in, held in the top layer through the leave. It is placed before it is revealed, and is-open after that placement is the gate through data-reveal; the open pane and the viewport size reset after the leave through deferCloseReset and resetAfterClose, and a reopen during the leave flushes that reset first.`,
		},
		{
			title: `Submenus`,
			body: `ArrowRight opens the focused row's submenu, and otherwise moves to the next menu. ArrowLeft closes the innermost open submenu and focuses its parent row, and otherwise moves to the previous menu. Opening a pane closes open submenus first. Escape in a nested level closes that level. Escape on the pane closes the pane and returns focus to the bar item. A nested pick emits menu:select with path and the open menu's index.`,
		},
		{
			title: `Nested menu`,
			body: `File → New is a nested ui-menu. submenuMode auto is a flyout at md and an inline accordion below it. ArrowRight opens a submenu or moves to the next menu. ArrowLeft closes one level or moves to the previous menu. Escape closes one level (WAI-ARIA APG), not the whole submenu chain. command receives the select event or the keydown. Selection mode ignores nested items. Hierarchical picking is ui-cascade-select. nav-section stays a disclosure of nav-link rows.`,
		},
		{
			title: `Open menu rows`,
			body: `state.items is a read-only alias of the open menu's rows (menus[openMenu].items). While no menu is open it is one shared empty array. A write through state.items[index] and a write through state.menus[i].items[index] touch the same row objects. Assigning state.items is ignored.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4efa659050418ba06f276d43f62fc533d01a10aaa5ac6980784ef70cbb429359`,
			'index.css': `3ec97cb26888d41eeab37e0622bcbb0f4e41921d3c141e646ac1cf601883bb9c`,
			'index.js': `9d7644affe8b94278c69a08633565522caecf9311023e9ce45476c607ac26a2a`,
			'manifest.js': `58d24945c9144a180a0932c204c52507fc5d94888af0d22879c68949c0893128`,
		},
	},
};
export default manifest;
