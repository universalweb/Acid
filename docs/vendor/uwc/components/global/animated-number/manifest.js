/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `animated-number`,
	tag: `ui-animated-number`,
	className: `UIAnimatedNumber`,
	dirName: `animated-number`,
	version: `1.0.2`,
	description: `A number that counts up to its value. Changing value rolls the count again.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-animated-number .state.value=\${this.state.total}></ui-animated-number>`,
			js: `static state = {
  total: 1280,
};`,
		},
		{
			title: `A cost`,
			html: `<ui-animated-number
  .state.value=\${this.state.total}
  .state.decimals=\${2}
  .state.pre=\${'$'}
  .state.suffix=\${' VIAT'}></ui-animated-number>`,
			js: `static state = {
  total: 12.5,
};`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `number`,
			default: `0`,
			description: `The number the count rolls to.`,
		},
		{
			name: `decimals`,
			type: `number`,
			default: `0`,
			description: `Digits after the decimal point.`,
		},
		{
			name: `pre`,
			type: `string`,
			default: `''`,
			description: `Text before the number.`,
		},
		{
			name: `suffix`,
			type: `string`,
			default: `''`,
			description: `Text after the number.`,
		},
		{
			name: `group`,
			type: `boolean`,
			default: `true`,
			description: `Groups thousands. false prints the digits plain.`,
		},
		{
			name: `duration`,
			type: `number`,
			default: `900`,
			description: `Roll length in milliseconds. Reduced motion jumps to the value.`,
		},
		{
			name: `shown`,
			type: `number`,
			default: `0`,
			description: `Written while the count rolls. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `9c994d946f6a3fbc8f062de2d178f4bb97f6ed61e15ade7b20d9f3b1f94b5676`,
			'index.css': `bd654a4b7d88e481928549e7ebfc5080d3fd12bdc48b73fec67dfdcae8900134`,
			'index.js': `8add8e7a20976c072e5e3f7db0b5f7ab0f84b7b0c429dce178c973ae2897dbcd`,
			'manifest.js': `123b615093a79c3550508b81a5498a4bfc86315153a64d3a6292a46d41dcd4fd`,
		},
	},
};
export default manifest;
