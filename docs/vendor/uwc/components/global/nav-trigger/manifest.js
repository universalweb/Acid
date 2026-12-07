/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `nav-trigger`,
	tag: `ui-nav-trigger`,
	className: `UINavTrigger`,
	dirName: `nav-trigger`,
	version: `1.4.5`,
	description: `One top-level control in ui-nav-section. Real child CE so list() routes state, ui-icon works via .state, and the row emits by name (no closest() across the bar).`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-nav-trigger .state.label=\${'File'}></ui-nav-trigger>`,
			js: `  import { UINavTrigger } from './index.js';
  const host = new UINavTrigger({ label: 'File' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `itemId`,
			type: `string`,
			default: `''`,
			description: `Stable trigger id. list() items that carry id are bridged into itemId (id is a forbidden Element prototype state key).`,
		},
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `Reads and writes itemId. A list item's id uses this getter, because id is a forbidden Element prototype state key.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Visible label. Left out when the item is icon-only: an icon with no label, or display icon.`,
			sample: `Layout`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `When set and the item has no panel, the control is an <a>. Otherwise it is a <button>.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Lead ui-icon name. Empty skips the icon.`,
			sample: `layout-dashboard`,
		},
		{
			name: `display`,
			type: `string`,
			default: `''`,
			description: `icon, label, or icon-label. Empty infers: an icon and a label show both, an icon alone is the icon, and anything else is the label. Any other word infers the same way.`,
			values: [
				``,
				`icon`,
				`label`,
				`icon-label`,
			],
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `Shows only when it says more than what shows: a labelled trigger shows a tooltip that differs from its label, and never repeats the label. An icon-only trigger shows its tooltip, else its label.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Blocks activate and hover emits.`,
		},
		{
			name: `panel`,
			type: `boolean`,
			default: `undefined`,
			description: `Shared itemHasPanel policy: true forces a dropdown, false forbids one. Unset → links or groups not empty, else no href.`,
		},
		{
			name: `chevron`,
			type: `boolean`,
			default: `undefined`,
			description: `false hides the invert-arrow. Icon-only triggers never show it. Otherwise shown when itemHasPanel is true.`,
		},
		{
			name: `links`,
			type: `array`,
			default: `[]`,
			description: `Pane links for this item. Presence (length > 0) is one itemHasPanel true path.`,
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
			description: `Columns of links for a wide panel, each { id, label, items }. Presence (length > 0) is another itemHasPanel true path.`,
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
					description: `The column heading.`,
				},
				{
					name: `items`,
					type: `array`,
					description: `The column links.`,
				},
			],
		},
		{
			name: `itemIndex`,
			type: `number`,
			default: `0`,
			description: `Index in the parent items list. Emitted on select and hover.`,
		},
		{
			name: `expanded`,
			type: `boolean`,
			default: `false`,
			description: `Open flag stamped by the parent when this trigger's panel is showing.`,
		},
		{
			name: `tabStop`,
			type: `boolean`,
			default: `false`,
			description: `true → tabindex 0, else -1. Parent owns roving tab stop.`,
		},
		{
			name: `glideHover`,
			type: `boolean`,
			default: `false`,
			owner: true,
			description: `true when the owner's glide pill draws the hover and the open fill. The control takes data-glide-hover and paints neither. ui-nav-section sets it on every trigger of its strip.`,
		},
		{
			name: `hasPanel`,
			type: `boolean`,
			default: `false`,
			description: `Optional stamp. hasPanel() recomputes from itemHasPanel(this.state) and is what select/hover emit.`,
		},
		{
			name: `panelTarget`,
			type: `Element`,
			default: `null`,
			description: `The owner's panel element. A trigger with a panel names it as its control's popover target, with the show action, so a press on the trigger is not a press outside that panel. The panel is outside this shadow root, so the control takes the element and not an id. The owner sets it.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. A visible label names the control. An icon-only control is named by aria.label, else a text tooltip, else its label. A rich tooltip is not a name.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The control name. An icon-only control uses it before the tooltip.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `nav-trigger:select`,
			data: {
				id: `string`,
				index: `number`,
				href: `string`,
				hasPanel: `boolean`,
			},
		},
		{
			name: `nav-trigger:hover`,
			data: {
				id: `string`,
				index: `number`,
				hasPanel: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Naming`,
			body: `A visible \`label\` names the control. An icon-only trigger leaves that label out and is named by \`aria.label\`, or by a text tooltip, or by the label when the tooltip is empty. A rich tooltip is not a name.

A tooltip shows only when it says more than the trigger shows. A label that shows in full is never repeated as a tooltip, so a tooltip equal to the label shows nothing. An icon-only trigger shows its tooltip, else its label.`,
		},
		{
			title: `Compose / do not confuse`,
			body: `Row child of \`ui-nav-section\` (\`list('items', UINavTrigger)\`). Exists so \`list()\` can route state and the row can emit by name — the bar listens once (\`@nav-trigger:select\` / \`@nav-trigger:hover\`).

\`href\` on the select payload is omitted when empty.

nav-trigger:hover is for a pointer that hovers, a mouse or a pen. A touch enters where it lands, as the start of a press, so it emits no hover and the click's nav-trigger:select answers it (pointerHovers).

Do not use \`ui-nav-link\` here — that is an href row inside a pane or rail group. Do not use \`ui-menu-item\` — that is the command row inside \`ui-menu\` / \`ui-menubar\`.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1e63c8771feddfed0272091792cf2c2c5e09990326e8993ba1fbfe991cef7a11`,
			'index.css': `f27b36a141122d152547f946ffdf169c35d1e9bba100b7666eb715309ae45048`,
			'index.js': `764234db5eaa827b207501463af6c5981bfb667567fe188c634f130ba01b28b3`,
			'manifest.js': `28b69eccd4a1d6f6fabed7e9db6c9785a6bd560bd8e73e7064c2cbfe73229cb9`,
		},
	},
};
export default manifest;
