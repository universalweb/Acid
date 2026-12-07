/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `sort-button`,
	tag: `ui-sort-button`,
	className: `UISortButton`,
	dirName: `sort-button`,
	version: `1.0.2`,
	description: `ui-sort-button — A column title that asks for a sort: a press names its column and the next direction, and whatever owns the rows sorts them. The arrow shows on hover and while sorted, up for ascending and down for descending. The button never changes its own state, and its owner passes sorted and direction back. In a header cell, the cell lends its padding through the CSS variables; out of a cell, set them yourself.`,
	category: `base>data>collections>tables`,
	tags: [
		`sort`,
		`column`,
		`header`,
		`order`,
	],
	examples: [
		{
			title: `Sort bar`,
			html: `<div data-direction="row" data-wrap data-gap="xs" data-align="center" @sort-button:change=\${this.handleSort}>
  <ui-text .state.variant=\${'caption'} .state.tone=\${'muted'}>Sort by</ui-text>
  <ui-sort-button .state.label=\${'Service'} .state.value=\${'label'} .state.sorted=\${this.state.sortKey === 'label'} .state.direction=\${this.state.sortDirection}></ui-sort-button>
  <ui-sort-button .state.label=\${'Requests'} .state.value=\${'requests'} .state.sorted=\${this.state.sortKey === 'requests'} .state.direction=\${this.state.sortDirection}></ui-sort-button>
  <ui-sort-button .state.label=\${'Deployed'} .state.value=\${'deployed'} .state.sorted=\${this.state.sortKey === 'deployed'} .state.direction=\${this.state.sortDirection}></ui-sort-button>
</div>
<ui-text .state.variant=\${'caption'}>\${this.state.order}</ui-text>`,
			js: `// sort-button:change detail.data is value and the next direction.
static state = {
  sortKey: 'label',
  sortDirection: 'asc',
  services: [
    {
      label: 'api-gateway',
      requests: 184200,
      deployed: '2026-11-10T08:12',
    },
    {
      label: 'auth',
      requests: 96350,
      deployed: '2026-11-09T22:40',
    },
  ],
  order: 'api-gateway · auth',
};
handleSort(domEvent) {
  const data = domEvent.detail.data;
  const services = sortRows(this.state.services, data.value, data.direction);
  const labels = [];
  const serviceCount = services.length;
  for (let index = 0; index < serviceCount; index += 1) {
    labels.push(services[index].label);
  }
  this.assignState({
    sortKey: data.value,
    sortDirection: data.direction,
    order: labels.join(' · '),
  });
}`,
		},
	],
	attributes: [
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The column title.`,
			sample: `Service`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The column key a press names.`,
			sample: `label`,
		},
		{
			name: `sorted`,
			type: `boolean`,
			default: `false`,
			description: `The rows are sorted by this column. The owner sets it. A press does not.`,
		},
		{
			name: `direction`,
			type: `string`,
			default: `'asc'`,
			description: `The arrow points up for ascending and down for descending. Empty and any other word are asc. A press reports the other direction when the column is sorted, and asc on any other.`,
			values: [`asc`, `desc`],
		},
		{
			name: `align`,
			type: `string`,
			default: `'start'`,
			description: `end keeps the words on the end edge and puts the arrow before them. Empty and any other word are start.`,
			values: [`start`, `end`],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--sort-button-padding-block`,
			default: `0`,
			description: `Block padding. 0 until the cell or the row sets it. A header cell lends its own padding through this. Outside a cell, set it yourself.`,
		},
		{
			name: `--sort-button-padding-inline`,
			default: `0`,
			description: `Inline padding. 0 until the cell or the row sets it. A header cell lends its own padding through this. Outside a cell, set it yourself.`,
		},
		{
			name: `--sort-button-radius`,
			default: `0`,
			description: `Corner radius of the press. 0 until the cell or the row sets it, so a hover wash never hugs the text.`,
		},
	],
	events: [
		{
			name: `sort-button:change`,
			data: {
				value: `string`,
				direction: `string`,
			},
		},
	],
	sections: [],
	related: [
		`ui-table`,
		`ui-tree-table`,
		`ui-statistic-table`,
		`ui-collection`,
	],
	author: `Thomas Marchi`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `8ec41f10c3ba5b133fc67b6197e555c6bea21618fda58eacb5c751ec2a956e66`,
			'index.css': `e603d5e4003f1c27e8b0d911b269c07e6b3b3e3112b07fdde102020de6550e44`,
			'index.js': `c077a31fecd662bb5a00ea7cf6a6e1cc3e14b1bf4c1adfd16fa38bb4c8d0c808`,
			'manifest.js': `ba8ec40da9e7e3cb361de0900536e0d99398c69893a2bc29497a67576788cab8`,
		},
	},
};
export default manifest;
