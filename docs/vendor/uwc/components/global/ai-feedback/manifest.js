/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-feedback`,
	tag: `ui-ai-feedback`,
	className: `UIAiFeedback`,
	dirName: `ai-feedback`,
	version: `1.2.0`,
	description: `Thumbs-up and thumbs-down rating for one assistant turn. The first pick wins and locks the pair. Each thumb is a ui-icon-button toggle; the pick is pressed in its tone.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-ai-feedback .state.messageId=\${'m1'}></ui-ai-feedback>`,
			js: `  import { UIAiFeedback } from './index.js';
  const host = new UIAiFeedback();
  host.state.messageId = 'm1';
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `messageId`,
			type: `string`,
			default: `''`,
			description: `The turn being rated. It rides on ai-feedback:rate.`,
			sample: `m1`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `Empty is no pick. up and down press that thumb and lock the pair. Any other word locks both without pressing either. A host can seed it; a seeded value locks the pair like a pick. el.value reads and writes it; a write from code sends no event.`,
			values: [
				``,
				`up`,
				`down`,
			],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables both thumbs.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-feedback:rate`,
			data: {
				value: `string`,
				messageId: `string`,
			},
		},
	],
	sections: [
		{
			title: `Pick and lock`,
			body: `Both thumbs are ui-icon-button toggles (aria-pressed). A pick writes value, emits ai-feedback:rate once, and disables both thumbs. The picked thumb is pressed in primary (up) or danger (down) and keeps full strength with a tint of its tone; the other one dims like any disabled button.`,
		},
	],
	related: [`ui-icon-button`, `ui-ai-message`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `fd0fdc0b6dde5679f23f4ae545919e4e6a6d10db336c8b4fe6dec6d61596f469`,
			'index.css': `e6957b0aedf25008e0a78b080c82e3a9d8886ce25702cddab45090749d4d70e7`,
			'index.js': `ed152a9a5a7dc59cbf39ce224e63cfbce142889e1f47f62b8d86b99a2787ba0c`,
			'manifest.js': `07591408387848fa5eac7bcd6e070c265406e4355f809c7a85f1bde0027ee488`,
		},
	},
};
export default manifest;
