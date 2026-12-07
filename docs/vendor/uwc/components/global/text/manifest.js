/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `text`,
	tag: `ui-text`,
	className: `UIText`,
	dirName: `text`,
	version: `1.3.0`,
	description: `Typographic text primitive. variant, tone, align, weight, truncate, element, leadicon and endicon are each one value, set as the attribute or the state key. leadicon and endicon draw a glyph before and after the words. Content is the slot or the XSS-safe state.text. element q renders an inline quotation.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-text variant="h3" tone="accent">Heading</ui-text>
  <ui-text .state.variant=\${'h3'} .state.tone=\${'accent'} .state.text=\${'Heading'}></ui-text>`,
			js: `  import { UIText } from './index.js';
  const host = new UIText();
  document.body.append(host);`,
		},
		{
			title: `Icons`,
			html: `  <ui-text variant="h3" leadicon="sparkles">Heading</ui-text>
  <ui-text leadicon="check" endicon="arrow-right">Done</ui-text>`,
		},
		{
			title: `Inline quotation`,
			html: `  <p>The note says <ui-text element="q" .state.cite=\${'/field-notes'}>the long way around is the short way home</ui-text>, and the route changed.</p>`,
		},
	],
	attributes: [
		{
			name: `variant`,
			type: `string`,
			default: `'body'`,
			values: [
				`display`,
				`h1`,
				`h2`,
				`h3`,
				`h4`,
				`h5`,
				`body`,
				`caption`,
				`overline`,
				`mono`,
			],
			description: `The attribute and the state key are the same value. Any other word leaves the line without a named size. display, h1 to h5 and overline cannot be selected by default (--title-user-select).`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'default'`,
			values: [
				`default`,
				`muted`,
				`subtle`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
				`inverse`,
			],
			description: `The attribute and the state key are the same value. Any other word leaves the line without a named tone.`,
		},
		{
			name: `align`,
			type: `string`,
			default: `'start'`,
			values: [
				`start`,
				`center`,
				`end`,
			],
			description: `The attribute and the state key are the same value. Any other word lines up at the start.`,
		},
		{
			name: `weight`,
			type: `string`,
			default: `''`,
			values: [
				`regular`,
				`medium`,
				`semibold`,
				`bold`,
			],
			description: `The attribute and the state key are the same value. Empty keeps the variant's weight. Any other word keeps the variant's weight.`,
		},
		{
			name: `truncate`,
			type: `boolean`,
			default: `false`,
			description: `One line with an ellipsis. The attribute and the state key are the same value.`,
		},
		{
			name: `element`,
			type: `string`,
			default: `''`,
			description: `q renders a q element. Any other value keeps the span. The attribute and the state key are the same value.`,
		},
		{
			name: `leadicon`,
			type: `string`,
			default: `''`,
			description: `Glyph before the words. A ui-icon name. Empty draws none. The attribute and the state key are the same value.`,
		},
		{
			name: `endicon`,
			type: `string`,
			default: `''`,
			description: `Glyph after the words. A ui-icon name. Empty draws none. The attribute and the state key are the same value.`,
		},
		{
			name: `cite`,
			type: `string`,
			default: `''`,
			description: `State only. The source URL of a q, set as its cite attribute.`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			sample: `Heading`,
			description: `State only. Rendered as textContent, so untrusted strings stay inert. Formerly state.value.`,
		},
	],
	slots: [
		{
			name: `(default)`,
			description: `Trusted, composed content; styled like state.text.`,
		},
	],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Selection`,
			body: `display, h1 to h5 and overline cannot be selected by default. They read --title-user-select, which falls back to none. Set --title-user-select: text on the host or an ancestor to turn selection back on for those variants. body, caption and mono stay selectable.`,
		},
		{
			title: `Icons`,
			body: `leadicon draws a ui-icon before the words and endicon draws one after. Empty draws none. The glyph takes the text colour and the text's own size, except under overline: its capitals are short, so the glyph keeps the 1rem sm icon box. Each name is the attribute and the state key. A glyph toned apart from its words, or one that stays when the label is empty, keeps its own ui-icon.`,
		},
		{
			title: `Attributes and state`,
			body: `variant, tone, align, weight, truncate, element, leadicon and endicon are linked. The attribute and the state key of the same name stay in step, and an absent attribute is the static default. <ui-text variant="h3" tone="accent"> and .state.variant=\${'h3'} write that same value. Content is the slot or \`.state.text\` (set as text, never parsed).`,
		},
		{
			title: `Keeping line breaks`,
			body: `Copy whose line breaks matter (a post, a bio) sets white-space on the host: ui-text { white-space: pre-line; }. The property inherits into the element, and the template holds nothing but that element, so only the words' own breaks show.`,
		},
		{
			title: `Inline quotation`,
			body: `element q swaps the span for a q. A q is phrasing, so the host and the element both turn inline and a long quotation wraps inside its sentence, where the span is an inline block. The marks come from the browser and follow the page language; the sheet sets no quote characters. Left at the default variant, a q takes the size, weight and leading of its sentence. Any other variant, a tone or a weight still applies. align and truncate belong to a box, so they do not apply to a q. A block quotation is ui-quote.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `399d23d973c21087e2068da9caad14b1d8b775e5c38a09f15fd13aaeb2b9950b`,
			'index.css': `79c64cfc44ccf67ab4f654cc4c991f911fd630fa9a7d5f15a440bcabedb106db`,
			'index.js': `10a7ed70493663ebd45ebb0b92998d8bde9a1e0946674b1406eed0b335edb3dd`,
			'manifest.js': `892e0e96a4c40397c3c66d8328ec3f70613a84ae3bbe0a7e8ca666242e146f04`,
		},
	},
};
export default manifest;
