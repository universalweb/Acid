/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `media-row`,
	tag: `ui-media-row`,
	className: `UIMediaRow`,
	dirName: `media-row`,
	version: `1.0.4`,
	description: `ui-media-row — one episode or one track. It renders ui-item, so the hover, the selected fill and the link are the house row. A track leads with its number, which gives way to play under a pointer. An episode leads with a 16/9 still that carries the watch progress. The badge and the duration trail.`,
	examples: [
		{
			title: `Tracks and an episode`,
			html: `<ui-media-row
  .state.index=\${'01'}
  .state.heading=\${'Launch Window'}
  .state.subheading=\${'The Helmets'}
  .state.duration=\${'3:12'}
  @media-row:select=\${this.handleSelect}></ui-media-row>
<ui-media-row
  .state.src=\${this.state.still}
  .state.heading=\${'The Borrowed Cape'}
  .state.subheading=\${'Season 2 · Episode 4'}
  .state.duration=\${'42m'}
  .state.badge=\${'4K'}
  .state.progress=\${60}
  .state.active=\${true}></ui-media-row>`,
			js: `// media-row:select detail.data is index.
static state = {
  still: '/images/cape.jpg',
  picked: '',
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.index;
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The title of the episode or track.`,
			sample: `The Borrowed Cape`,
		},
		{
			name: `subheading`,
			type: `string`,
			default: `''`,
			description: `The muted second line: the artist, or the season and episode.`,
			sample: `Coin Runners · S2 E4`,
		},
		{
			name: `duration`,
			type: `string`,
			default: `''`,
			description: `The length, as the caller words it: 3:12, 42m. It trails the row.`,
			sample: `42m`,
		},
		{
			name: `index`,
			type: `string`,
			default: `''`,
			description: `The number that leads a track. A row with a src shows the still instead.`,
		},
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `A still, shown at 16/9 in place of the number.`,
			sample: `/images/robot-frien.jpg`,
		},
		{
			name: `progress`,
			type: `number`,
			default: `0`,
			description: `0 to 100. On an episode it runs along the foot of the still, and on a track under the copy. 0 leaves it out.`,
			sample: 60,
		},
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `The row that is playing. It is the selected row of its list, and a track shows that in place of its number.`,
		},
		{
			name: `badge`,
			type: `string`,
			default: `''`,
			description: `A small mark before the duration: 4K, E.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `Makes the row a real link. A row with an href does not emit media-row:select. Only a safe href is used.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `media-row:select`,
		},
	],
	sections: [
		{
			title: `The row`,
			body: `ui-item is the row: the lead is its media slot, the title and the second line are its heading and description, and the badge and the duration are its actions. active is the item's current, so the playing row takes the house selected fill. media-row:select carries { index } when a row with no href is pressed, by pointer or by Enter and Space. The owner writes active.`,
		},
		{
			title: `Lists`,
			body: `Rows stack in a column with the 2xs gap. Seasons and discs are ui-tabs above the rows. The host is the size container, so the still scales with the row and a narrow list keeps its copy.`,
		},
		{
			title: `Notes`,
			body: `Under a pointer a still shows a play mark and eases up by 5%, and the number swaps for the play glyph. Neither moves the row. REJECTED: a hand-rolled button or anchor as the row (ui-item is the one default row); folding this into ui-list-item, which is a mark and a label; ui-aspect-ratio around the still.`,
		},
	],
	related: [
		`ui-item`,
		`ui-image`,
		`ui-progress-bar`,
		`ui-badge`,
		`ui-hero-section`,
		`ui-tabs`,
		`ui-audio-player`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5b7236b9afcb7c93c3ccb6cf9da30a26a6df18d32ed8b6198fe9067ff0b29fc7`,
			'index.css': `b48ba210067812e6eae23c108ef14acac93f2fc9bb0fa76b834c54e7a3872c76`,
			'index.js': `d2deb816c7b7c87757cc131a8b6b336b8e2f3c90507c95fb87425bc91567089b`,
			'manifest.js': `858813790085d4bb989eb4d52018604ef5d08928a58e4218eba3ed65b91c0d79`,
		},
	},
};
export default manifest;
