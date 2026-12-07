/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `parallax`,
	tag: `ui-parallax`,
	className: `UIParallax`,
	dirName: `parallax`,
	version: `1.0.3`,
	description: `ui-parallax — Content that shifts at its own pace as the page scrolls. It is a declarative host for core Parallax. Slots default content onto a surface that translate-shifts with scroll. factor · axis (y|x). Uses this.parallax() (auto-cleaned on disconnect).`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-parallax .state.factor=\${0.18}>
  <p>Ridge</p>
</ui-parallax>`,
			js: ``,
		},
		{
			title: `Across`,
			html: `<ui-parallax .state.axis=\${'x'} .state.factor=\${0.3}>
  <p>Ridge</p>
</ui-parallax>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `factor`,
			type: `number`,
			default: `0.18`,
			description: `How far the surface shifts relative to scroll. A non-finite value is read as 0.18.`,
		},
		{
			name: `axis`,
			type: `string`,
			default: `'y'`,
			description: `y shifts vertically. x shifts horizontally. Anything else is y.`,
			values: [`y`, `x`],
		},
	],
	slots: [
		{
			name: `default`,
			description: `The surface that shifts with scroll.`,
			sample: `<ui-text .state.text=\${'This layer lags the scroll.'}></ui-text>`,
		},
	],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f1650ae624547962560a49e961ec8b92611c28094ecfb01b4e5ba80d04777867`,
			'index.css': `7809d6057cf3c739d13b1fe54c77ec38ee688438a45e1b5736cda458ee1dd9a4`,
			'index.js': `793627911f082bcf8ed57adbd40dc41647d21d95da5d0ded621fb7367b892f30`,
			'manifest.js': `96f4d28b5b78db3e9c764f934af3abac26b0efddf27f301845f3b8943b521b06`,
		},
	},
};
export default manifest;
