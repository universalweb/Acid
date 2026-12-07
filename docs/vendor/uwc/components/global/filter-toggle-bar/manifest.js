/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `filter-toggle-bar`,
	tag: `ui-filter-toggle-bar`,
	className: `UIFilterToggleBar`,
	dirName: `filter-toggle-bar`,
	version: `1.1.1`,
	description: `ui-filter-toggle-bar — ui-filter-bar whose filters are toggle strips. A descriptor is a toggle unless it names another kind, and each strip shows its label beside it. A strip that does not fit its line moves to the next one instead of scrolling its options away. The value and the events are the bar's. It joins forms like ui-filter-bar.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-filter-toggle-bar
  .state.multiple=\${this.state.multiple}
  .state.selectAll=\${this.state.selectAll}
  .state.clearable=\${this.state.clearable}
  .state.showLabels=\${this.state.showLabels}
  .state.filters=\${this.state.filters}
  @filter-bar:change=\${this.handleFilters}></ui-filter-toggle-bar>`,
			js: `// filter-bar:change detail.data is value. A strip reports { values, match }.
static state = {
  multiple: true,
  selectAll: true,
  clearable: true,
  showLabels: true,
  filters: [
    {
      key: 'status',
      label: 'Status',
      value: [],
    },
  ],
};
handleFilters(domEvent) {
  this.state.value = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `multiple`,
			type: `boolean`,
			default: `true`,
			description: `A strip picks several values, reported as { values, match }. A descriptor that sets multiple keeps its own.`,
		},
		{
			name: `selectAll`,
			type: `boolean`,
			default: `true`,
			description: `The strip offers select all. A descriptor that sets selectAll keeps its own.`,
		},
		{
			name: `clearable`,
			type: `boolean`,
			default: `true`,
			description: `The strip offers clear. A descriptor that sets clearable keeps its own.`,
		},
		{
			name: `overflow`,
			type: `string`,
			default: `'auto'`,
			description: `How a strip handles options that pass its width: auto, scroll or wrap. Any other word is auto. A descriptor that sets overflow keeps its own.`,
			values: [
				`auto`,
				`scroll`,
				`wrap`,
			],
		},
		{
			name: `showLabels`,
			type: `boolean`,
			default: `true`,
			description: `Shows each strip's label beside it. Off, the label still names the strip. A descriptor's showLabel wins.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `filter-bar:change`,
			data: {
				value: `object`,
			},
		},
	],
	sections: [
		{
			title: `Strips`,
			body: `Each filter is a toggle strip unless its descriptor names another kind. The bar's multiple, selectAll, clearable, overflow and showLabels apply to every strip, and a key the descriptor sets wins. showLabels becomes the row's showLabel, an overline caption. A strip takes the width its label and options need, so one that does not fit the line moves to the next. A line narrower than one strip caps it, and only then does it scroll.`,
		},
	],
	related: [`ui-filter-bar`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `560e456c3f649c4fa55deb37f783987fa4f2858ef7219bee5c2c9bd37b646b20`,
			'index.css': `099bf5bc38444f19026e531792066bb5b2835c67174932c94e8e0934e65544df`,
			'index.js': `139e51598aafa18d27fc013958a8dbcabd8a7cacb42a5df6f8d38cc128e49263`,
			'manifest.js': `3f665ce331ee7fce664e1260d8637299c203ac6ad5d6d60f561e27186dfbf423`,
		},
	},
};
export default manifest;
