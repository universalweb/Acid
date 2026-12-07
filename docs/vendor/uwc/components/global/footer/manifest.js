/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `footer`,
	tag: `ui-footer`,
	className: `UIFooter`,
	dirName: `footer`,
	version: `1.1.3`,
	description: `A footer landmark. The band is a ui-section. The inner column holds brand, columns and a bottom bar. Empty regions leave the column.`,
	examples: [
		{
			title: `Composed landmark`,
			html: `  <ui-footer>
    <ui-avatar slot="brand" .state.name=\${'UWC'}></ui-avatar>
    <ui-grid slot="columns" .state.columns=\${0} .state.minimumColumnWidth=\${'12rem'}>
      <ui-list variant=\${'plain'}></ui-list>
    </ui-grid>
    <ui-meta-list slot="bottom"></ui-meta-list>
  </ui-footer>`,
			js: `  import { UIFooter } from './index.js';
  const host = new UIFooter({
    gap: 'lg',
    sectionState: { tone: 'panel', padding: 'md' },
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `gap`,
			type: `string`,
			default: `'lg'`,
			description: `Block gap between brand, columns, and bottom: sm, md or lg. It sits on the inner column. Empty is lg. Any other word is lg.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `sectionState`,
			type: `object`,
			default: `{ tone: 'panel', padding: 'md' }`,
			description: `State of the ui-section band: tone, padding, contentWidth, contentAlign and the rest of a section. A page replaces the object to change the band.`,
			fields: [
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The band tone. The default is panel.`,
					values: [
						`transparent`,
						`neutral`,
						`subtle`,
						`panel`,
						`popup`,
						`inverse`,
						`success`,
						`warning`,
						`danger`,
						`info`,
						`accent`,
						`ink`,
					],
				},
				{
					name: `padding`,
					type: `string`,
					optional: true,
					description: `The band padding. The default is md.`,
					values: [
						`auto`,
						`none`,
						`xs`,
						`sm`,
						`md`,
						`lg`,
						`xl`,
					],
				},
				{
					name: `contentWidth`,
					type: `string`,
					optional: true,
					description: `How wide the content sits: auto, measure, fill, or full.`,
					values: [
						`auto`,
						`measure`,
						`fill`,
						`full`,
					],
				},
				{
					name: `contentAlign`,
					type: `string`,
					optional: true,
					description: `Where the content sits once the measure is narrower: start, center, or end.`,
					values: [
						`start`,
						`center`,
						`end`,
					],
				},
			],
		},
	],
	slots: [
		{
			name: `brand`,
			description: `Logo / identity. Recipe: ui-avatar or ui-image plus ui-text.`,
		},
		{
			name: `columns`,
			description: `Responsive column region. Recipe: ui-grid with columns:0 and min, then ui-text+ui-list or ui-item per column.`,
		},
		{
			name: `default`,
			description: `Falls through into the column region (same as columns).`,
		},
		{
			name: `bottom`,
			description: `Final bar. Recipe: ui-meta-list for copyright plus a row of ui-icon-button for social.`,
		},
	],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Band`,
			body: `The host is display contents. The band is a ui-section, part band, and the landmark is part inner. sectionState is that section's state, so contentWidth, contentAlign and tone are the section's. The inner column centres in the band. An empty brand, columns or bottom region is hidden, so its gap does not stack. Author: Thomas Marchi.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f0548fbe95f7632521a5e7c974acb973e78b6a2a933c42687f9964d1880aa409`,
			'index.css': `502886e1ee6ad04c9c6f2fdee0eb36689ba2db5a811b5ef8f9979826dc7b5ea7`,
			'index.js': `bba1d3a094b4628f79231ba78c3aa5d60911417ba937e5d0f72f05cf3ee25361`,
			'manifest.js': `3b168b45aae1bab1f3b49c23d1bfd05d9560519d0f9a9271f425015e7d7ed84d`,
		},
	},
};
export default manifest;
