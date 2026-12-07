/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `hero-show`,
	tag: `ui-hero-show`,
	className: `UIHeroShow`,
	dirName: `hero-show`,
	version: `1.0.0`,
	description: `ui-hero-show — ui-hero-section preset for a series' page: a 2/3 poster beside the title, and Play, Trailer, the heart and the watched toggle.`,
	category: `base>media>titles`,
	tags: [
		`hero`,
		`show`,
		`series`,
		`tv`,
		`poster`,
		`trailer`,
		`key-art`,
		`detail-page`,
	],
	examples: [
		{
			title: `Series`,
			html: `<ui-hero-show
  .state.eyebrow=\${'Series'}
  .state.heading=\${'Coin Runners'}
  .state.art=\${this.state.poster}
  .state.backgroundImage=\${this.state.keyArt}
  .state.facts=\${this.state.facts}
  .state.playLabel=\${'Resume S2 E4'}
  .state.watched=\${this.state.watched}
  @hero-section:watched=\${this.handleWatched}>
  <ui-credit .state.name=\${'Ada Lovelace'} .state.secondary=\${'Created by'}></ui-credit>
</ui-hero-show>`,
			js: `// hero-section:watched detail.data is watched. The parent writes the flag.
static state = {
  poster: '/images/coin-runners.jpg',
  keyArt: '/images/coin-runners-wide.jpg',
  watched: false,
  facts: [
    {
      id: 'seasons',
      label: '2 seasons',
    },
    {
      id: 'episodes',
      label: '16 episodes',
    },
  ],
};
handleWatched(domEvent) {
  this.state.watched = domEvent.detail.data.watched;
}`,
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
			description: `Art in place of the poster, at its own size: the show's logo. Inherited from ui-hero-section.`,
		},
		{
			name: `badges`,
			description: `Marks under the facts: New episode, 4K. Inherited from ui-hero-section.`,
		},
		{
			name: `default`,
			description: `A detail row under the actions: the creator's ui-credit. Inherited from ui-hero-section.`,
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
			body: `ui-hero-show is ui-hero-section with static state only. The class has no methods. It sets a 2/3 poster and a Trailer button beside Play, the heart and the watched toggle. playLabel names the next episode (Resume S2 E4), and the seasons, cast and reviews are sections of the page around the hero. Every other key, slot, css variable and event is ui-hero-section's. The events keep the hero-section: prefix. ui-hero-movie sets the same keys today and names a film instead; ui-hero-episode heads one episode's page.`,
		},
	],
	related: [
		`ui-hero-section`,
		`ui-hero-episode`,
		`ui-hero-movie`,
		`ui-media-row`,
		`ui-tabs`,
	],
	author: `Universal Web`,
	date: `2026-10-19`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d6865a7ccc2f24fd85b7bbb9e1e1c5d7d6ecbf6582a31cadf20d6fe7255c5af8`,
			'index.js': `a937a0c81232976b49ae9936e9becc2678a2282a65fad58839a617e02772e1d6`,
			'manifest.js': `27f5ce1fe449e277449dec31c146ba5a56be7054d7f3caafce36811b635bec01`,
		},
	},
};
export default manifest;
