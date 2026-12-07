/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `empty-state`,
	tag: `ui-empty-state`,
	className: `UIEmptyState`,
	dirName: `empty-state`,
	version: `1.2.2`,
	description: `ui-empty-state — the placeholder for a view with no content: an icon, a heading ('Nothing here yet' by default), a hint, and an optional action. The action is a ui-button (primary, small) that emits empty-state:action. Each optional part is in the DOM only while its text is set.`,
	examples: [
		{
			title: `Heading, hint and an action`,
			html: `  <ui-empty-state
    .state.heading=\${'No results'}
    .state.hint=\${'Try a different search.'}
    .state.actionLabel=\${'Reset filters'}
    @empty-state:action=\${this.onReset}></ui-empty-state>`,
			js: `  import { UIEmptyState } from './index.js';
  const host = new UIEmptyState({ heading: 'No results', actionLabel: 'Reset filters' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `'Nothing here yet'`,
			description: `The title line.`,
		},
		{
			name: `hint`,
			type: `string`,
			default: `''`,
			description: `A sentence under the heading. Empty leaves it out.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `What is drawn above the heading, hidden from screen readers. A lowercase name from the icon set, such as inbox or message-circle, is drawn by ui-icon. Any other text, such as an emoji, is painted as it is. Empty leaves it out.`,
		},
		{
			name: `actionLabel`,
			type: `string`,
			default: `''`,
			description: `The words on the action button. Empty leaves the button out.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `empty-state:action`,
			data: {
				label: `string`,
			},
		},
	],
	sections: [],
	related: [`ui-button`, `ui-icon`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `24fe6da369aad052917c3668e86c9525a8b70c628f955c346a48cdf1bf2e0235`,
			'index.css': `3082286436beeb5d84cd11406d6bbb88c6aa558bcdfe775ae6cf40d6c0d7fada`,
			'index.js': `0d6c8c4c4343dce0d3175845505a10a39110ef597f16ad5ca207ae86a70fa2c1`,
			'manifest.js': `2e34e798ad1ecc91257aa6fca859d6c052cd681021aa8494e43af3262a0322fb`,
		},
	},
};
export default manifest;
