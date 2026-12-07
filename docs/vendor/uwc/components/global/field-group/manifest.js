/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `field-group`,
	tag: `ui-field-group`,
	className: `UIFieldGroup`,
	dirName: `field-group`,
	version: `1.0.2`,
	description: `ui-field-group — A group of form fields, stacked by default. It takes an orientation and a gap. Same layout contract as ui-stack; defaults to a vertical form group. Pair with ui-divider between sections.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-field-group>
  <ui-field .state.label=\${'Name'}>
    <ui-input
      .state.value=\${this.state.name}
      @input:input=\${this.handleName}></ui-input>
  </ui-field>
  <ui-field .state.label=\${'Email'}>
    <ui-input
      .state.value=\${this.state.email}
      @input:input=\${this.handleEmail}></ui-input>
  </ui-field>
</ui-field-group>`,
			js: `// input:input detail.data is value.
// direction is on state and nothing reads it. orientation is the axis.
static state = {
  name: '',
  email: '',
};
handleName(domEvent) {
  this.state.name = domEvent.detail.data.value;
}
handleEmail(domEvent) {
  this.state.email = domEvent.detail.data.value;
}`,
		},
		{
			title: `Horizontal`,
			html: `<ui-field-group .state.orientation=\${'horizontal'}>
  <ui-input
    .state.value=\${this.state.given}
    .state.placeholder=\${'Given'}
    @input:input=\${this.handleGiven}></ui-input>
  <ui-input
    .state.value=\${this.state.family}
    .state.placeholder=\${'Family'}
    @input:input=\${this.handleFamily}></ui-input>
</ui-field-group>`,
			js: `// input:input detail.data is value.
static state = {
  given: '',
  family: '',
};
handleGiven(domEvent) {
  this.state.given = domEvent.detail.data.value;
}
handleFamily(domEvent) {
  this.state.family = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `orientation`,
			type: `string`,
			default: `'vertical'`,
			description: `vertical stacks the fields. horizontal puts them on one row. Anything else is vertical.`,
			values: [`vertical`, `horizontal`],
		},
		{
			name: `reverse`,
			type: `boolean`,
			default: `false`,
			description: `Flips the axis.`,
		},
		{
			name: `gap`,
			type: `string`,
			default: `'md'`,
			description: `Space between the fields.`,
			values: [
				`none`,
				`2xs`,
				`xs`,
				`sm`,
				`md`,
				`base`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `align`,
			type: `string`,
			default: `'stretch'`,
			description: `Cross-axis alignment of the fields.`,
			values: [
				`start`,
				`center`,
				`end`,
				`stretch`,
				`baseline`,
			],
		},
		{
			name: `justify`,
			type: `string`,
			default: `'start'`,
			description: `Main-axis alignment of the fields.`,
			values: [
				`start`,
				`center`,
				`end`,
				`between`,
				`around`,
				`evenly`,
				`stretch`,
				`normal`,
			],
		},
		{
			name: `wrap`,
			type: `boolean`,
			default: `false`,
			description: `A horizontal group wraps onto the next line.`,
		},
		{
			name: `inline`,
			type: `boolean`,
			default: `false`,
			description: `The group shrinks to its fields.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `The fields. A divider between them splits sections.`,
			sample: `<ui-field .state.label=\${'Name'}><ui-input .state.placeholder=\${'Name'}></ui-input></ui-field><ui-field .state.label=\${'Email'}><ui-input .state.placeholder=\${'Email'}></ui-input></ui-field>`,
		},
	],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `35dc176501044753759ccfa6d575bf3a0ac91fae9e298bd295741bfe93602cbd`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `5704eab496e7b1d257d52f853b5d243d116db268819c953e8ce71c1845f3e708`,
			'manifest.js': `da2bad213e51842ea61fba49a85a32d1c1e88709f8d84ed70743fd241f058976`,
		},
	},
};
export default manifest;
