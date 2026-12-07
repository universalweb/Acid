/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `inline-text`,
	tag: `ui-inline-text`,
	className: `UIInlineText`,
	dirName: `inline-text`,
	version: `1.0.2`,
	description: `Running text with #hashtags and @mentions as inline tokens. A token reads as part of the sentence and acts as a link. A click emits hashtag:open or mention:open with the name. An email address and a link's #fragment stay text.`,
	examples: [
		{
			title: `A sentence`,
			html: `  <ui-inline-text .state.text=\${'Ship the row for #menu and ask @ada.'}></ui-inline-text>`,
			js: `  import { UIInlineText } from './index.js';
  const host = new UIInlineText({ text: 'Ship the row for #menu and ask @ada.' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `text`,
			type: `string`,
			default: `''`,
			sample: `Ship the row for #menu and ask @ada.`,
			description: `The sentence. inlineTokens splits it. A #hashtag or an @mention becomes a token when the sigil starts the text, follows white space, or follows an opening bracket or quote. The name is letters, marks, digits and _, with an inner - or . , and it holds at least one letter.`,
		},
		{
			name: `tokens`,
			type: `array`,
			default: `[]`,
			derived: true,
			description: `The runs the sentence paints, rewritten from text. A page does not bind it.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--inline-token-ink`,
			default: `var(--cyan, var(--teal))`,
			description: `Ink for both kinds of token. Set it on the host.`,
		},
	],
	events: [
		{
			name: `hashtag:open`,
			data: {
				value: `string`,
			},
		},
		{
			name: `mention:open`,
			data: {
				value: `string`,
			},
		},
	],
	sections: [
		{
			title: `What stays text`,
			body: `An email address (ada@example.com), a#b and a link's #fragment stay text. A name of digits only, such as #1, stays text. The marks glued to a token, such as the parentheses in (#menu), stay on the token's line.`,
		},
		{
			title: `The row`,
			body: `The tokens are the shared partial core/partials/inlineToken.js and its sheet. A host that paints the row itself, such as ui-task-card, keeps doing that. This component is the same row for a sentence that is not inside another component. The event names follow the token, so a page listener routes every token the same way. Inline tokens are part of the UWC design by Thomas Marchi.`,
		},
	],
	related: [
		`ui-text`,
		`ui-task-card`,
		`ui-chip`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f61b9cca42b026b924a9fe1de3c263d777e59ac14d2ec015e9e18b9134e0c086`,
			'index.css': `91fccbde199ba633deed7ad3f1770eb5cbd01a80ba15c86e94ee87cc83bce2cf`,
			'index.js': `f4bd5f311cec3a40592dc88b279836befe7b33e7593b695aa7e2a6b788361997`,
			'manifest.js': `8c7996cf2979cedf7fddc508d8df891dd20de6bf37f9f69273a8f446602aca8b`,
		},
	},
};
export default manifest;
