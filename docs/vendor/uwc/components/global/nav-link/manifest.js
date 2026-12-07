/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `nav-link`,
	tag: `ui-nav-link`,
	className: `UINavLink`,
	dirName: `nav-link`,
	version: `1.4.8`,
	description: `One href-centric link row. Own CE so list() routes assignState, icons use ui-icon via .state, and the row emits nav-link:select for ONE container listener on the pane, section, or rail.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-nav-link .state.label=\${'Home'} .state.href=\${'/'}></ui-nav-link>`,
			js: `  import { UINavLink } from './index.js';
  const host = new UINavLink({ label: 'Home', href: '/' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `linkId`,
			type: `string`,
			default: `''`,
			description: `Stable row id. list() items that carry id are bridged into linkId (id is a forbidden Element prototype state key).`,
		},
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `Reads and writes linkId. A list item's id uses this getter, because id is a forbidden Element prototype state key.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Visible row label.`,
			sample: `Home`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `Secondary line under the label. Empty leaves it out.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `'#'`,
			description: `Anchor href. Unmodified click preventDefault + emit; modifier click leaves native navigation alone.`,
			sample: `#home`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `ui-icon name. Empty skips the icon.`,
			sample: `house`,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `An author tooltip that differs from the label always shows. Otherwise the tooltip is the label, and it shows only while the label is cut: on a slim rail, or past the row's end.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Blocks click and sets aria-disabled.`,
		},
		{
			name: `itemIndex`,
			type: `number`,
			default: `-1`,
			description: `Index in the parent list. Used as emit id fallback when linkId is empty.`,
		},
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `Current-page flag. Sets aria-current='page' and data-active.`,
		},
		{
			name: `count`,
			type: `number`,
			default: `0`,
			description: `Badge amount. At 0 the badge is left out; labels 99+ above 99.`,
		},
		{
			name: `native`,
			type: `boolean`,
			default: `false`,
			description: `An unmodified click keeps the browser's navigation, which the router's intercept may still take over, as a plain ui-nav-trigger link does. nav-link:select still emits. ui-nav-section's collapsed menu sets it on the strip's plain links.`,
		},
		{
			name: `rail`,
			type: `string`,
			default: `''`,
			description: `The rail this link sits in: full or slim, empty outside one. ui-nav-rail and ui-nav-group set it. Empty removes data-rail from the host. full and slim set data-rail to that word. Any other word is set on the host and uses the full rail's paint. The sheet reads :host([data-rail]) and :host([data-rail='slim']).`,
			values: [
				``,
				`full`,
				`slim`,
			],
		},
		{
			name: `data-rail`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `The host attribute the sheet reads. The link writes it from rail. Empty removes it. full and slim are the rail's two densities. Any other word is set on the host.`,
			values: [
				``,
				`full`,
				`slim`,
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--nav-link-padding-inline`,
			default: `0.75rem`,
			description: `The row's inline padding. A ui-nav-group column heading starts this far in, and a wide ui-nav-pane hangs it past its content edge, so the words of every column start on that edge.`,
		},
	],
	events: [
		{
			name: `nav-link:select`,
			data: {
				id: `string`,
				item: `object`,
				index: `number`,
				href: `string`,
			},
		},
		{
			name: `nav-link:active`,
			data: {
				active: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Compose / do not confuse`,
			body: `Row child of \`ui-nav-pane\` (built-in \`links\` list or a slotted rich view), of \`ui-nav-group\` (a rail section or a wide panel's column), and of \`ui-nav-rail\` itself for its top-level \`items\`. Exists so \`list()\` can route state and the row can emit by name — the parent listens once (\`@nav-link:select\`).

\`item\` on the emit is \`{ id, label, description, href, icon }\` — not the whole state object.

Do not use \`ui-menu-item\` for an href row. Menu items are the command / kbd / danger row. Do not use \`ui-nav-trigger\` — that is a top-level control in \`ui-nav-section\`.`,
		},
		{
			title: `Tooltip`,
			body: `The anchor's tooltip shows an author tooltip that says more than the label. Otherwise it shows the label, and only while the label is cut: on a slim rail, or past the row's end. The tooltip service measures the label as the tooltip shows (tooltipCut).`,
		},
		{
			title: `Alignment`,
			body: `A link that is its icon and its label is centred on one line, whichever of the two is taller, so a large icon never leaves the words above its middle. With a \`description\` the words are two lines: the row is top-aligned and the icon sits on the label's line.`,
		},
		{
			title: `Active fill`,
			body: `Outside a rail the active link paints its own fill and emits nothing. In a rail, \`rail\` full or slim, it emits \`nav-link:active\` with \`{ active }\` when it becomes or stops being the active one, and paints no fill of its own. \`ui-nav-rail\` listens and slides its one glide pill onto that link. In a rail the link paints no hover, focus or press fill either: the rail's hover pill glides to it. \`UINavLink.is(node)\` is the test the rail finds its links by.`,
		},
		{
			title: `List key`,
			body: `\`navItemKey(item, index)\` is the \`list()\` key for nav rows: \`linkId\`, else \`id\`, else the position. \`ui-nav-group\` and \`ui-nav-rail\` key their rows with it.`,
		},
		{
			title: `Folder`,
			body: `\`isNavFolder(item)\` is true when the row's \`items\` is an array, including an empty one. \`ui-nav-group\` uses it to draw that row as a nested group, and the rail's slim flyout uses the same test. Any other row is a link.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d494979ac953c236d6bc7273b2f6d982ad01473a2ce6556348d1237893c51f70`,
			'index.css': `f10cc65e0c37f2c8216c0b5e102c35075fb0a6348869951ecacaf783d3ce64ef`,
			'index.js': `f5f6628f2c227001972e6633977e86d19af41587b687c2e648f69665074e9e3c`,
			'manifest.js': `3530f36b23b46bdc4e0c41a5ffd05f1cd408a59219152f40d507c3866e2a9651`,
		},
	},
};
export default manifest;
