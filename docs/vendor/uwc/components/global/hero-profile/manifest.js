/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `hero-profile`,
	tag: `ui-hero-profile`,
	className: `UIHeroProfile`,
	dirName: `hero-profile`,
	version: `1.0.2`,
	description: `ui-hero-profile — ui-hero-section preset for a person's page: a rounded portrait, or the initials when there is no photo, and no play, favorite or watched buttons. The portrait is 4/5 at the lg step, and the initials come from the heading, framed in the portrait's place.`,
	category: `base>media>titles`,
	tags: [
		`hero`,
		`profile`,
		`person`,
		`portrait`,
		`avatar`,
		`bio`,
		`header`,
		`detail-page`,
	],
	examples: [
		{
			title: `A person`,
			html: `<ui-hero-profile
  .state.eyebrow=\${'@ada'}
  .state.heading=\${'Ada Lovelace'}
  .state.text=\${'Analyst of the Analytical Engine. Wrote the first program.'}
  .state.art=\${this.state.portrait}
  .state.facts=\${this.state.facts}>
  <ui-badge slot="badges" .state.label=\${'Admin'} .state.tone=\${'info'}></ui-badge>
  <div data-direction="row" data-gap="sm">
    <ui-button .state.text=\${'Edit'} .state.variant=\${'outline'}></ui-button>
  </div>
</ui-hero-profile>`,
			js: `static state = {
  portrait: '/images/robot-frien.jpg',
  facts: [
    {
      id: 'joined',
      label: 'Joined March 2020',
    },
  ],
};`,
		},
		{
			title: `Photo and backdrop galleries`,
			html: `<ui-hero-profile
  .state.eyebrow=\${'@ada'}
  .state.heading=\${'Ada Lovelace'}
  .state.artGallery=\${this.state.photos}
  .state.backdrops=\${this.state.banners}></ui-hero-profile>`,
			js: `static state = {
  photos: [
    {
      src: '/images/ada-engine.jpg',
      alt: 'Ada at the engine',
    },
    {
      src: '/images/ada-garden.jpg',
      alt: 'Ada in the garden',
    },
  ],
  banners: [
    '/images/banner-orbit.jpg',
    '/images/banner-dawn.jpg',
  ],
};`,
		},
		{
			title: `No photo`,
			html: `<ui-hero-profile
  .state.eyebrow=\${'@alan'}
  .state.heading=\${'Alan Turing'}></ui-hero-profile>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `artRatio`,
			type: `string`,
			default: `'4/5'`,
			description: `A portrait. 1/1 makes the photo a rounded square.`,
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
			description: `The lg step, so the photo leads the page. Any other word is md.`,
		},
		{
			name: `artFallback`,
			type: `string`,
			default: `'initials'`,
			description: `With no photo and no gallery, the heading's initials fill the photo's place, framed like a photo.`,
		},
		{
			name: `playLabel`,
			type: `string`,
			default: `''`,
			description: `No play button. A label turns it on and it fires hero-section:play.`,
		},
		{
			name: `favoriteLabel`,
			type: `string`,
			default: `''`,
			description: `No heart. A label turns it on and it fires hero-section:favorite.`,
		},
		{
			name: `watchedLabel`,
			type: `string`,
			default: `''`,
			description: `No watched toggle. A label turns it on and it fires hero-section:watched.`,
		},
	],
	slots: [
		{
			name: `art`,
			description: `Art in place of the photo, at its own size. Inherited from ui-hero-section.`,
		},
		{
			name: `badges`,
			description: `Marks under the facts: a role, a status. Inherited from ui-hero-section.`,
		},
		{
			name: `default`,
			description: `The page's own actions under the bio: Edit, Follow, Share. Inherited from ui-hero-section.`,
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
			body: `ui-hero-profile is ui-hero-section with static state only. The class has no methods. It sets a 4/5 portrait at the lg step, initials as the fallback, and no play, favorite or watched button, so with no buttons the actions row takes no room. Every other key, slot, css variable and event is ui-hero-section's: eyebrow is the handle, heading the name, text the bio, art the photo, artGallery a set of photos, backgroundImage or backdrops the banner, facts the joined date and the counts. The events keep the hero-section: prefix, and a profile fires one only when the page gives that button a label.`,
		},
	],
	related: [
		`ui-hero-section`,
		`ui-avatar`,
		`ui-gallery`,
		`ui-credit`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4f29a0a70c1e63c8292d80ec8b2e1122d8ac9fb495d6c8ced3daadc28df835ee`,
			'index.js': `119a0aa52d169d2f6aedebfc7931ecd8cb84f34a537f8b9c64285b995caeeca0`,
			'manifest.js': `c517d749e9c55b8975c4eed046daec36bf59de2d44f2c5b4ecc808ee01585a9b`,
		},
	},
};
export default manifest;
