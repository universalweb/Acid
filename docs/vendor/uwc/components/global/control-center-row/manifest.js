/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `control-center-row`,
	tag: `ui-control-center-row`,
	className: `ControlCenterRow`,
	dirName: `control-center-row`,
	version: `1.3.4`,
	description: `ui-control-center-row — switch-row for secondary control-center settings. The row has no frame, and a press on it flips its switch. A disabled row fades to its dim.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-control-center-row
  .state.itemId=\${'focus'}
  .state.label=\${'Focus'}
  .state.icon=\${'radio'}
  .state.description=\${'Silence alerts'}
  .state.checked=\${this.state.on}
  @control-center-row:change=\${this.handleChange}></ui-control-center-row>`,
			js: `// control-center-row:change detail.data is id, item, and checked.
// The center holds each row.
static state = {
  on: false,
};
handleChange(domEvent) {
  this.state.on = domEvent.detail.data.checked;
}`,
		},
		{
			title: `Disabled`,
			html: `<ui-control-center-row
  .state.itemId=\${'focus'}
  .state.label=\${'Focus'}
  .state.icon=\${'radio'}
  .state.description=\${'Silence alerts'}
  .state.checked=\${true}
  .state.disabled=\${true}></ui-control-center-row>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `itemId`,
			type: `string`,
			default: `''`,
			description: `The id change reports. The center copies a tile or row id onto this key.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The row caption, and the switch name unless aria.label replaces it.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `An icon name beside the caption.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A second line under the caption. Empty hides it.`,
		},
		{
			name: `checked`,
			type: `boolean`,
			default: `false`,
			description: `Whether the switch is on. The switch writes it and emits control-center-row:change.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `True disables the switch. The row fades to its dim.`,
		},
		{
			name: `shape`,
			type: `string`,
			default: `'pinch'`,
			values: [`pinch`, `pill`],
			description: `The ui-switch track. pinch, the default, is two round lobes joined by a waist: the thumb stretches across and gathers back into the other lobe. pill is the stadium. A center row takes it from its item.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes for the switch. aria.label replaces the name the caption gives it. The caption stays on the row.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The accessible name of the switch. It replaces the caption. The caption stays on the row.`,
				},
			],
		},
		{
			name: `glideHover`,
			type: `boolean`,
			default: `false`,
			owner: true,
			description: `The owner draws the hover behind the row.`,
		},
		{
			name: `group`,
			type: `string`,
			default: `''`,
			description: `The name of the row's group. The first row of a group paints it above itself.`,
		},
		{
			name: `groupStart`,
			type: `boolean`,
			default: `false`,
			description: `Set by the owner. Whether this row opens its group.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `control-center-row:change`,
			data: {
				id: `string`,
				item: `object`,
				checked: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Naming`,
			body: `The switch is named by the row's \`label\`. \`aria.label\` replaces that name. The caption stays on the row. The row has no frame. Its padding-inline is the tile inset, so the icon and the switch line up with the tiles. A press anywhere on the row flips the switch and emits control-center-row:change. A press on the switch is the switch's own. controlElement() is the row box. focus() focuses the switch.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `9bd36d624e31c3283b4a428c53b35c3e10b1a1e7da0fc47d6096041c070e211c`,
			'index.css': `84ff1c480af027c6394cb2e924ebc619f2d71412537d525583a32f55ca4ebaf4`,
			'index.js': `a8bc0866ddef2374667b32a6a09d6be4349255e48819b8b0a32df52b8439c69e`,
			'manifest.js': `7a548fafa2899cc23e7b67d3976ec2f1448deb6fdadf674b639a442311101828`,
		},
	},
};
export default manifest;
