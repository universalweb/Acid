/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-typing`,
	tag: `ui-ai-typing`,
	className: `UIAiTyping`,
	dirName: `ai-typing`,
	version: `1.0.1`,
	description: `A thinking row shown while a turn has started and no token has arrived. active false hides it.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-typing .state.label=\${'Thinking…'}></ui-ai-typing>`,
			js: ``,
		},
		{
			title: `Hidden`,
			html: `<ui-ai-typing
  .state.author=\${'Atlas'}
  .state.active=\${false}></ui-ai-typing>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `label`,
			type: `string`,
			default: `'Thinking…'`,
			description: `The words beside the dots.`,
		},
		{
			name: `author`,
			type: `string`,
			default: `'AI'`,
			description: `The name before the dots.`,
		},
		{
			name: `active`,
			type: `boolean`,
			default: `true`,
			description: `false hides the row.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-09-07`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b197e49ed17c2f5a24c2ce820434e0a4205eb87befc0f43ae7a277ad7fa95b86`,
			'index.css': `0c033f58f113f5935e86aaae1e75421ca2b6c69ecc26bcacbec6c2574cb92efa`,
			'index.js': `db944e4be459bffdb64db23a7876e84ccd1bb31b6bb194dd3ad9866de36766f3`,
			'manifest.js': `f3d0a4e9a9ccde7ad81ae1ac85b99059e520b0fda8d9808e66ee6a55f2b05230`,
		},
	},
};
export default manifest;
