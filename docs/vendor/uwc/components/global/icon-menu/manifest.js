/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `icon-menu`,
	tag: `ui-icon-menu`,
	className: `UIIconMenu`,
	dirName: `icon-menu`,
	version: `1.3.3`,
	description: `ui-icon-menu — A menu whose button shows the icon of the option picked. It is a static preset of ui-menu. The class has no methods. selection single, iconFace, feature icon-menu, text empty, iconSwap spring. The trigger shows the picked row's icon. Hover shows that row's label. showValue also draws that label beside the glyph and is off unless a host sets it. The model picker sets it. A pick highlights the row. The old glyph spins out and the new one springs in. Rows are ui-menu-item. A pick emits icon-menu:change { value, item }.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-icon-menu .state.value=\${'board'} .state.items=\${[
    { value: 'board', label: 'Board', icon: 'layout-grid' },
    { value: 'list', label: 'List', icon: 'list' },
  ]} @icon-menu:change=\${this.onView}></ui-icon-menu>`,
			js: `  import { UIIconMenu } from './index.js';
  const host = new UIIconMenu({
    value: 'board',
    items: [{ value: 'board', label: 'Board', icon: 'layout-grid' }],
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `size`,
			type: `string`,
			default: `''`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
			description: `The trigger's size: xs, sm, md or lg. Empty is md.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `icon-menu:change`,
			data: {
				value: `string`,
				item: `object`,
			},
		},
		{
			name: `icon-menu:select`,
			data: {
				value: `string`,
				item: `object`,
				index: `number`,
			},
		},
	],
	sections: [
		{
			title: `Preset`,
			body: `ui-icon-menu is ui-menu with static state only. The class adds no methods. The preset is selection single, iconFace, feature icon-menu, and text empty. The trigger is a ui-icon-button. It shows the picked row's icon, or state.icon when that row has none, and size is its size step: xs, sm, md (the default) or lg. There is no value text or caret. Hover shows the picked label, or the placeholder when nothing is picked. The accessible name stays the caption plus that label. The picked row keeps the selection highlight. Each row keeps its own icon beside the check. A pick emits icon-menu:select every time and icon-menu:change when the value changes. Editable, native and inline ignore iconFace, the same as ui-menu.`,
		},
	],
	related: [`ui-menu`],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4aebce02412b9189bd42902dd3ba757606cd85b13859ba5011aef74d8eba2bf5`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `6dfc70d54a3e87428cdbbe59c740496d08b8213a3c9bd838bbc3403b2280f774`,
			'manifest.js': `cc83ed5d64db65833e9e3e7bcd3c1c799e77b0e7c559c1e891e8517d1c66321d`,
		},
	},
};
export default manifest;
