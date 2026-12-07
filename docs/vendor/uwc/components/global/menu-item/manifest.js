/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `menu-item`,
	tag: `ui-menu-item`,
	className: `UIMenuItem`,
	dirName: `menu-item`,
	version: `1.3.1`,
	description: `One row of a ui-menu, ui-context-menu, ui-menubar or ui-split-button dropdown. Order is the check column, the row's own lead icon, the label and its description, the hotkey, and the row's own end icon. iconTone colours the lead glyph. Empty keeps the row's ink. A real <a> when href is set, else a button. Emits menu-item:select for one container listener on the parent. The row's own buttons (actions) sit beside its control, over its end: a press emits menu-item:action and leaves the row unpicked.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-menu .state.items=\${[
    { label: 'Rename', value: 'rename', keyboard: '⌘R' },
    { label: 'Euro', value: 'eur', icon: 'currency-eur', iconTone: 'success', checkable: true, checked: true },
    { label: 'Docs', value: 'docs', href: '#docs' },
  ]}></ui-menu>`,
			js: `  import { UIMenuItem } from './index.js';
  const host = new UIMenuItem({ label: 'Rename', value: 'rename' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `Second line under the label. Empty leaves it out.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `The row's own lead glyph (any ui-icon name, currency-<code> included). It stays when the row is picked unless activeIcon is set. It is not the selection mark.`,
		},
		{
			name: `iconTone`,
			type: `string`,
			default: `''`,
			values: [
				`muted`,
				`subtle`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
			],
			description: `The lead glyph's ui-icon tone: muted, subtle, success, warning, danger, info, or accent. The label keeps its ink. Empty is the row's own ink. A ui-menu single selection reads it for the value lead and for the iconFace button. A multiple iconFace stays neutral.`,
		},
		{
			name: `activeIcon`,
			type: `string`,
			default: `''`,
			description: `The row's own lead glyph while the row is checked or active. It does not replace the check column.`,
		},
		{
			name: `leadText`,
			type: `string`,
			default: `''`,
			description: `A text lead (a sign, an initial) instead of a glyph. Wins over icon.`,
		},
		{
			name: `avatar`,
			type: `string|boolean`,
			default: `''`,
			description: `A person's face as the lead: a photo address, or true for the label's initials. A photo that fails shows the initials. It wins over leadText and icon. Built only for a row that has one.`,
		},
		{
			name: `tooltip`,
			type: `string|ComponentPartialTemplate|ComponentHTMLTemplate|Element`,
			default: `''`,
			description: `The row's hover text, or a rich card (a template or an element) that says more than the label. It always shows. Empty, or the label itself, shows the label only while the row cuts it: a column of a grid panel narrower than its words ends the label in an ellipsis.`,
		},
		{
			name: `actions`,
			type: `Array<{ id, icon, label }>`,
			default: `[]`,
			description: `The row's own buttons at its end, beside the control and never inside it. Each is an icon button named by its label, out of the Tab order. They show while the pointer is on the row or focus is in it, and always on a touch screen. A press emits menu-item:action { id, value } and leaves the row unpicked. Enter and Space stay with the button. The deeper arrow walks on through the buttons, and the back arrow walks back, then to the row. A disabled row draws none.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `What a press names in menu-item:action.`,
				},
				{
					name: `icon`,
					type: `string`,
					description: `The button's glyph.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The button's name and tooltip.`,
				},
			],
		},
		{
			name: `checkIdle / checkActive`,
			type: `string`,
			default: `'' / ''`,
			description: `Menu-owned. The menu list sets these on the row. A host never sets them on the item. An empty name hides the check column.`,
		},
		{
			name: `checkFilled`,
			type: `boolean`,
			default: `false`,
			description: `Menu-owned. When true and the row is picked, the idle circle check fills. The menu list sets it from activeCheckFilled. A host never sets it on the item. The fill uses the check column's success colour.`,
		},
		{
			name: `checkEnd`,
			type: `boolean`,
			default: `false`,
			description: `Menu-owned. When true the check column is mounted after the row's own end icon. The menu list sets it from checkPosition end.`,
		},
		{
			name: `rowRole`,
			type: `string`,
			default: `''`,
			description: `Menu-owned control role. menuitem or menuitemcheckbox in a menu. option is the selection role: the row then sets aria-selected and omits aria-checked. A host never sets it on the item.`,
		},
		{
			name: `closeOnSelect`,
			type: `boolean|null`,
			default: `null`,
			description: `null follows the menu. false keeps the panel open when this row is picked, and on a group row it keeps a pick inside that list open. true closes even when the menu would stay open. The split button uses the same row field. It is not a split-button setting.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `menu-item:select`,
			data: {
				value: `string`,
				href: `string`,
			},
		},
		{
			name: `menu-item:action`,
			data: {
				id: `string`,
				value: `string`,
			},
		},
	],
	methods: [
		{
			name: `openSubmenu`,
			params: [
				{
					name: `fromKeyboard`,
					type: `boolean`,
					description: `True when a key opened it.`,
				},
			],
			returns: `void`,
			description: `Open the nested menu. A click that light-dismissed it does not reopen it. A row with no submenu does nothing.`,
		},
		{
			name: `closeSubmenu`,
			returns: `void`,
			description: `Close the nested menu. An accordion stays mounted and hides. A row with no submenu does nothing.`,
		},
		{
			name: `relaySubmenuPick`,
			params: [
				{
					name: `data`,
					type: `object`,
					description: `The pick the nested menu forwarded.`,
				},
			],
			returns: `void`,
			description: `Emit menu-item:select with value, href, item, index, path, choice, level and immediate copied off the argument. path is that array, or empty when it is not one, so the owner takes the relay. choice and immediate are booleans. level is the given level, or null when it is missing. This row does not prepend itself.`,
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `bd14b4ad3964c6c149a1cceacc2ff4dcf534c1de996ebbca4bcc4dddb9a557a8`,
			'index.css': `2e617131415045f2f0476bf30668ae48fb6a2d26869174e049c88416e0a31389`,
			'index.js': `a0fa52b706528d0ff0bcfefcd926c8fdbfccfe8e3c0235c205aea55f25de5aca`,
			'manifest.js': `a83b91aa63584a65d09041fdfbcd779132c768a9e232379939ea2a47af748e9c`,
		},
	},
};
export default manifest;
