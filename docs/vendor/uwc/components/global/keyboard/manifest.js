/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `keyboard`,
	tag: `ui-keyboard`,
	className: `UIKeyboard`,
	dirName: `keyboard`,
	version: `1.1.3`,
	description: `ui-keyboard — a keyboard-shortcut hint. Each entry in values renders as one key cap; a modifier name maps to its glyph (cmd → ⌘, shift → ⇧, …) and any other string passes through as given. The separator between caps is CSS, fed from state.separator. Pure presentation with no events; it drives help panels and menu hints.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-keyboard .state.values=\${['cmd', 'k']}></ui-keyboard>
  <ui-keyboard .state.values=\${['ctrl', 'shift', 'p']}></ui-keyboard>
  <ui-keyboard .state.values=\${['esc']} .state.separator=\${' '}></ui-keyboard>`,
			js: `  import { UIKeyboard } from './index.js';
  const host = new UIKeyboard({ values: ['cmd', 'k'] });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `values`,
			type: `Array<string>`,
			default: `[]`,
			sample: [
				`cmd`,
				`shift`,
				`k`,
			],
			description: `Each token maps its own modifier-name → glyph (cmd→⌘, shift→⇧, enter→↵, single chars upper-cased); an unmapped token passes through.`,
		},
		{
			name: `separator`,
			type: `string`,
			default: `'+'`,
			description: `Join between caps. Pure CSS; does not emit a character node.`,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `Hover words on the group. Empty shows none.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			values: [`sm`, `md`],
			description: `md, or sm for a compact hint short enough to sit inside an interactive row's floor. Any other word is md.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Tokens`,
			body: `\`<ui-keyboard .state.values=\${['cmd', 'k']} .state.separator=\${'+'}>\`. Pure presentation, no events. Replaces the hand-rolled \`<kbd>\` / \`buildKeysMarkup\` joiner.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d17b54fa18ded7d12e0a9f4288af875bd98730fe11df3d58b9dd87169537d70d`,
			'index.css': `4562b4234c8c82a8252698f41abac8ad64f69af0d2063d7526df1f4d708302e4`,
			'index.js': `9c5f5122cc36fbd4502cdeeff41431b3482f48cc3408de2f2ba2ce53b98fca50`,
			'manifest.js': `e9f31b73ad44cee11c18a07a13f25e54d635aa54ea0fd33f6f35b6ed517a4c78`,
		},
	},
};
export default manifest;
