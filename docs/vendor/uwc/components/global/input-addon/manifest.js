/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `input-addon`,
	tag: `ui-input-addon`,
	className: `UIInputAddon`,
	dirName: `input-addon`,
	version: `1.1.2`,
	description: `ui-input-addon — One side of an input group: fixed words, an icon, or a menu that picks what the field means, such as a currency. With items it is a menu that picks one value or a set; with none it is the words and the icon, so one addon swaps between the two by its state alone. It pads itself in every face, its menu fills the group's height with no corner or frost of its own, and a pick never changes its width.`,
	examples: [
		{
			title: `A currency menu`,
			html: `<ui-input-group>
  <ui-input
    .state.value=\${this.state.amount}
    .state.placeholder=\${'0.00'}
    .state.inputmode=\${'decimal'}
    .state.aria.label=\${'Amount'}
    @input:input=\${this.handleAmount}></ui-input>
  <ui-input-addon slot="trailing"
    .state.items=\${this.state.currencies}
    .state.value=\${this.state.currency}
    .state.aria.label=\${'Currency'}
    @input-addon:change=\${this.handleCurrency}></ui-input-addon>
</ui-input-group>`,
			js: `// input:input detail.data is value. input-addon:change detail.data is { value, item }.
static state = {
  amount: '',
  currency: 'usd',
  currencies: [
    {
      label: 'USD',
      value: 'usd',
      icon: 'dollar-sign',
    },
    {
      label: 'EUR',
      value: 'eur',
      icon: 'euro',
    },
  ],
};
handleAmount(domEvent) {
  this.state.amount = domEvent.detail.data.value;
}
handleCurrency(domEvent) {
  this.state.currency = domEvent.detail.data.value;
}`,
		},
		{
			title: `Words and an icon`,
			html: `<ui-input-group>
  <ui-input-addon slot="leading" .state.icon=\${'globe'} .state.text=\${'https://'}></ui-input-addon>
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
	],
	attributes: [
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `The words of an addon with no items, such as https:// or VIAT.`,
			sample: `https://`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A lucide glyph before the words of an addon with no items. Alone, it is the whole addon. With items it is the menu's own icon.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The menu's rows, { label, value, icon?, description? }. A list with rows makes the addon a menu; an empty list makes it the words and the icon again.`,
			sample: [
				{
					label: `USD`,
					value: `usd`,
				},
				{
					label: `EUR`,
					value: `eur`,
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The row words.`,
				},
				{
					name: `value`,
					type: `string`,
					description: `The picked value.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph before the words.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The picked row's value while selection is single. A pick writes it, so a parent that binds it gets the same value back.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `'Select…'`,
			description: `The menu's words while no row is picked.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Turns the menu off, and a form takes nothing from a disabled addon. Words and an icon look the same either way.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{ label: '' }`,
			description: `aria.label names the menu for a screen reader, such as Currency; the picked label follows it in the name.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The menu name. The picked label follows it.`,
				},
			],
		},
		{
			name: `selection`,
			type: `string`,
			default: `'single'`,
			values: [`single`, `multiple`],
			description: `single picks one value. multiple toggles a set of values. Anything else is single.`,
		},
		{
			name: `values`,
			type: `array`,
			default: `[]`,
			description: `The set a multiple addon holds. A pick writes it.`,
		},
		{
			name: `iconFace`,
			type: `boolean`,
			default: `false`,
			description: `Draws the menu as an icon button, with the pick count on a badge for a set. The addon is then as wide as that button, and a pointer over it brightens the glyph with no wash behind it.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A named addon submits its pick, or one entry per value of its set, to a form that holds it, and ui-input-group reads the same entries as its parameters.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an addon with nothing picked.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `input-addon:change`,
			data: {
				value: `string`,
				item: `object`,
				values: `string[]`,
				items: `object[]`,
			},
		},
	],
	sections: [
		{
			title: `In a group`,
			body: `Put addons in the leading or trailing slot of ui-input-group, any number on either side or both. Each draws a rule on its field side. The group drops its own cell padding for an addon, because the addon pads itself with the group's --input-group-addon-padding-inline, and the group's --menu-trigger-hit makes the menu the field's height at every size. A leading menu opens from its start edge and a trailing one from its end edge.`,
		},
		{
			title: `Form value`,
			body: `The addon is a form control. value is its model while selection is single, and values while it is multiple. input-addon:change carries { value, item } for a single pick and { values, items } for a set.`,
		},
	],
	related: [
		`ui-input-group`,
		`ui-menu`,
		`ui-input`,
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6ac072c3b60652c4fd5d0f153581a45c7a76df29e7a0712dd16cae7c4fd8f38d`,
			'index.css': `797cb81f4adce0af190ec8d6508c4d9b18fbfc174a73c61b65324ed401dd43dd`,
			'index.js': `75ec4c9e3aa1d2bb5b524f583bb8827e7832d598a10467bfb4815a170b57c4ec`,
			'manifest.js': `95c19d9cb9a710726591bc3b96e997aa199c5b02c7fb4953206b72444cd0db17`,
		},
	},
};
export default manifest;
