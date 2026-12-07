/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `status-indicator`,
	tag: `ui-status-indicator`,
	className: `UIStatusIndicator`,
	dirName: `status-indicator`,
	version: `1.0.2`,
	description: `ui-status-indicator — global connection-status pill. Wraps <ui-badge> and derives the badge label + tone from a single \`status\` value. Use anywhere a feature needs an online/offline indicator.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-status-indicator .state.status=\${'online'}></ui-status-indicator>`,
			js: ``,
		},
		{
			title: `Offline`,
			html: `<ui-status-indicator .state.status=\${this.state.link}></ui-status-indicator>`,
			js: `static state = {
  link: 'offline',
};`,
		},
	],
	attributes: [
		{
			name: `status`,
			type: `string`,
			default: `'offline'`,
			description: `online, checking, connecting, or offline. Any other word is offline. The badge label and tone follow this.`,
			values: [
				`online`,
				`checking`,
				`connecting`,
				`offline`,
			],
		},
		{
			name: `view`,
			type: `object`,
			default: `{ label: 'DISCONNECTED', tone: 'danger' }`,
			derived: true,
			description: `Recomputed from status: the badge label and tone. A page does not bind it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The badge words for the status.`,
				},
				{
					name: `tone`,
					type: `string`,
					description: `The badge tone for the status.`,
				},
			],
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
			'README.md': `42286536af86b0f33025f95fdb1d5deac7b4397c33b30abb8e8455e0709e0cfc`,
			'index.css': `5f0342b17a81525b1460db506c7b2d575f9d30e75a42fe6b1d99ad30a1fcf7c7`,
			'index.js': `9475362c51f34a6a6a37a6e94fadf87cbbd6d555608c6057a600a8c9e431c426`,
			'manifest.js': `309d8796c265ad5290fcabf3871b9d50279d3bfd90aba70d943991e621adc6be`,
		},
	},
};
export default manifest;
