/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `quote`,
	tag: `ui-quote`,
	className: `UIQuote`,
	dirName: `quote`,
	version: `1.2.0`,
	description: `ui-quote — an article quotation. variant is blockquote, pull, or epigraph. The body is the default slot or the XSS-safe state.text. attribution and source render in a cite under the body. ornament hangs one opening mark, and copy adds a copy button.`,
	examples: [
		{
			title: `Blockquote`,
			html: `  <ui-quote .state.text=\${'The long way around is the short way home.'} .state.attribution=\${'Field notes'}></ui-quote>`,
			js: `  import { UIQuote } from './index.js';
  const host = new UIQuote({
    text: 'The long way around is the short way home.',
    attribution: 'Field notes',
  });
  document.body.append(host);`,
		},
		{
			title: `Pull quote with the mark`,
			html: `  <ui-quote .state.variant=\${'pull'} .state.ornament=\${true} .state.text=\${'Measure twice. Ship once.'}
    .state.attribution=\${'Shop proverb'}></ui-quote>`,
		},
		{
			title: `Source and copy`,
			html: `  <ui-quote .state.text=\${'The long way around is the short way home.'}
    .state.attribution=\${'Field notes, chapter 4'} .state.source=\${'/field-notes'} .state.copy=\${true}></ui-quote>`,
		},
	],
	attributes: [
		{
			name: `variant`,
			type: `string`,
			default: `'blockquote'`,
			values: [
				`blockquote`,
				`pull`,
				`epigraph`,
			],
			description: `The attribute and the state key are the same value. Any other word is the article quotation.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'default'`,
			values: [`muted`, `accent`],
			description: `The attribute and the state key are the same value. default and any other word are the plain quotation. Accent text uses --cyan with a --teal fallback.`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			sample: `The long way around is the short way home.`,
			description: `State only. Rendered as textContent, so an untrusted string stays inert.`,
		},
		{
			name: `attribution`,
			type: `string`,
			default: `''`,
			sample: `Field notes`,
			description: `Visible credit. Rendered as text inside cite. With source, it is the link text.`,
		},
		{
			name: `source`,
			type: `string`,
			default: `''`,
			sample: `/field-notes`,
			description: `URL. Sets the blockquote cite attribute and the credit link href. A URL with an unsafe scheme is no link, and the attribution stays plain text.`,
		},
		{
			name: `ornament`,
			type: `boolean`,
			default: `false`,
			description: `State only. Hangs one decorative opening mark: in the start gutter, or above the body of a pull quote. It replaces the rule and the pull bar.`,
		},
		{
			name: `copy`,
			type: `boolean | string`,
			default: `false`,
			description: `State only. true adds a copy button that takes state.text. A string adds one that takes that string, for a slotted body.`,
		},
	],
	slots: [
		{
			name: `(default)`,
			description: `Trusted composed body. A slotted paragraph stays inside the quotation, with one gap between paragraphs.`,
		},
	],
	cssVars: [
		{
			name: `--quote-accent`,
			default: `var(--cyan, var(--teal))`,
			description: `The colour of the rule, the pull bar and the mark. Set it on ui-quote or an ancestor. The muted and accent tones use the colour of the words.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Variants`,
			body: `blockquote is the article default: a reading-size body, a 65ch measure, and a rule on the start edge. pull is display type, stacked and centred on one axis, opened by a short bar. epigraph is a narrow italic measure set at the inline end with no rule, and its credit closes it on the same edge.`,
		},
		{
			title: `Credit`,
			body: `The credit row renders when attribution, a safe source, or copy is set. The dash is drawn on the name, so a credit that holds only the copy button shows no dash. With a source the name is the link, and a source with no attribution prints the URL. A pull quote sets the name as a small uppercase line with no dash. Where a pointer can hover, the copy button waits at reduced strength and comes forward on hover or focus. On touch it stays at full strength.`,
		},
		{
			title: `Ornament`,
			body: `The mark is ui-icon, hidden from the accessibility tree: the blockquote element is the quotation. It is one device with the rule, never both. The sheet sets no quote characters, so a q inside the body takes the marks of the page language.`,
		},
		{
			title: `Notes`,
			body: `The mark and the copy button are not in the DOM until asked for. The slotted paragraph gap is important, because a page paragraph rule outranks a slotted rule. REJECTED: paired inline open and close marks on a block quotation; a font glyph for the mark; an avatar in the credit (a person byline is ui-credit).`,
		},
	],
	related: [
		`ui-text`,
		`ui-credit`,
		`ui-copy-button`,
		`ui-icon`,
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `564b2b17dad33e94c89dacdd8e4335f4d31463620f59f5209fda9688fb8b8e7d`,
			'index.css': `dd667aa19effbe8ce47e81d792bf8432b5bad1980201dd6d09f3d5a2a0a3d394`,
			'index.js': `a0f0c3088e5131c7b2d56a2d5d3558f758648d217945242c7c39de8e33280bc4`,
			'manifest.js': `ee32a9d4b2c10a185bb534ccc1fbf2bd76e6c8fd46f3a690862c9d2a34836a19`,
		},
	},
};
export default manifest;
