/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `progress-glow`,
	tag: `ui-progress-glow`,
	className: `UIProgressGlow`,
	dirName: `progress-glow`,
	version: `1.1.4`,
	description: `Progress-tracking halo behind a center mark. Mini ProgressLoader for boot-screen chrome. The accessible name defaults to Loading. aria.label overrides it. valuemin, valuemax and valuenow stay owned. label is not a state key.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-progress-glow .state.value=\${72} .state.logo=\${'I0'}></ui-progress-glow>`,
			js: `  import { UIProgressGlow } from './index.js';
  const host = new UIProgressGlow({
    value: 72,
    logo: 'I0',
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `number`,
			default: `0`,
			description: `Determinate progress on the min..max scale.`,
		},
		{
			name: `min`,
			type: `number`,
			default: `0`,
			description: `Inclusive lower bound.`,
		},
		{
			name: `max`,
			type: `number`,
			default: `100`,
			description: `Inclusive upper bound.`,
		},
		{
			name: `indeterminate`,
			type: `boolean`,
			default: `false`,
			description: `Mid-strength halo with a breathe pulse while running.`,
		},
		{
			name: `animated`,
			type: `boolean`,
			default: `true`,
			description: `Boot-screen can disable motion. Halo still tracks value.`,
		},
		{
			name: `running`,
			type: `boolean`,
			default: `true`,
			description: `An indeterminate sweep runs. false holds it.`,
		},
		{
			name: `logo`,
			type: `string`,
			default: `'I0'`,
			description: `Center mark. Left out when the default slot is filled.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The name defaults to Loading. aria.label overrides it. valuemin, valuemax and valuenow stay owned.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The bar name. Empty keeps Loading.`,
				},
			],
		},
	],
	slots: [
		{
			name: `default`,
			description: `Optional center content. Replaces the I0 mark.`,
		},
	],
	cssVars: [
		{
			name: `--progress-glow-size`,
			description: `Box size. Default 5.5rem. Nested in ui-progress-loader: 50%.`,
		},
		{
			name: `--loader-ratio`,
			description: `0..1 glow strength. Written by the component from progress.`,
		},
	],
	events: [
		{
			name: `progress-loader:change`,
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b2a16785cad4f9f3ce620426e00427654702c8c444a919b9dc0516f0dd047f13`,
			'index.css': `bdc49ebe447a36a312e059a77412e26d989a657255b762367802801782b9260a`,
			'index.js': `fcb029c6f0d1cc4ba41f7f764f0790a99196042e98a5cd3bbc1500eeda72f4f0`,
			'manifest.js': `e2c53921301aed2ba104352a0a8940368401abecea7a3e8b6ed22eacb4d9cece`,
		},
	},
};
export default manifest;
