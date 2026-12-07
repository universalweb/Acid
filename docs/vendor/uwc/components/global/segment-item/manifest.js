/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `segment-item`,
	tag: `ui-segment-item`,
	className: `UISegmentItem`,
	dirName: `segment-item`,
	version: `1.2.5`,
	description: `ui-segment-item — one cell of a ui-segment-strip. One grid with named areas holds the icon, the label and value, and the description, and a layout only swaps those areas. The strip writes layout, iconFrame, align, selectable and selected through row state. The tag is rarely written by hand.`,
	examples: [
		{
			title: `One cell`,
			html: `  <ui-segment-item .state.icon=\${'activity'} .state.label=\${'TPS'} .state.value=\${'9,410'}
    .state.hint=\${'peak'} .state.description=\${'24h high watermark.'}></ui-segment-item>`,
			js: `  import { UISegmentItem } from './index.js';
  const cell = new UISegmentItem({ label: 'Uptime', value: '99.98%', tone: 'success' });
  document.body.append(cell);`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The cell's id, carried by segment-item:select.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The uppercase label.`,
			sample: `TPS`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The figure, in tabular mono and the tone colour, on one line. A value wider than its cell is cut with an ellipsis, and only then does its tooltip say all of it. Empty leaves it out.`,
			sample: `9,410`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A muted line of detail. Empty leaves it out.`,
		},
		{
			name: `hint`,
			type: `string`,
			default: `''`,
			description: `A small note across from the label. Empty leaves it out.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name for the tile. Empty leaves the tile out.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `The tone of the icon tile and the value. Empty is accent. Any other word is kept as the tone token.`,
			values: [
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `When set, the list item contains a link to this URL. A link emits no select event.`,
		},
		{
			name: `interactive`,
			type: `boolean`,
			default: `false`,
			description: `When set and href is empty, the list item contains a button with the hover wash. The strip sets it on its rows, and a selectable strip sets it too.`,
		},
		{
			name: `layout`,
			type: `string`,
			default: `'inline'`,
			description: `inline keeps the words beside the icon. split puts the icon, the label and the value on one row and the description across the whole cell under them. stacked puts the icon above the words. Any other word is drawn as inline. The strip writes it.`,
			values: [
				`inline`,
				`split`,
				`stacked`,
			],
		},
		{
			name: `iconFrame`,
			type: `string`,
			default: `'tile'`,
			description: `tile is the matte tile. circle is round, with no rim. none is the glyph alone, at 0.6 of the tile, with a tighter gap. Any other word is drawn as the tile. The strip writes it.`,
			values: [
				`tile`,
				`circle`,
				`none`,
			],
		},
		{
			name: `align`,
			type: `string`,
			default: `'start'`,
			description: `start or center. center centres a stacked cell. Any other word stays at the start. The strip writes it.`,
			values: [`start`, `center`],
		},
		{
			name: `selectable`,
			type: `boolean`,
			default: `false`,
			description: `A selectable cell is a toggle: aria-pressed is its selected flag. Any other cell says nothing about pressed. The strip writes it.`,
		},
		{
			name: `selected`,
			type: `boolean`,
			default: `false`,
			description: `Whether this cell is the pick. The strip sets it for the item id that matches selectedId, and never when selectedId is empty. A selected cell paints no hover wash.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Blocks the cell's button. The strip writes it while the strip or a parent fieldset is disabled.`,
		},
		{
			name: `muted`,
			type: `boolean`,
			default: `false`,
			description: `The strip's keep-test: a muted item is left out of the strip.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--segment-label-color`,
			default: `var(--text-main)`,
			description: `The colour of the label. The strip's rule variant sets the accent.`,
		},
		{
			name: `--segment-padding`,
			default: `var(--space-6) var(--space-5)`,
			description: `The padding of the cell. The strip's size sets it.`,
		},
		{
			name: `--segment-item-radius`,
			default: `var(--radius-lg)`,
			description: `The radius of the cell and its hover wash.`,
		},
	],
	events: [
		{
			name: `segment-item:select`,
		},
	],
	sections: [
		{
			title: `Grid`,
			body: `One grid holds every layout. The icon, the main column (the label and the value) and the description sit in named areas, and a layout only swaps the areas. inline puts the description under the label and value, beside the icon, and the icon spans both rows. split is the icon, the label and the value on one row, and the description across the whole cell under them. stacked is the icon, then the words, then the description. With no icon, a cell that is not stacked gives the words the whole cell. align center centres a stacked cell.`,
		},
		{
			title: `Pick`,
			body: `The strip writes layout, iconFrame, align, selectable and selected through row state. iconFrame tile is the matte tile, circle is round with no rim, and none is the glyph alone at 0.6 of the tile with a tighter gap. A selectable cell is a toggle: aria-pressed is true or false, and any other cell carries no aria-pressed. A selected cell paints no hover wash, because the strip's glide pill sits under it.`,
		},
		{
			title: `A long value`,
			body: `The value never wraps and never leaves its cell. When it is wider than the cell it is cut at the cell's edge with an ellipsis. While it is cut, the value carries the whole value as its tooltip, shown as written, so the cut text can still be read. A value that fits has no tooltip, since it would only repeat what shows. Prefer a short figure: a date reads better without its year than cut in half.`,
		},
		{
			title: `Behaviour`,
			body: `The cell is a list item. A cell with \`href\` contains a link. An interactive cell with no href contains a button, and pressing that button emits segment-item:select with { id, value, label }. A cell that is neither stays a plain list item. The static cell, the link and the button share one face: letter-spacing, line-height, text-transform and word-spacing are inherited, so the button keeps the cell's type. The host reflects data-interactive for the hover language. The divider after a cell is drawn by the cell from the strip's --segment-divider properties, so the strip can turn it when it stacks.`,
		},
	],
	related: [`ui-segment-strip`],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `67aba228d7dfb83f2ce89eb0db6ba1372f4c6faff0416af36a3fe39e8f89a6aa`,
			'index.css': `1502953cc2e813a9ed01cc381619a42d2caff9cb671e96a04df8835c1bd39a95`,
			'index.js': `4b5369d2ed7b6bf2fce6d632a22e1f865ddf635dc39bce4c1571622c26cd3836`,
			'manifest.js': `b0e1dd3b7232812905026225690822a2a506ae55e723fa554b316af0e841c613`,
		},
	},
};
export default manifest;
