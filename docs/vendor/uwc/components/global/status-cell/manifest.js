/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `status-cell`,
	tag: `ui-status-cell`,
	className: `UIStatusCell`,
	dirName: `status-cell`,
	version: `1.4.1`,
	description: `One key/value cell of a status bar. tone colours the value with the same data-tone vocabulary as ui-badge; variant fill tints the whole cell with it, and dot adds a status light. icon draws a glyph before the label, and glow lights it in the tone colour, so a cell with no words is a status light named by its tooltip. Empty tone keeps today's --dark-text-medium.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-status-cell .state=\${{ label: 'API', value: 'ONLINE', tone: 'success' }}></ui-status-cell>
  <ui-status-cell .state=\${{ label: 'API', value: 'ONLINE', tone: 'success', variant: 'fill', dot: true }}></ui-status-cell>
  <ui-status-cell .state=\${{ icon: 'wifi', tone: 'success', glow: true, tooltip: 'Connected' }}></ui-status-cell>`,
			js: `  import { UIStatusCell } from './index.js';
  const host = new UIStatusCell({ label: 'API', value: 'OFFLINE', tone: 'danger' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The cell name. Empty leaves it out, so a value-only cell has no gap where the name would sit.`,
			sample: `API`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The cell's words. Empty leaves them out. 0 is a value and shows.`,
			sample: `ONLINE`,
		},
		{
			name: `valueClass`,
			type: `string`,
			default: `''`,
			description: `An extra class on the value. The colour comes from tone.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `''`,
			description: `data-tone on the cell. neutral, success, warning, danger, info, accent — the colour tokens ui-badge uses (--badge-neutral-text, --color-success, --color-warning, --color-danger, --color-info; accent uses --color-info, same as badge). Empty and any other word stamp no attribute, so the value stays --dark-text-medium. On the midnight theme --color-success is #34d399, rgb(52 211 153).`,
			values: [
				`neutral`,
				`success`,
				`warning`,
				`danger`,
				`info`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'text'`,
			description: `text colours the value only. fill also tints the whole cell with the tone (7%) and draws a stronger start edge (34%). Empty is text. Any other word is text.`,
			values: [`text`, `fill`],
		},
		{
			name: `dot`,
			type: `boolean`,
			default: `false`,
			description: `A glowing status light before the label, in the tone colour.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name drawn before the label in the tone colour, at size xs. It is the icon slot's default: a glyph slotted there replaces it. Empty draws none. A bar's items reach a glyph only through this key.`,
		},
		{
			name: `glow`,
			type: `boolean`,
			default: `false`,
			description: `The glyph, from icon or the slot, glows in the tone colour: the halo the dot casts, as a drop-shadow on its strokes.`,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `Hover text on the cell. A cell with no label and no value is a status light: role img, named by this text.`,
		},
	],
	slots: [
		{
			name: `icon`,
			description: `A glyph before the label (a ui-icon, a ui-hourglass), painted in the tone colour. It replaces the icon key's glyph. An empty slot with no icon adds no space.`,
		},
	],
	cssVars: [
		{
			name: `--status-cell-padding-inline`,
			default: `var(--space-4)`,
			description: `Inline padding of the cell. A cell flush with a card edge sets it to the card's own inline padding, so its glyph lines up with the content below.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Tone`,
			body: `tone is a data-tone attribute on .status-cell, not a tone-* class. A class would lose to the uwc.util .tone-* text utilities, which is why ui-badge uses the attribute. It resolves --status-cell-tone, and the value, the fill and the dot all read that one property.

success is var(--color-success). danger is var(--color-danger). The other four use the colour token on the matching badge rule. The text variant draws no background and no border: the value is text, not a chip.

variant fill is the whole-cell status: the viat API badge look, where an online API turns its cell green. The tint is 7% of the tone and the start edge 34%, so the cell stays readable on the bar. dot adds the badge's glowing light before the label. ui-status-indicator stays the labelled CONNECTED / DISCONNECTED badge.

valueClass is an extra class on the value. The colour comes from tone. Success is the green value.

An empty label or value ('', null or undefined) leaves the cell, so a value-only cell has one gap between its glyph and its words. 0 is a value and shows.`,
		},
		{
			title: `Status light`,
			body: `A cell with an icon and no words is a status light: a connection glyph that glows green while connected, at the end of a bar (the bar's end slot). glow lights the glyph in the tone colour with the halo the dot casts; tone alone colours it without the halo. Its tooltip is the hover text and, because the cell has no words, its name: the cell takes role img with that label. A cell with words keeps no role, and its tooltip is hover text only.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `8e79e706c59f945b1438d3297c6877857154e185d5852f56a10898d8b4fb2e4a`,
			'index.css': `f1e3390c005376ea2fe01dfd4a9091ffb637208fc8c9e038969d617c19681fc8`,
			'index.js': `81a39e90e4eb78bb85d5e2267aabf707e0a6c3584891fe1a5fc4180ad3bc6277`,
			'manifest.js': `f320b8a3dbf2ea06379fd9ca571adf3b0444b9a0b1589a71f1e0b12d19ab3e3e`,
		},
	},
};
export default manifest;
