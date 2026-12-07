/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `speed-dial-action`,
	tag: `ui-speed-dial-action`,
	className: `UISpeedDialAction`,
	dirName: `speed-dial-action`,
	version: `1.2.3`,
	description: `One action in a ui-speed-dial fan. The dial draws it from items. A press emits speed-dial-action:click, which the dial turns into speed-dial:action.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-speed-dial
  .state.items=\${this.state.actions}
  @speed-dial:action=\${this.handleAction}></ui-speed-dial>`,
			js: `// speed-dial:action detail.data is value.
// The page does not place ui-speed-dial-action. The dial draws one per item.
static state = {
  picked: '',
  actions: [
    {
      icon: 'pencil',
      label: 'Edit',
      value: 'edit',
    },
  ],
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
		{
			title: `A label`,
			html: `<ui-speed-dial .state.items=\${this.state.actions} @speed-dial:action=\${this.handleAction}></ui-speed-dial>`,
			js: `// speed-dial:action detail.data is value.
static state = {
  picked: '',
  actions: [
    {
      icon: 'share',
      label: 'Share',
      value: 'share',
      tone: 'accent',
    },
  ],
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Glyph name. Empty draws no glyph.`,
			sample: `pencil`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The words beside the glyph.`,
			sample: `Edit`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `Sent on speed-dial-action:click. The dial uses it as the row key.`,
			sample: `edit`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `Fills the disc. neutral, and any other word, is the panel disc. Empty is neutral. primary matches the dial's trigger. success, warning, danger, info and accent read the tone map's --tone-fill, with the page colour as ink.`,
			values: [
				`primary`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
			],
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `Hover text. Empty uses the label when the action is an icon.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. Set label when the action has no visible name.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The action name when it has no visible words.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--speed-dial-hit`,
			default: `var(--hit-minimum, max(2.75rem, 44px))`,
			description: `Minimum tap size of the action.`,
		},
		{
			name: `--speed-dial-size`,
			default: `var(--control-size-md)`,
			description: `The action disc.`,
		},
		{
			name: `--speed-dial-fan-display`,
			default: `flex`,
			description: `How the glyph and label sit. Set by ui-speed-dial.`,
		},
		{
			name: `--speed-dial-fan-gap`,
			default: `var(--speed-dial-gap, var(--space-3))`,
			description: `Gap between the glyph and a label in line. Set by ui-speed-dial.`,
		},
		{
			name: `--speed-dial-fan-size`,
			default: `auto`,
			description: `Size of the action box. Set by ui-speed-dial.`,
		},
		{
			name: `--speed-dial-label-position`,
			default: `static`,
			description: `static keeps the label in line after the disc; absolute hangs it where the offsets and transform below put it. Set by ui-speed-dial.`,
		},
		{
			name: `--speed-dial-label-offset-inline`,
			default: `auto`,
			description: `Where a hung label starts across the action box. Set by ui-speed-dial.`,
		},
		{
			name: `--speed-dial-label-offset-block`,
			default: `auto`,
			description: `Where a hung label starts down the action box. Set by ui-speed-dial.`,
		},
		{
			name: `--speed-dial-label-transform`,
			default: `none`,
			description: `Moves a hung label beside the disc or out along an arc's ray. Set by ui-speed-dial.`,
		},
		{
			name: `--speed-dial-label-solo-position`,
			default: `--speed-dial-label-position`,
			description: `The label's position when the action has no icon and the label is the chip. Set by ui-speed-dial.`,
		},
		{
			name: `--speed-dial-label-solo-transform`,
			default: `--speed-dial-label-transform`,
			description: `The chip's transform when the action has no icon. Set by ui-speed-dial.`,
		},
	],
	events: [
		{
			name: `speed-dial-action:click`,
		},
	],
	methods: [
		{
			name: `actionBox`,
			returns: `object`,
			description: `The action box and its label box, in pixels, as laid out. width and height are the action. labelWidth and labelHeight are the label. solo is true when the action has no glyph. Transforms do not change the boxes.`,
		},
	],
	sections: [
		{
			title: `Naming`,
			body: `The visible label names the action. An icon with no label is named by \`aria.label\`, or by a text tooltip when that is empty. A rich tooltip is not a name.`,
		},
		{
			title: `Placement`,
			body: `The dial places the action: its box is the disc at the tap floor, and a hung label is part of the same button, so a press on the label counts. \`actionBox()\` returns the laid-out width and height of the action and its label, and whether it is a text-only chip; the dial reads them to fit the fan into the view.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `74d382662be3b66053dcb2aabcade355484b10537989146c91da91cc6e202ed6`,
			'index.css': `6a8af1a6bfe53c648003f20a78134df0734746a3725149613725cf82c4356273`,
			'index.js': `69a7d6f7b546074c6acd09c1e1355620f0aba6899f3fd0932dead1710569c7a4`,
			'manifest.js': `e63269af6f011a29b165e58e99ee759f2a01e72808ff721ec5405a18fde3406f`,
		},
	},
};
export default manifest;
