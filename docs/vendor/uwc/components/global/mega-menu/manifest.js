/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `mega-menu`,
	tag: `ui-mega-menu`,
	className: `UIMegaMenu`,
	dirName: `mega-menu`,
	version: `1.0.0`,
	description: `A site nav strip whose one panel opens across the window, flush under the bar it sits in. Each item's groups are columns of links, and a hover on another trigger slides the next panel in. In a ui-app-bar the columns start where the bar's regions do. A preset of ui-nav-section.`,
	examples: [
		{
			title: `In an app bar`,
			html: `<ui-app-bar .state.contentWidth=\${'measure'}>
  <ui-text slot="start" .state.variant=\${'h5'}>Atlas</ui-text>
  <ui-mega-menu slot="center"
    .state.items=\${this.state.items}
    @nav-section:select=\${this.handleSelect}></ui-mega-menu>
</ui-app-bar>`,
			js: `// nav-section:select detail.data is id, item, index, href.
static state = {
  picked: '',
  items: [
    {
      id: 'industry',
      label: 'By industry',
      groups: [
        {
          id: 'retail',
          label: 'Retail',
          items: [
            {
              id: 'list-growth',
              label: 'Email list growth',
              href: '/retail/list-growth',
            },
            {
              id: 'sms',
              label: 'SMS marketing',
              href: '/retail/sms',
            },
          ],
        },
        {
          id: 'publishers',
          label: 'Publishers',
          items: [
            {
              id: 'audiences',
              label: 'Audience intelligence',
              href: '/publishers/audiences',
            },
          ],
        },
      ],
    },
    {
      id: 'pricing',
      label: 'Pricing',
      href: '/pricing',
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.href;
}`,
		},
	],
	attributes: [
		{
			name: `panelWidth`,
			type: `string`,
			default: `'full'`,
			description: `full spans the window, flush under the bar. bar spans the ui-app-bar the strip sits in, and strip spans the strip. auto is ui-nav-section's dropdown under its trigger. Every other key is ui-nav-section's.`,
		},
		{
			name: `collapseBelow`,
			type: `string`,
			default: `'md'`,
			description: `Under this width bucket the strip folds into a menu button that opens the same links in a ui-sidebar. md folds it under 768px, on a phone. '' never folds.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `nav-section:open`,
			data: {
				id: `string`,
				index: `number`,
			},
		},
		{
			name: `nav-section:close`,
			data: {
				id: `string`,
				index: `number`,
			},
		},
		{
			name: `nav-section:select`,
			data: {
				id: `string`,
				item: `object`,
				index: `number`,
				href: `string`,
			},
		},
	],
	sections: [
		{
			title: `Preset`,
			body: `This class is ui-nav-section with static state only: panelWidth full and collapseBelow md. It keeps every key, slot and event, and the events keep the nav-section: prefix. An item with groups opens a panel of columns: each group is a ui-nav-group column, its label an overline heading over its links. Below collapseBelow the strip folds into a menu button, and each column becomes a group in the sidebar. Author: Thomas Marchi.`,
		},
	],
	related: [
		`ui-nav-section`,
		`ui-app-bar`,
		`ui-nav-group`,
		`ui-section`,
	],
	author: `Universal Web`,
	date: `2026-11-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `a096627ba25fee85695a988d7eec8947757bbb9314a9447136d1537410bbd429`,
			'index.js': `4bdd77905639c612537610e08149605892a3efca94625eb054d4da3a09e1d498`,
			'manifest.js': `9cbf4eabe5a41a54123bc2a08cdfa62184f12062777e07067306c2d53cfc0751`,
		},
	},
};
export default manifest;
