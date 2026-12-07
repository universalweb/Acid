/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `hero-game`,
	tag: `ui-hero-game`,
	className: `UIHeroGame`,
	dirName: `hero-game`,
	version: `1.0.0`,
	description: `ui-hero-game — ui-hero-section preset for a game's page: 3/4 box art, Play led by a gamepad, Trailer, the heart, and a Completed toggle.`,
	category: `base>media>titles`,
	tags: [
		`hero`,
		`game`,
		`video-game`,
		`box-art`,
		`trailer`,
		`key-art`,
		`detail-page`,
	],
	examples: [
		{
			title: `Game`,
			html: `<ui-hero-game
  .state.eyebrow=\${'Game'}
  .state.heading=\${'Toll Road'}
  .state.art=\${this.state.box}
  .state.backdrops=\${this.state.screens}
  .state.facts=\${this.state.facts}
  .state.watched=\${this.state.completed}
  @hero-section:play=\${this.handlePlay}
  @hero-section:watched=\${this.handleCompleted}>
  <ui-badge slot="badges" .state.label=\${'Co-op'}></ui-badge>
</ui-hero-game>`,
			js: `// hero-section:play carries no fields. The parent starts the game.
// hero-section:watched detail.data is watched, here completed. The parent writes the flag.
static state = {
  box: '/images/toll-road.jpg',
  screens: [
    '/images/toll-road-1.jpg',
    '/images/toll-road-2.jpg',
  ],
  completed: false,
  playing: false,
  facts: [
    {
      id: 'year',
      label: '2025',
    },
    {
      id: 'players',
      label: '1–4 players',
    },
  ],
};
handlePlay() {
  this.state.playing = true;
}
handleCompleted(domEvent) {
  this.state.completed = domEvent.detail.data.watched;
}`,
		},
	],
	attributes: [
		{
			name: `artRatio`,
			type: `string`,
			default: `'3/4'`,
			description: `Box art.`,
		},
		{
			name: `playIcon`,
			type: `string`,
			default: `'gamepad-2'`,
			description: `The gamepad that leads Play. playLabel stays Play; Install or Resume suit it too.`,
		},
		{
			name: `trailerLabel`,
			type: `string`,
			default: `'Trailer'`,
			description: `The second button, led by a clapperboard. It fires hero-section:trailer. Empty hides it.`,
		},
		{
			name: `watchedLabel`,
			type: `string`,
			default: `'Completed'`,
			description: `The watched toggle reads Completed. It fires hero-section:watched { watched }.`,
		},
	],
	slots: [
		{
			name: `art`,
			description: `Art in place of the box, at its own size: the game's logo. Inherited from ui-hero-section.`,
		},
		{
			name: `badges`,
			description: `Marks under the facts: Co-op, the platform, the age rating. Inherited from ui-hero-section.`,
		},
		{
			name: `default`,
			description: `A detail row under the actions: the studio's ui-credit. Inherited from ui-hero-section.`,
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
			body: `ui-hero-game is ui-hero-section with static state only. The class has no methods. It sets 3/4 box art, Play led by a gamepad, a Trailer button and a watched toggle that reads Completed, beside the heart. backdrops suits a game: screenshots dissolve one into the next behind the hero. Every other key, slot, css variable and event is ui-hero-section's. The events keep the hero-section: prefix.`,
		},
	],
	related: [
		`ui-hero-section`,
		`ui-gallery`,
		`ui-carousel`,
	],
	author: `Universal Web`,
	date: `2026-10-19`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `919b2a0b059157fc721b59270e3e5ce0db7fca5f18a3535bd3b3dc04946bdfde`,
			'index.js': `6b993389dc544137fa4e400bf74dbccf8bc814257ee5b36de6f4efd86e0e2a20`,
			'manifest.js': `47ae2a250e7461629d55d68491b9d8232463051e52cba41d961101153e681d25`,
		},
	},
};
export default manifest;
