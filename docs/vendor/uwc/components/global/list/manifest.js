/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `list`,
	tag: `ui-list`,
	className: `UIList`,
	dirName: `list`,
	version: `1.2.0`,
	description: `Static display list. Authored rows slot first; items[] rows append. Variants: check, bullet, ordered, plain.`,
	examples: [
		{
			title: `Authored checklist`,
			html: `  <ui-list variant=\${'check'}>
    <ui-list-item checked>Ship the glyph</ui-list-item>
    <ui-list-item mark=\${'negative'}>Rejected</ui-list-item>
    <ui-list-item mark=\${'partial'}>In review</ui-list-item>
    <ui-list-item>Empty</ui-list-item>
  </ui-list>`,
			js: `  import { UIList } from './index.js';
  const host = new UIList({
    items: [{ label: 'Appended', mark: 'positive' }],
  });
  host.setAttribute('variant', 'check');
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `variant`,
			type: `string`,
			default: `'bullet'`,
			description: `check, bullet, ordered or plain. The attribute and the state key are the same value. Any other word is bullet.`,
			values: [
				`check`,
				`bullet`,
				`ordered`,
				`plain`,
			],
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Rows of { label, icon?, tone?, markTone?, mark?, checked? }. Appended AFTER slotted authored rows.`,
			sample: [
				{
					label: `Ship the glyph`,
				},
				{
					label: `Tune the gap`,
				},
				{
					label: `Ship the notes`,
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The row words.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph in place of the mark.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The row tone. Empty is default.`,
				},
				{
					name: `markTone`,
					type: `string`,
					optional: true,
					description: `The tone of the glyph. Empty uses what the mark means.`,
				},
				{
					name: `mark`,
					type: `string`,
					optional: true,
					description: `empty, positive, negative, or partial.`,
				},
				{
					name: `checked`,
					type: `boolean`,
					optional: true,
					description: `The check mark.`,
				},
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md and lg. Empty is md. Any other word leaves the type at the host's own size.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'default'`,
			description: `default, success, danger or warning. Empty is default. Any other word keeps the inherited colour.`,
			values: [
				`default`,
				`success`,
				`danger`,
				`warning`,
			],
		},
	],
	slots: [
		{
			name: `default`,
			description: `Authored ui-list-item rows. Always painted before items[] rows.`,
		},
	],
	cssVars: [
		{
			name: `--list-row-gap`,
			default: `0.5em`,
			description: `Room between rows, in the row's own type: size sm sets 0.35em, md 0.5em and lg 0.6em. Set it on the host for a denser or airier list.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Slot then items`,
			body: `The shadow list is \`<slot></slot>\${this.list('items', UIListItem)}\`. Author-written rows are always-on defaults; \`items[]\` appends after them. This is a DISPLAY list — no events, marks are aria-hidden, role=list / role=listitem. Do not fake checkbox roles.`,
		},
		{
			title: `Variant channel`,
			body: `Empty-mark visibility is one inherited custom property on the ui-list host: \`--list-mark-empty-display\` is \`none\` by default and \`inline-flex\` when \`data-variant=check\`. Custom properties inherit through the flattened tree, so slotted rows and list() rows see the same value in every browser — Firefox never implemented \`:host-context()\`. Rows do not inject variant and do not set data-variant on themselves.`,
		},
		{
			title: `Nested indent`,
			body: `A wrapping ui-list-item sets \`--list-nested-margin-block-start\` and \`--list-nested-indent\`. This list consumes them on inner \`.list\` (own shadow tree — no cross-tree cascade fight). Top-level lists fall back to 0. Bullet/ordered compose that indent on top of the 1.25em marker inset via calc(); check/plain use the nested indent alone.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `15611cf37d16534c85ca3920d3dfe1492b4f58b068925cd0f8a5765a263e42e5`,
			'index.css': `78d9133f5dd86e58073bad11b1262807f4b977856de9b57483c92e6157f07e5f`,
			'index.js': `fb50d1503283993af3b98d3fb89575d4bbe9861ff24fdbaa351f1523235fdb7d`,
			'manifest.js': `c7c8829acc97f958b5304704df579c841e6ac67115c3297e80d3b61b4381ce7a`,
		},
	},
};
export default manifest;
