/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `list-item`,
	tag: `ui-list-item`,
	className: `UIListItem`,
	dirName: `list-item`,
	version: `1.2.0`,
	description: `Display row for ui-list. Marks via shared empty/positive/negative/partial vocabulary, each painted in what it means: positive success, negative danger, partial warning; empty keeps the row colour. markTone colours the glyph itself, for a custom icon. Slot for authored label; label state for items[].`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-list-item checked>Ship the glyph</ui-list-item>
  <ui-list-item mark=\${'negative'}>Rejected</ui-list-item>`,
			js: `  import { UIListItem } from './index.js';
  const host = new UIListItem({
    label: 'Appended',
    mark: 'positive',
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `checked`,
			type: `boolean`,
			default: `false`,
			description: `Presence. The attribute and the state key are the same value. With no mark, true paints positive.`,
		},
		{
			name: `mark`,
			type: `string`,
			default: `''`,
			description: `empty, positive, negative or partial. An empty string is empty. mixed and indeterminate are partial; no and reject are negative; yes, on and true are positive. Any other word is empty. The attribute and the state key are the same value. mark wins over checked.`,
			values: [
				`empty`,
				`positive`,
				`negative`,
				`partial`,
			],
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Fallback label for the items[] path. Authored content uses the default slot.`,
			sample: `Ship the glyph`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Optional Lucide name overriding the default mark glyph.`,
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
		{
			name: `markTone`,
			type: `string`,
			default: `''`,
			description: `The glyph's own tone. Empty uses the mark's meaning, so a bare icon keeps the row colour. Any other word is passed to the icon. The words never change.`,
			values: [
				`default`,
				`muted`,
				`subtle`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
			],
		},
	],
	slots: [
		{
			name: `default`,
			description: `Authored label. Nested ui-list goes here, not as a sibling of the row.`,
		},
		{
			name: `mark`,
			description: `Custom mark glyph. Hides the default ui-icon when filled.`,
		},
	],
	cssVars: [
		{
			name: `--list-item-mark-size`,
			default: `1.2em`,
			description: `Mark glyph size. At 1.2em the glyph's ink matches the text's cap height.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Marks`,
			body: `Display only. Default glyphs come from core/marks (empty→square, positive→check, negative→x, partial→minus). The mark is aria-hidden. It is one line box tall with the glyph centred, so it sits on the first line of a wrapped label. Nested \`<ui-list>\` is slotted inside the row body. Nested indent is inherited custom properties on this row host (\`--list-nested-margin-block-start\`, \`--list-nested-indent\`). The nested list consumes them on its inner \`.list\` — same flattened-tree channel as empty-mark visibility. A top-level list has no ui-list-item ancestor and falls back to 0.`,
		},
		{
			title: `Mark precedence`,
			body: `\`resolvedMark()\` reads state only: state.mark, then state.checked (true paints positive), then empty. mark and checked are linked, so the attribute and the state key are the same value. Setting state.checked to false removes the checked attribute.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `15f6a367ee3f6bb793b81607f98fb7d8f5e3bc9d20598c4fa84883b1aaaf2537`,
			'index.css': `9520a8f6ade1a430e3ff3cf0fb88edb7385cecc6b7b1a74ca27c836d60b7658b`,
			'index.js': `166daab0ecfe8b608b8e6ef6d02f809923fbd879ab71b9106805ba76761462a7`,
			'manifest.js': `7ba93eb2135180679badb134d4d25da8c00e89372776fedd6bfbf1603d2d73a7`,
		},
	},
};
export default manifest;
