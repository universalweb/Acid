/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `hourglass`,
	tag: `ui-hourglass`,
	className: `UIHourglass`,
	dirName: `hourglass`,
	version: `1.0.2`,
	description: `ui-hourglass — an hourglass whose sand runs. The top drains through the neck, a stream falls, and a pile grows on the floor; then the glass turns over and the next cycle starts. The frame is the ui-icon hourglass glyph, so it takes the ui-icon sizes, and it paints in currentColor. Unnamed it is decoration beside a word that already says it; aria.label names it as an image. Under reduced motion the sand rests half run through.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-hourglass .state.size=\${'lg'}></ui-hourglass>
  <ui-hourglass .state.aria=\${{ label: 'Waiting for input' }}></ui-hourglass>`,
			js: `  import { UIHourglass } from './index.js';
  const host = new UIHourglass({ size: 'sm', aria: { label: 'Waiting' } });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `The ui-icon scale. Any other word sets no size step.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. aria.label or aria.labelledby names the hourglass as an image. Without a name it is hidden from assistive technology.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `Names the hourglass as an image. Without a name it stays hidden.`,
				},
				{
					name: `labelledby`,
					type: `string`,
					optional: true,
					description: `An id that names it. Either name takes it out of hiding.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--hourglass-duration`,
			default: `3s`,
			description: `One cycle: the sand runs through, then the glass turns over.`,
		},
		{
			name: `--hourglass-sand`,
			default: `currentColor`,
			description: `Sand colour. The frame stays on currentColor.`,
		},
	],
	events: [],
	sections: [],
	related: [`ui-icon`, `ui-spinner`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1a6780472d8895c55dc09b4037024c97ce0469693a8bb5a431cc4f1a37f60078`,
			'index.css': `8b64a5678e27215afbd53330c63f91b81a9a035e318796894ab777478d6a9023`,
			'index.js': `c2e5bba5024d9e9eedcf8d4c547eec0e8a765f4d35c69f3359ecaff941f9faad`,
			'manifest.js': `5217f19c26da5d2c5922c49fc234c8f42cbe52f48483eed0dbab1b4f84f976f3`,
		},
	},
};
export default manifest;
