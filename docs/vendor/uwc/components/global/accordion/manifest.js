/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `accordion`,
	tag: `ui-accordion`,
	className: `UIAccordion`,
	dirName: `accordion`,
	version: `1.1.1`,
	description: `ui-accordion — ui-collapsible in card chrome: a bordered panel with a padded row. It has the same keys, the same slots (the default body, and heading, start, end and trigger for the row) and the same group. summary is another name for the heading key. A press sends accordion:toggle { open }.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-accordion .state.summary=\${'What is UWC?'} .state.group=\${'faq'}>
    <p>Body content goes in the default slot.</p>
  </ui-accordion>`,
			js: `  import { UIAccordion } from './index.js';
  const card = new UIAccordion({ summary: 'What is UWC?', group: 'faq' });
  card.addEventListener('accordion:toggle', (domEvent) => {
    console.log(domEvent.detail.data.open);
  });
  document.body.append(card);`,
		},
		{
			title: `Slotted row`,
			html: `  <ui-accordion .state.group=\${'faq'}>
    <ui-icon slot="start" .state.name=\${'shield'} .state.size=\${'sm'}></ui-icon>
    <span slot="heading">Is my data <em>encrypted</em>?</span>
    <ui-badge slot="end" .state.label=\${'Security'} .state.size=\${'sm'}></ui-badge>
    <p>Body content goes in the default slot.</p>
  </ui-accordion>`,
			js: `  import { UIAccordion } from './index.js';
  const card = new UIAccordion({ group: 'faq' });
  const words = document.createElement('span');
  words.slot = 'heading';
  words.textContent = 'Is my data encrypted?';
  card.append(words, 'Body content.');
  document.body.append(card);`,
		},
	],
	attributes: [
		{
			name: `summary`,
			type: `string`,
			default: `''`,
			description: `The row's words: another name for heading. Writing it writes heading. A node slotted into heading is shown instead.`,
			sample: `What is UWC?`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The accordion writes it from summary. A page sets summary. A node slotted into heading is shown instead.`,
			derived: true,
		},
	],
	slots: [
		{
			name: `(default)`,
			description: `The body, shown while open.`,
		},
		{
			name: `heading`,
			description: `The row's words, in place of the summary or heading key. Kept to one line and cut with an ellipsis.`,
		},
		{
			name: `start`,
			description: `Before the heading, in place of the icon glyph: an avatar, a status dot, a thumbnail.`,
		},
		{
			name: `end`,
			description: `After the heading and the count badge, before the chevron: a badge, a status, a time.`,
		},
		{
			name: `trigger`,
			description: `The whole row, chevron included. While it is filled the other row slots and the summary, icon and count keys are not drawn.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `accordion:toggle`,
		},
		{
			name: `collapsible:group-open`,
		},
	],
	sections: [
		{
			title: `Row and group`,
			body: `The class extends UICollapsible and adds only the card: a border, a panel fill, a padded row in the display font and a padded body. The row, its slots and the disclosure are ui-collapsible's, so its notes apply here: row content is for reading, not pressing. Opening a grouped accordion sends collapsible:group-open { group }, the same bus ui-collapsible uses, so a group may mix the two.`,
		},
		{
			title: `Notes`,
			body: `The row's slot is heading on both components. summary is a state key only: a node with slot="summary" is assigned to no slot and is not shown. REJECTED: a summary slot beside heading (two names for one slot); an accordion container that owns its rows (group already makes separate rows one-open, and each row stays a plain element the page can place).`,
		},
	],
	related: [`ui-collapsible`, `ui-panel`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `3d15ec2d87762352eb674a38e2f757f92dc88b4827f878aaade8da16110be453`,
			'index.css': `0c6e202daec91477849eaa4fa43106f377b4f7797523bc22b931fad39679b756`,
			'index.js': `f692408c99d262912c0f5ac3b512f892f7b78706f130b13f997fdca036943195`,
			'manifest.js': `1c4b4faf1d0f881ce4d897256fda5c5fee510954a14aea77a83010665158e682`,
		},
	},
};
export default manifest;
