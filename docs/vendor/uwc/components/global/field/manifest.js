/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `field`,
	tag: `ui-field`,
	className: `UIField`,
	dirName: `field`,
	version: `1.4.5`,
	description: `ui-field — A form field: a label around its control, with an optional hint, error and required mark. It also takes inline and size. Label placement is \`variant\`: stacked (default), over, in, on, in-fixed. \`floatLabel: true\` aliases variant over. inline, with no float variant, lays the label and the control in a row. --field-label-inline-size (default 0), --field-label-align (default auto) and --field-label-line-height (default 1.3) line a column of those labels up with their controls. Nested ui-input / ui-textarea and the menu family's trigger inherit --uwc-float-* tokens from the host. The label is written to the slotted control's state.aria.label when the author left that empty, and left alone once an author value differs. A plain element is not named.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-field .state.label=\${'City'} .state.error=\${'Enter a city.'}>
  <ui-input></ui-input>
</ui-field>`,
			js: `// The label paints as CITY. The error reads Enter a city.
// The star shows only while required is set.`,
		},
	],
	attributes: [
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The words beside or over the control. Empty leaves the label out. Written to the slotted control's accessible name when the author left that empty.`,
			sample: `Label`,
		},
		{
			name: `hint`,
			type: `string`,
			default: `''`,
			description: `Help under the control. Hidden while error is set, and while both are empty.`,
		},
		{
			name: `error`,
			type: `string`,
			default: `''`,
			description: `The words under the control when it fails. Wins over hint, and marks the field.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `Shows a star after the label.`,
		},
		{
			name: `inline`,
			type: `boolean`,
			default: `false`,
			description: `Lays the label and the control in a row. A float variant ignores it and keeps the label on the control.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `The label's type size. sm and lg change it. md is the size the sheet rests at.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `''`,
			description: `Where the label sits. Empty is stacked above the control. over, in, on and in-fixed lay it on the control. A toggle always floats over. Anything else is stacked.`,
			values: [
				``,
				`over`,
				`in`,
				`on`,
				`in-fixed`,
			],
		},
		{
			name: `floatLabel`,
			type: `boolean`,
			default: `false`,
			description: `Alias for variant over. A variant of over, in, on or in-fixed wins.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--field-label-inline-size`,
			default: `0`,
			description: `Minimum inline size of an inline label. 0 is the label's own width. A shared value lines every control in a column of rows up, and a longer label still grows.`,
		},
		{
			name: `--field-label-align`,
			default: `auto`,
			description: `align-self of an inline label. auto centres it on the control. start keeps it on a wrapping control's first line.`,
		},
		{
			name: `--field-label-line-height`,
			default: `1.3`,
			description: `Line height of an inline label. With start alignment, the control's own height keeps the label on the first line of a wrapping control.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Form`,
			body: `Filled follows the slotted control. A form control is filled when it has data-filled, so an empty multiple set does not float the label. A plain input, select, or textarea is filled from input and change: a checkbox or radio when checked, otherwise when value is not empty.`,
		},
		{
			title: `Error`,
			body: `While error is set the host carries data-error, and the inner field does too. An empty error clears both. The hint text is replaced by the error. A frame around the field, such as a metro tile, reads the host attribute.`,
		},
		{
			title: `Float placement`,
			body: `over, in, on and in-fixed lay the label and the control in one grid cell, with the hint in the row below. A resting label sits at the middle of that cell, so it centres on the control at any height: an input, a textarea, or a select trigger. The label is absolutely positioned in that grid area. An absolutely positioned grid item's containing block is its area, whose height is definite, so the 50% resolves in every engine; a relatively positioned label rested on the control's top edge in WebKit. Floated, over moves up into the room above the control, in parks at the top inside it, and on sits across its top border. A floated label shrinks toward its inline start, so it stays flush in either direction. While the label rests on the control, --uwc-float-placeholder makes the control's placeholder transparent, so the label stands in for it. in and in-fixed hand down --uwc-float-control-pad-block-start, the room for the parked label inside the control; in keeps that room at rest too, so focusing never grows the control. ui-input, ui-textarea and the ui-menu trigger read both tokens, so ui-select, ui-cascade-select, ui-multi-select and the other presets that keep the menu's own trigger float the same way.`,
		},
		{
			title: `Inline label`,
			body: `inline with no float variant lays the label and the control in a row, and the label does not grow. --field-label-inline-size is its minimum width, default 0, so a shared value lines every control up and a longer label still grows past it. --field-label-align is the label's align-self, default auto, which centres it on the control. --field-label-line-height is the label's line height, default 1.3. Start alignment with the control's height as the line height keeps the label on a wrapping control's first line. ui-task-edit's property rows set the minimum to 6.5rem, and a chip row sets the alignment to start and the line height to the small control size.`,
		},
		{
			title: `Toggles`,
			body: `A slotted control that answers floatLabelInset() is a toggle: ui-checkbox and ui-switch do, with the inline size of their face and any side words. The field sets data-toggle and --uwc-float-rest-inline, and re-reads the inset when the control resizes. A toggle has no text for a float label to stand in for, so every float placement floats over it: the resting label sits beside the face, where the toggle's own words would, and floats up to the face's start edge when the toggle is on or focused. A text control has room inside it for a floated label and a toggle has none, so the field keeps --uwc-float-toggle-lift above the face, the floated label's line plus --space-3 (the stacked label's gap), at rest too: the label floats clear of the track and a flip never moves the switch. The body holds the toggle in a flex box, so the cell is exactly as tall as the face. A click on the label calls validityAnchor().click(), which flips the toggle through its own input, so the toggle emits its usual change. This works for a stacked or inline label too.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6aae055cb28e12cb4f70a1a2ecb1103d758ac188235f89b127be5840e615fe08`,
			'index.css': `953247e92f8db7ef4adbd7164e11956711c6ad7c6669a8602ebfd04e9ffe1b74`,
			'index.js': `161f510bba068c26f80f450a675c1ce64940631d861e12937d57e89caa932135`,
			'manifest.js': `ce5128a67663feaeba4c8eba1b1e7903118dc0a1bb89bb103125487767508543`,
		},
	},
};
export default manifest;
