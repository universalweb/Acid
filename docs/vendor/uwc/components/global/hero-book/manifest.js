/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `hero-book`,
	tag: `ui-hero-book`,
	className: `UIHeroBook`,
	dirName: `hero-book`,
	version: `1.0.0`,
	description: `ui-hero-book — ui-hero-section preset for a book's page: a 2/3 cover, Read led by an open book, the heart, and a Finished toggle.`,
	category: `base>media>titles`,
	tags: [
		`hero`,
		`book`,
		`cover`,
		`reading`,
		`author`,
		`library`,
		`detail-page`,
	],
	examples: [
		{
			title: `Book`,
			html: `<ui-hero-book
  .state.eyebrow=\${'Novel'}
  .state.heading=\${'The Long Orbit'}
  .state.text=\${'A navigator counts the stars she has left.'}
  .state.art=\${this.state.cover}
  .state.facts=\${this.state.facts}
  .state.watched=\${this.state.finished}
  @hero-section:play=\${this.handleRead}
  @hero-section:watched=\${this.handleFinished}></ui-hero-book>`,
			js: `// hero-section:play carries no fields. The parent opens the reader.
// hero-section:watched detail.data is watched, here finished. The parent writes the flag.
static state = {
  cover: '/images/long-orbit.jpg',
  finished: false,
  reading: false,
  facts: [
    {
      id: 'author',
      label: 'Katherine Johnson',
    },
    {
      id: 'pages',
      label: '312 pages',
    },
  ],
};
handleRead() {
  this.state.reading = true;
}
handleFinished(domEvent) {
  this.state.finished = domEvent.detail.data.watched;
}`,
		},
		{
			title: `An audiobook`,
			html: `<ui-hero-book
  .state.eyebrow=\${'Audiobook'}
  .state.heading=\${'The Long Orbit'}
  .state.art=\${this.state.cover}
  .state.playLabel=\${'Listen'}
  .state.playIcon=\${'headphones'}></ui-hero-book>`,
			js: `static state = {
  cover: '/images/long-orbit.jpg',
};`,
		},
	],
	attributes: [
		{
			name: `artRatio`,
			type: `string`,
			default: `'2/3'`,
			description: `A book cover.`,
		},
		{
			name: `playLabel`,
			type: `string`,
			default: `'Read'`,
			description: `The primary button. It fires hero-section:play. Listen for an audiobook.`,
		},
		{
			name: `playIcon`,
			type: `string`,
			default: `'book-open'`,
			description: `The open book that leads Read. headphones for an audiobook.`,
		},
		{
			name: `watchedLabel`,
			type: `string`,
			default: `'Finished'`,
			description: `The watched toggle reads Finished. It fires hero-section:watched { watched }.`,
		},
	],
	slots: [
		{
			name: `art`,
			description: `Art in place of the cover, at its own size. Inherited from ui-hero-section.`,
		},
		{
			name: `badges`,
			description: `Marks under the facts: a format, an edition. Inherited from ui-hero-section.`,
		},
		{
			name: `default`,
			description: `A detail row under the actions: the author's ui-credit. Inherited from ui-hero-section.`,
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
			body: `ui-hero-book is ui-hero-section with static state only. The class has no methods. It sets a 2/3 cover, Read led by an open book, and a watched toggle that reads Finished, beside the heart. Read fires hero-section:play and Finished fires hero-section:watched { watched }, so a page that also lists films handles a book with the same handlers. Every other key, slot, css variable and event is ui-hero-section's.`,
		},
	],
	related: [
		`ui-hero-section`,
		`ui-poster`,
		`ui-rating`,
	],
	author: `Universal Web`,
	date: `2026-10-19`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `03af1b4ea904c14751552ba8a6d55fb3bb67135f032da4e4a84b9cc65a640071`,
			'index.js': `76ec864a0fa478270a48e512b780ecac00e768358053e299381d35481a0374d3`,
			'manifest.js': `13836ec7590a724a6932404ca223227403d97ecd6c37c7586c6bf312b2dd1e89`,
		},
	},
};
export default manifest;
