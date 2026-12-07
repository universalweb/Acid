/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `fieldset`,
	tag: `ui-fieldset`,
	className: `UIFieldset`,
	dirName: `fieldset`,
	version: `1.1.4`,
	description: `ui-fieldset — legend + optional toggleable body. Semantic fieldset/legend. Public state key is \`legend\` (\`heading\` aliases it). The legend sits on the top border, which runs on both sides of it, toggleable or not. When toggleable, the legend is a button, the whole top band presses it, and it emits fieldset:toggle { open }. legendAlign and toggleAlign place the text and the control on start, center, or end. An empty toggleAlign keeps the control with the legend, after the text. icon / iconCollapsed swap the indicator; omit both for a rotating chevron.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-fieldset .state.legend=\${'Shipping'}>
  <ui-field .state.label=\${'City'}>
    <ui-input
      .state.value=\${this.state.city}
      @input:input=\${this.handleCity}></ui-input>
  </ui-field>
</ui-fieldset>`,
			js: `// input:input detail.data is value.
static state = {
  city: '',
};
handleCity(domEvent) {
  this.state.city = domEvent.detail.data.value;
}`,
		},
		{
			title: `Toggle`,
			html: `<ui-fieldset
  .state.legend=\${'Invoice'}
  .state.toggleable=\${true}
  .state.open=\${this.state.open}
  @fieldset:toggle=\${this.handleToggle}>
  <p>Issued 12 Aug.</p>
</ui-fieldset>`,
			js: `// fieldset:toggle detail.data is open.
static state = {
  open: true,
};
handleToggle(domEvent) {
  this.state.open = domEvent.detail.data.open;
}`,
		},
	],
	attributes: [
		{
			name: `legend`,
			type: `string`,
			default: `''`,
			description: `Text on the top border. heading is the same key.`,
			sample: `Billing`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The legend setter writes it. A page sets legend, and that write lands here.`,
			derived: true,
		},
		{
			name: `toggleable`,
			type: `boolean`,
			default: `false`,
			description: `The legend is a button and the body can close.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `true`,
			description: `The body is showing. A press flips it when toggleable is on and disabled is off.`,
			off: [
				{
					when: {
						toggleable: [false],
					},
					reason: `Only while the legend toggles.`,
				},
			],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The legend button does not toggle.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Glyph while open. With iconCollapsed, the two swap. Omit both for a rotating chevron.`,
			off: [
				{
					when: {
						toggleable: [false],
					},
					reason: `Only while the legend toggles.`,
				},
			],
		},
		{
			name: `iconCollapsed`,
			type: `string`,
			default: `''`,
			description: `Glyph while closed. Used with icon.`,
			off: [
				{
					when: {
						toggleable: [false],
					},
					reason: `Only while the legend toggles.`,
				},
			],
		},
		{
			name: `legendAlign`,
			type: `string`,
			default: `'start'`,
			description: `Where the legend sits on the top border. Anything else is start.`,
			values: [
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `toggleAlign`,
			type: `string`,
			default: `''`,
			description: `Where the control sits. Empty keeps it with the legend, after the text. Anything else uses the legend's place.`,
			values: [
				``,
				`start`,
				`center`,
				`end`,
			],
			off: [
				{
					when: {
						toggleable: [false],
					},
					reason: `Only while the legend toggles.`,
				},
			],
		},
	],
	slots: [
		{
			name: `default`,
			description: `The body. Hidden while a toggleable fieldset is closed.`,
		},
	],
	cssVars: [
		{
			name: `--fieldset-border-width`,
			default: `var(--border-width, 1px)`,
			description: `Stroke of the frame.`,
		},
		{
			name: `--fieldset-padding-inline`,
			default: `1rem`,
			description: `Inline padding inside the frame.`,
		},
		{
			name: `--fieldset-padding-block-end`,
			default: `0.85rem`,
			description: `Padding under the body.`,
		},
		{
			name: `--fieldset-legend-inset`,
			default: `0.35rem`,
			description: `How far the legend sits in from the frame's inline edge.`,
		},
		{
			name: `--fieldset-legend-padding`,
			default: `0.4rem`,
			description: `Padding around the legend text.`,
		},
		{
			name: `--fieldset-legend-offset`,
			default: `calc(var(--fieldset-border-width) + var(--fieldset-padding-inline) + var(--fieldset-legend-inset))`,
			description: `Distance from the frame edge to the legend. Set the three pieces, or set this directly.`,
		},
		{
			name: `--fieldset-body-gap`,
			default: `0.35rem`,
			description: `Room between the legend and the body.`,
		},
		{
			name: `--fieldset-fill`,
			default: `var(--background-panel)`,
			description: `Fill of the frame and of the legend chip that cuts the border.`,
		},
		{
			name: `--fieldset-chip-size`,
			default: `calc(1rem + 2 * var(--fieldset-legend-padding))`,
			description: `Box of a control parked on the border away from the legend.`,
		},
	],
	events: [
		{
			name: `fieldset:toggle`,
			data: {
				open: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Toggle`,
			body: `A toggleable fieldset looks like a static one: the legend straddles the top border and the line runs on both sides of it. The legend holds the button. Its hit area runs the frame's full width over the legend's row and down to the body, and covers the whole frame while closed, so a press anywhere on the top band toggles; hovering the band washes the legend. A control parked away from the legend (toggleAlign other than legendAlign) sits on the border too, as far from its edge as a legend there would be, on a chip of the frame's fill that cuts the line. It stays inside the button.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `8efbc44680423111df6f746538247d0ac59ba0a9e4314a7b0c1ffc057e6752e6`,
			'index.css': `8de9c593c2f9f94696f86e3f2897d3607811e08895f87d057e1c3a3603301348`,
			'index.js': `47ab6cbeb34258f3a4e961f343fa4324b057da7e89f407cea16533858d9b7519`,
			'manifest.js': `6cd9c84be9f21ea936751de6b1fe30a2bc0a47fd66cddc4f9ed39f2c7adc2954`,
		},
	},
};
export default manifest;
