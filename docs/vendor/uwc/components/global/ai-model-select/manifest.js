/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-model-select`,
	tag: `ui-ai-model-select`,
	className: `UIAiModelSelect`,
	dirName: `ai-model-select`,
	version: `1.0.4`,
	description: `The model and agent picker: a menu under a Model caption. It is a preset of ui-menu in selection mode, with its own ai-model-select:change event.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-ai-model-select .state.value=\${'local'} .state.items=\${[
    { value: 'local', label: 'Local' },
    { value: 'cloud', label: 'Cloud' },
  ]} @ai-model-select:change=\${this.onModel}></ui-ai-model-select>`,
			js: `  import { UIAiModelSelect } from './index.js';
  const host = new UIAiModelSelect({ items: [{ value: 'local', label: 'Local' }], value: 'local' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `selection`,
			type: `string`,
			default: `'single'`,
			description: `none is a command menu. single is one value: a pick writes value. multiple toggles values and does not write value. The preset starts at single. Any other word is none.`,
			values: [
				`none`,
				`single`,
				`multiple`,
			],
		},
		{
			name: `label`,
			type: `string`,
			default: `'Model'`,
			description: `The caption beside the trigger. ai-prompt passes Agent for its agent picker. Empty leaves the caption out.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `''`,
			description: `Trigger text when nothing is picked. Empty leaves that text blank.`,
		},
		{
			name: `feature`,
			type: `string`,
			default: `'ai-model-select'`,
			description: `Event prefix. The change event is ai-model-select:change.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-model-select:change`,
			data: {
				value: `string`,
				item: `object`,
			},
		},
	],
	sections: [
		{
			title: `On the dropdown select core`,
			body: `It was the first single-choice dropdown on ui-menu; the core grew out of it, so it is now a preset: caption Model, feature ai-model-select. The preset has no sheet: the dropdown sizers size the trigger, and a min or max on ui-menu does not. The trigger no longer widens when it opens (ui-menu matchWidth now floors the panel to the trigger instead of growing the trigger), and a pick shows its check before the menu closes.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `a1ee687fd24e85cecd5204865da8eafea80f391a49f5db7d523e90b5d495f987`,
			'index.js': `2ca1b3e0942f0ed100a5157281f00fef852434f296654f94db0237220037e850`,
			'manifest.js': `961a6d36a40c4d1b114a992bf32bc3c67f701ace73067ef846bd856654af1f8d`,
		},
	},
};
export default manifest;
