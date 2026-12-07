/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `hero-movie`,
	tag: `ui-hero-movie`,
	className: `UIHeroMovie`,
	dirName: `hero-movie`,
	version: `1.0.0`,
	description: `ui-hero-movie — ui-hero-section preset for a film's page: a 2/3 poster beside the title, and Play, Trailer, the heart and the watched toggle.`,
	category: `base>media>titles`,
	tags: [
		`hero`,
		`movie`,
		`film`,
		`poster`,
		`trailer`,
		`key-art`,
		`detail-page`,
	],
	examples: [
		{
			title: `Film`,
			html: `<ui-hero-movie
  .state.eyebrow=\${'Film'}
  .state.heading=\${'Orbit Nine'}
  .state.text=\${'A house cat in a borrowed cape crosses nine orbits.'}
  .state.art=\${this.state.poster}
  .state.facts=\${this.state.facts}
  .state.favorite=\${this.state.favorite}
  @hero-section:play=\${this.handlePlay}
  @hero-section:trailer=\${this.handleTrailer}
  @hero-section:favorite=\${this.handleFavorite}>
  <ui-badge slot="badges" .state.label=\${'4K'}></ui-badge>
</ui-hero-movie>`,
			js: `// hero-section:play and hero-section:trailer carry no fields. The parent starts playback.
// hero-section:favorite detail.data is favorite. The parent writes the flag.
static state = {
  poster: '/images/orbit-nine.jpg',
  favorite: false,
  playing: '',
  facts: [
    {
      id: 'year',
      label: '2026',
    },
    {
      id: 'time',
      label: '1h 48m',
    },
  ],
};
handlePlay() {
  this.state.playing = 'film';
}
handleTrailer() {
  this.state.playing = 'trailer';
}
handleFavorite(domEvent) {
  this.state.favorite = domEvent.detail.data.favorite;
}`,
		},
		{
			title: `A backdrop set`,
			html: `<ui-hero-movie
  .state.heading=\${'Orbit Nine'}
  .state.art=\${this.state.poster}
  .state.backdrops=\${this.state.stills}></ui-hero-movie>`,
			js: `static state = {
  poster: '/images/orbit-nine.jpg',
  stills: [
    '/images/orbit-nine-launch.jpg',
    '/images/orbit-nine-landing.jpg',
  ],
};`,
		},
	],
	attributes: [
		{
			name: `artRatio`,
			type: `string`,
			default: `'2/3'`,
			description: `A poster.`,
		},
		{
			name: `trailerLabel`,
			type: `string`,
			default: `'Trailer'`,
			description: `The second button, led by a clapperboard. It fires hero-section:trailer. Empty hides it.`,
		},
	],
	slots: [
		{
			name: `art`,
			description: `Art in place of the poster, at its own size: a logo. Inherited from ui-hero-section.`,
		},
		{
			name: `badges`,
			description: `Format marks under the facts: 4K, HDR, 5.1. Inherited from ui-hero-section.`,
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
			body: `ui-hero-movie is ui-hero-section with static state only. The class has no methods. It sets a 2/3 poster and a Trailer button beside Play, the heart and the watched toggle. Every other key, slot, css variable and event is ui-hero-section's: art is the poster, backgroundImage or backdrops the key art, facts the year, length and rating. The events keep the hero-section: prefix, so one handler serves every hero on a page. ui-hero-show sets the same keys today and names a series instead.`,
		},
	],
	related: [
		`ui-hero-section`,
		`ui-hero-show`,
		`ui-poster`,
		`ui-media-row`,
	],
	author: `Universal Web`,
	date: `2026-10-19`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `320ba423201e34aa3e36da23373877c6d71f3e55599b69cc757d47c932439c79`,
			'index.js': `676c9ee4886b4ba22dd1baba9a629ae029a2b45729f9212dc760d14c8655dfd3`,
			'manifest.js': `a5becdc6a004e5ba59285a6ce9a7f0b82b1db2c0f451ac5e528fd8d411d21f9f`,
		},
	},
};
export default manifest;
