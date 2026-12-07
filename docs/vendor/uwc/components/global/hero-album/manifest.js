/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `hero-album`,
	tag: `ui-hero-album`,
	className: `UIHeroAlbum`,
	dirName: `hero-album`,
	version: `1.0.2`,
	description: `ui-hero-album — ui-hero-section preset for an album's page: a square cover, Play and the heart, and no watched toggle. The cover is 1/1 at the lg step.`,
	category: `base>media>titles`,
	tags: [
		`hero`,
		`album`,
		`music`,
		`cover`,
		`artist`,
		`tracks`,
		`detail-page`,
	],
	examples: [
		{
			title: `Album`,
			html: `<ui-hero-album
  .state.eyebrow=\${'Album'}
  .state.heading=\${'Low Gravity'}
  .state.art=\${this.state.cover}
  .state.facts=\${this.state.facts}
  .state.favorite=\${this.state.favorite}
  @hero-section:play=\${this.handlePlay}
  @hero-section:favorite=\${this.handleFavorite}>
  <ui-badge slot="badges" .state.label=\${'Lossless'}></ui-badge>
</ui-hero-album>`,
			js: `// hero-section:play carries no fields. The parent starts the first track.
// hero-section:favorite detail.data is favorite. The parent writes the flag.
static state = {
  cover: '/images/low-gravity.jpg',
  favorite: false,
  playing: false,
  facts: [
    {
      id: 'artist',
      label: 'The Helmets',
    },
    {
      id: 'tracks',
      label: '11 tracks',
    },
  ],
};
handlePlay() {
  this.state.playing = true;
}
handleFavorite(domEvent) {
  this.state.favorite = domEvent.detail.data.favorite;
}`,
		},
	],
	attributes: [
		{
			name: `artRatio`,
			type: `string`,
			default: `'1/1'`,
			description: `A square cover.`,
		},
		{
			name: `artSize`,
			type: `string`,
			default: `'lg'`,
			values: [
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
			description: `The lg step, so the cover gets the room a poster gets from its height. Any other word is md.`,
		},
		{
			name: `watchedLabel`,
			type: `string`,
			default: `''`,
			description: `No watched toggle: an album is played and kept. A label turns it on and it fires hero-section:watched.`,
		},
	],
	slots: [
		{
			name: `art`,
			description: `Art in place of the cover, at its own size. Inherited from ui-hero-section.`,
		},
		{
			name: `badges`,
			description: `Marks under the facts: Lossless, Explicit. Inherited from ui-hero-section.`,
		},
		{
			name: `default`,
			description: `A detail row under the actions: the label or the producer. Inherited from ui-hero-section.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `hero-section:play`,
		},
		{
			name: `hero-section:trailer`,
		},
		{
			name: `hero-section:favorite`,
		},
		{
			name: `hero-section:watched`,
		},
	],
	sections: [
		{
			title: `Preset`,
			body: `ui-hero-album is ui-hero-section with static state only. The class has no methods. It sets a square cover at the lg step and leaves the watched toggle out, so Play and the heart are the actions. On a page with a ui-audio-player the player is the play control: set playLabel to '' and hide the player's artwork, so the cover is shown once. Every other key, slot, css variable and event is ui-hero-section's. The events keep the hero-section: prefix.`,
		},
	],
	related: [
		`ui-hero-section`,
		`ui-audio-player`,
		`ui-media-row`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `c4e1558f581718eb226381fcfd627e9de98c281fcc3719d659e6e714ad25cffc`,
			'index.js': `5a7c444bcc5d8474885e6a0be51afc35999a6ee8a4bc7ed5894fbb3abe086682`,
			'manifest.js': `555d5d64a52974aaf2f4e1a51b7c29f59f7f6275be717ee815bbfc94b6569217`,
		},
	},
};
export default manifest;
