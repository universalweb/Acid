/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `tri-state-checkbox`,
	tag: `ui-tri-state-checkbox`,
	className: `UITriStateCheckbox`,
	dirName: `tri-state-checkbox`,
	version: `1.1.6`,
	description: `ui-tri-state-checkbox — three-state box. Cycle is null (empty) → false (X) → true (check) → null. Icons swap per state via \`unsetIcon\` / \`falseIcon\` / \`trueIcon\` (ui-icon names) or slots \`unset\` / \`false\` / \`true\`.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-tri-state-checkbox
  .state.label=\${'Reviewed'}
  .state.value=\${this.state.flag}
  @tri-state-checkbox:change=\${this.handleFlag}></ui-tri-state-checkbox>`,
			js: `// tri-state-checkbox:change detail.data is value.
// From unset, a press goes to false, then true, then back to unset.
static state = {
  flag: null,
};
handleFlag(domEvent) {
  this.state.flag = domEvent.detail.data.value;
}`,
		},
		{
			title: `Rejected`,
			html: `<ui-tri-state-checkbox
  .state.label=\${'Rejected'}
  .state.value=\${this.state.flag}
  @tri-state-checkbox:change=\${this.handleFlag}></ui-tri-state-checkbox>`,
			js: `// tri-state-checkbox:change detail.data is value.
static state = {
  flag: false,
};
handleFlag(domEvent) {
  this.state.flag = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `boolean|null`,
			default: `null`,
			description: `null is unset, false is off, true is on. From unset, a press goes to false, then true, then back to unset.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Presses are ignored.`,
		},
		{
			name: `invalid`,
			type: `boolean`,
			default: `false`,
			description: `The invalid stroke.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg. Any other word is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Words beside the box. Empty leaves them out.`,
			sample: `Reviewed`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A second line. Empty leaves it out.`,
		},
		{
			name: `unsetIcon`,
			type: `string`,
			default: `''`,
			description: `Glyph for null. Empty draws the unset face.`,
		},
		{
			name: `falseIcon`,
			type: `string`,
			default: `'x'`,
			description: `Glyph for false.`,
			values: [
				`x`,
				`check`,
				`minus`,
				`circle`,
			],
		},
		{
			name: `trueIcon`,
			type: `string`,
			default: `'check'`,
			description: `Glyph for true.`,
			values: [
				`check`,
				`x`,
				`minus`,
				`circle`,
			],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an unset box.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [
		{
			name: `unset`,
			description: `Replaces the null face.`,
		},
		{
			name: `false`,
			description: `Replaces the off face.`,
		},
		{
			name: `true`,
			description: `Replaces the on face.`,
		},
	],
	cssVars: [
		{
			name: `--tri-state-checkbox-size`,
			default: `1.125rem`,
			description: `Box of the face. sm is 1rem. lg is 1.35rem.`,
		},
		{
			name: `--tri-state-checkbox-radius`,
			default: `0.25rem`,
			description: `Corner of the face.`,
		},
		{
			name: `--tri-state-checkbox-border`,
			default: `color-mix(in oklch, var(--text-muted) 42%, transparent)`,
			description: `Stroke of the unset face.`,
		},
		{
			name: `--tri-state-checkbox-background`,
			default: `color-mix(in oklch, var(--background-panel, var(--background-body)) 70%, transparent)`,
			description: `Fill of the unset face.`,
		},
		{
			name: `--tri-state-checkbox-on-background`,
			default: `var(--text-main, oklch(0.2 0 0))`,
			description: `Fill of the on face.`,
		},
		{
			name: `--tri-state-checkbox-on-foreground`,
			default: `var(--background-body, oklch(0.98 0 0))`,
			description: `Glyph color on the on face.`,
		},
		{
			name: `--tri-state-checkbox-false`,
			default: `var(--color-danger, oklch(0.58 0.2 25))`,
			description: `Color of the off face.`,
		},
		{
			name: `--tri-state-checkbox-invalid`,
			default: `var(--color-danger, oklch(0.58 0.2 25))`,
			description: `Stroke when invalid is on.`,
		},
	],
	events: [
		{
			name: `tri-state-checkbox:change`,
			data: {
				value: `boolean|null`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends FormControl. The model is null, false, or true. Null submits nothing and is not filled. False is filled and submits the string false. Required and null sets valueMissing.`,
		},
		{
			title: `Motion`,
			body: `Each value's icon arrives with the ui-icon entrance made for its glyph: the check is ticked, the x grows out from where its strokes meet, and any other glyph wipes in. An animation- name keeps its own recipe.`,
		},
		{
			title: `Notes`,
			body: `ARIA: role=checkbox. aria-checked is only true|false — never mixed. mixed means partially checked, not empty. Unset and explicit false both announce unchecked. The named position (unset | false | true) is a light-DOM node (same tree as the host) wired with ariaDescribedByElements. Host Element IDL silently drops targets inside this component's shadow; IDREFs also cannot cross that boundary. No aria-description. Do not fold the state into aria-label.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `9a3ce07f164eba6711c4a362c22fdbc15dd8efdb01042ced01e8b1b891f6d6e6`,
			'index.css': `c413d430eb0d50315edf9bcfe46f087f846d38f1853c4b98a1af454f16ab06b7`,
			'index.js': `ae3706296d27cae3786d1482e1ba85b6d215174524cf6df2c3ced2e2f72447ab`,
			'manifest.js': `9ad70d465212fc8f970107060ca53223041ac7a789aec601a6260dd5fb9c6415`,
		},
	},
};
export default manifest;
