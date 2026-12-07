/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `hero-episode`,
	tag: `ui-hero-episode`,
	className: `UIHeroEpisode`,
	dirName: `hero-episode`,
	version: `1.0.2`,
	description: `ui-hero-episode — ui-hero-section preset for an episode's page: a wide 16/9 still, Play and the watched toggle, and no heart (the series keeps the favorite). The still is at the xl step.`,
	category: `base>media>titles`,
	tags: [
		`hero`,
		`episode`,
		`still`,
		`series`,
		`tv`,
		`resume`,
		`detail-page`,
	],
	examples: [
		{
			title: `Episode`,
			html: `<ui-hero-episode
  .state.eyebrow=\${'Coin Runners · S2 E4'}
  .state.heading=\${'The Borrowed Cape'}
  .state.art=\${this.state.still}
  .state.playLabel=\${'Resume'}
  .state.watched=\${this.state.watched}
  @hero-section:play=\${this.handlePlay}
  @hero-section:watched=\${this.handleWatched}></ui-hero-episode>`,
			js: `// hero-section:play carries no fields. The parent starts playback.
// hero-section:watched detail.data is watched. The parent writes the flag.
static state = {
  still: '/images/borrowed-cape.jpg',
  watched: false,
  playing: false,
};
handlePlay() {
  this.state.playing = true;
}
handleWatched(domEvent) {
  this.state.watched = domEvent.detail.data.watched;
}`,
		},
	],
	attributes: [
		{
			name: `artRatio`,
			type: `string`,
			default: `'16/9'`,
			description: `A wide still from the episode.`,
		},
		{
			name: `artSize`,
			type: `string`,
			default: `'xl'`,
			values: [
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
			description: `The xl step: the width a poster gets from its height. Stacked on a narrow screen the still spans the column. Any other word is md.`,
		},
		{
			name: `favoriteLabel`,
			type: `string`,
			default: `''`,
			description: `No heart: the series keeps the favorite. A label turns it on and it fires hero-section:favorite.`,
		},
	],
	slots: [
		{
			name: `art`,
			description: `Art in place of the still, at its own size. Inherited from ui-hero-section.`,
		},
		{
			name: `badges`,
			description: `Marks under the facts: 4K, New. Inherited from ui-hero-section.`,
		},
		{
			name: `default`,
			description: `A detail row under the actions: the director's ui-credit. Inherited from ui-hero-section.`,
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
			body: `ui-hero-episode is ui-hero-section with static state only. The class has no methods. It sets a 16/9 still at the xl step and leaves the heart out, so Play and the watched toggle are the actions. The eyebrow names the show and the episode. Every other key, slot, css variable and event is ui-hero-section's. The events keep the hero-section: prefix.`,
		},
	],
	related: [
		`ui-hero-section`,
		`ui-hero-show`,
		`ui-media-row`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `c37a145b684fa4812ee2419bfcc4aedef7397fcf57d29b091fd3febc7894d34f`,
			'index.js': `a18aad138a1b6a40f3c46ac9adc0d336b3362f3088b520f829c3fb750c8a8dc8`,
			'manifest.js': `e22cfb29c7c3993010b507d2f92299c7712d957285f4967654a359517279b0df`,
		},
	},
};
export default manifest;
