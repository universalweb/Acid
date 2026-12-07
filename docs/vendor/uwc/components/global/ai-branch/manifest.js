/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-branch`,
	tag: `ui-ai-branch`,
	className: `UIAiBranch`,
	dirName: `ai-branch`,
	version: `1.0.2`,
	description: `ui-ai-branch — message-version navigator (n/total) for regenerated responses. Hidden when count is less than 2.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-ai-branch .state.index=\${1} .state.count=\${3}></ui-ai-branch>`,
			js: `  import { UIAiBranch } from './index.js';
  const host = new UIAiBranch({ index: 1, count: 3 });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `index`,
			type: `number`,
			default: `0`,
			description: `0-based active version. Previous and next write it. A value past the last version is pulled back to it.`,
			sample: 1,
		},
		{
			name: `count`,
			type: `number`,
			default: `0`,
			description: `Total versions. The host hides when count is less than 2.`,
			sample: 3,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-branch:change`,
			data: {
				index: `number`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1c86c9da4e834f03bfb10879f729e0d4073f0d7e43aab167a889ee8cc3b0cec9`,
			'index.css': `a891eee1d23d9ad9d30f193c875707cb0beb7b14b64a5df183f319f32c877d82`,
			'index.js': `ec36f6ccf4f5d9639293ea805f62b89e6d98ba7fa32f4eb10e564e1f85a324d5`,
			'manifest.js': `359180d60286c592201e51f1c321effb521cb1a87211b93912b1785552ce502e`,
		},
	},
};
export default manifest;
