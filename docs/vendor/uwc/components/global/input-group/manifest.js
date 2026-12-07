/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `input-group`,
	tag: `ui-input-group`,
	className: `UIInputGroup`,
	dirName: `input-group`,
	version: `1.3.2`,
	description: `ui-input-group — A field with addons before or after it, such as a protocol, a unit or a menu that picks a currency. Slots: leading, default (control), trailing. One continuous field surface; unused addons collapse (no phantom gap). A side holds any number of ui-input-addon parts, each words, an icon or a menu that pads itself, so its cell drops the padding a bare span gets, and a menu in the group is the field's height at every size. A button in a side joins the field: it fills its cell to the group's edge with no corner or rim of its own, as a search button does.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-input-group>
  <span slot="leading">https://</span>
  <ui-input
    .state.value=\${this.state.host}
    .state.placeholder=\${'example.com'}
    @input:input=\${this.handleHost}></ui-input>
</ui-input-group>`,
			js: `// input:input detail.data is value.
static state = {
  host: '',
};
handleHost(domEvent) {
  this.state.host = domEvent.detail.data.value;
}`,
		},
		{
			title: `A trailing addon`,
			html: `<ui-input-group>
  <ui-input
    .state.value=\${this.state.host}
    .state.placeholder=\${'example'}
    @input:input=\${this.handleHost}></ui-input>
  <span slot="trailing">.io</span>
</ui-input-group>`,
			js: `// input:input detail.data is value.
static state = {
  host: '',
};
handleHost(domEvent) {
  this.state.host = domEvent.detail.data.value;
}`,
		},
		{
			title: `A joined search button`,
			html: `<ui-input-group>
  <ui-input
    .state.value=\${this.state.query}
    .state.type=\${'search'}
    .state.placeholder=\${'Search models'}
    @input:input=\${this.handleQuery}></ui-input>
  <ui-button slot="trailing"
    .state.text=\${'Search'}
    .state.leadicon=\${'search'}
    .state.variant=\${'solid'}
    .state.tone=\${'accent'}
    @button:click=\${this.handleSearch}></ui-button>
</ui-input-group>`,
			js: `// input:input detail.data is value. The button joins the field's end.
static state = {
  query: '',
};
handleQuery(domEvent) {
  this.state.query = domEvent.detail.data.value;
}
handleSearch() {
  this.search(this.state.query);
}`,
		},
		{
			title: `Menus on both sides`,
			html: `<ui-input-group>
  <ui-input-addon slot="leading"
    .state.items=\${this.state.protocols}
    .state.value=\${this.state.protocol}
    .state.aria.label=\${'Protocol'}
    @input-addon:change=\${this.handleProtocol}></ui-input-addon>
  <ui-input
    .state.value=\${this.state.host}
    .state.placeholder=\${'example'}
    @input:input=\${this.handleHost}></ui-input>
  <ui-input-addon slot="trailing"
    .state.items=\${this.state.domains}
    .state.value=\${this.state.domain}
    .state.aria.label=\${'Domain'}
    @input-addon:change=\${this.handleDomain}></ui-input-addon>
</ui-input-group>`,
			js: `// input-addon:change detail.data is { value, item }. input:input detail.data is value.
static state = {
  host: '',
  protocol: 'https',
  protocols: [
    {
      label: 'https://',
      value: 'https',
    },
    {
      label: 'http://',
      value: 'http',
    },
  ],
  domain: 'com',
  domains: [
    {
      label: '.com',
      value: 'com',
    },
    {
      label: '.io',
      value: 'io',
    },
  ],
};
handleProtocol(domEvent) {
  this.state.protocol = domEvent.detail.data.value;
}
handleHost(domEvent) {
  this.state.host = domEvent.detail.data.value;
}
handleDomain(domEvent) {
  this.state.domain = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg. The field inside follows it. Any other word is drawn at md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'default'`,
			description: `default is the resting stroke. error marks it. Any other word is default.`,
			values: [`default`, `error`],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Dims the group, and a disabled group emits no input-group:submit.`,
		},
		{
			name: `action`,
			type: `string`,
			default: `''`,
			description: `The URL the group's parameters are for. input-group:submit joins them to it as href. Empty leaves href to the parameters alone.`,
		},
	],
	slots: [
		{
			name: `leading`,
			description: `Addons before the control: any number of ui-input-addon parts, a ui-button that joins the field and keeps the outer end (data-leading-button), or any element such as a span. An empty slot collapses.`,
		},
		{
			name: `default`,
			description: `The control, usually one field. Give it the group's size.`,
		},
		{
			name: `trailing`,
			description: `Addons after the control: any number of ui-input-addon parts, a ui-button that joins the field and keeps the outer end (data-trailing-button), or any element such as a span. An empty slot collapses.`,
		},
	],
	cssVars: [
		{
			name: `--input-group-addon-padding-inline`,
			default: `0.7rem`,
			description: `Inline room of an addon. A bare span gets it from its cell; a ui-input-addon pads its words and its menu with it.`,
		},
	],
	events: [
		{
			name: `input-group:submit`,
			data: {
				value: `string`,
				params: `URLSearchParams`,
				href: `string`,
			},
		},
	],
	methods: [
		{
			name: `params`,
			returns: `URLSearchParams`,
			description: `Every named part's entries, in the order the parts sit: leading side, field, then trailing side.`,
		},
		{
			name: `href`,
			returns: `string`,
			description: `action with the parameters after it, joined by ? or &. With no action, ? and the parameters. With no parameters, action alone.`,
		},
		{
			name: `submit`,
			returns: `void`,
			description: `Emit input-group:submit. A disabled group emits nothing.`,
		},
	],
	sections: [
		{
			title: `One value`,
			body: `Each slotted part that is a form control with a name adds its own entries, so the group reads as one set of URL parameters. A part with a set adds one entry per value, and an unnamed or empty part adds none. A form that holds the group submits the same entries. A press on a button slotted into a side, or Enter in the field, emits input-group:submit with value (the query string), params and href. The button's own click still fires. Enter on an addon's menu stays with the menu.`,
		},
	],
	related: [
		`ui-input-addon`,
		`ui-input`,
		`ui-field`,
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `ab7d194f5b7e27e44e420307e19a21adc3312c596473cc56d847f88e1b7c3b4c`,
			'index.css': `4825e347fecf5b13f6aeb813319811a3dcc45787924b1c3cc903dcc0f04b1858`,
			'index.js': `8c4a03d4430e57033ef5eba52c877e83d49d2634f56603a78d0a0b13aa1ccdc7`,
			'manifest.js': `77625ec13488c267b49baf3db15c13cdde696df1547fe3eeaf41a2d0b5bf41b6`,
		},
	},
};
export default manifest;
