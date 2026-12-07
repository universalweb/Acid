/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `review-section`,
	tag: `ui-review-section`,
	className: `UIReviewSection`,
	dirName: `review-section`,
	version: `1.1.4`,
	description: `ui-review-section — what readers thought of a work: the average score and how the stars fall, beside the written reviews. An empty review text hides that block.`,
	category: `library>sections`,
	tags: [
		`reviews`,
		`ratings`,
		`stars`,
		`critics`,
		`score`,
		`library`,
		`media`,
	],
	examples: [
		{
			title: `Reviews`,
			html: `<ui-review-section .state.reviews=\${this.state.reviews}></ui-review-section>`,
			js: `static state = {
  reviews: [
    {
      id: 'grace',
      name: 'Grace Hopper',
      date: '12 Mar 2026',
      rating: 5,
      text: 'Two seasons in and the toll still stings.',
      src: '/images/grace.jpg',
    },
    {
      id: 'alan',
      name: 'Alan Turing',
      date: '2 Feb 2026',
      rating: 3.5,
      text: 'A slow first season. It earns its ending.',
    },
  ],
};`,
		},
		{
			title: `A score over every reader`,
			html: `<ui-review-section
  .state.distribution=\${this.state.scores}
  .state.reviews=\${this.state.reviews}
  .state.limit=\${2}
  .state.actionLabel=\${'See all'}
  @review-section:more=\${this.handleMore}></ui-review-section>`,
			js: `// review-section:more detail.data is href, '' when actionHref is empty.
static state = {
  // Readers per score, 5 stars down to 1.
  scores: [
    212,
    96,
    31,
    9,
    4,
  ],
  reviews: [
    {
      id: 'grace',
      name: 'Grace Hopper',
      date: '12 Mar 2026',
      rating: 5,
      text: 'Two seasons in and the toll still stings.',
    },
  ],
  allReviews: false,
};
handleMore() {
  this.state.allReviews = true;
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `'Reviews'`,
			description: `The section's title. With no heading, caption or action the head takes no room.`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `A muted line beside the heading: a source, a date range.`,
		},
		{
			name: `reviews`,
			type: `Array<object>`,
			default: `[]`,
			description: `{ id, name, date?, rating, text, src? }. rating is a score from 0 to max, halves allowed; 0 or none leaves the review's medallion out. date is shown as given. src is the reviewer's photo; without one the face is their initials.`,
			sample: [
				{
					id: `grace`,
					name: `Grace Hopper`,
					date: `12 Mar 2026`,
					rating: 5,
					text: `Two seasons in and the toll still stings.`,
					src: `/images/uwc-cats.jpg`,
				},
				{
					id: `alan`,
					name: `Alan Turing`,
					date: `2 Feb 2026`,
					rating: 3.5,
					text: `A slow first season. It earns its ending.`,
				},
				{
					id: `ada`,
					name: `Ada Lovelace`,
					date: `28 Jan 2026`,
					rating: 4.5,
					text: `The cape is the cleverest prop on television.`,
					src: `/images/robot-frien.jpg`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Review id. Empty keeps its place.`,
				},
				{
					name: `name`,
					type: `string`,
					description: `The reviewer.`,
				},
				{
					name: `date`,
					type: `string`,
					optional: true,
					description: `Shown as given.`,
				},
				{
					name: `rating`,
					type: `number`,
					description: `Score from 0 to max. 0 leaves the medallion out.`,
				},
				{
					name: `text`,
					type: `string`,
					description: `The review.`,
				},
				{
					name: `src`,
					type: `string`,
					optional: true,
					description: `Reviewer picture. Empty keeps initials.`,
				},
			],
		},
		{
			name: `distribution`,
			type: `Array<number>`,
			default: `[]`,
			description: `How many readers gave each score, from max stars down to one. Empty counts the reviews, each score rounded to whole stars. Pass it when the score covers more readers than the reviews shown.`,
		},
		{
			name: `max`,
			type: `number`,
			default: `5`,
			description: `The top of the scale, 1 to 10. It sets the stars, the medallions and the number of bars.`,
		},
		{
			name: `limit`,
			type: `number`,
			default: `0`,
			description: `How many reviews show, the first ones in reviews. 0 shows every one.`,
		},
		{
			name: `showDistribution`,
			type: `boolean`,
			default: `true`,
			description: `The bars beside the score. false keeps the score alone.`,
		},
		{
			name: `actionLabel`,
			type: `string`,
			default: `''`,
			description: `A link button at the end of the head: See all, Write a review. Empty leaves it out. A press fires review-section:more.`,
		},
		{
			name: `actionHref`,
			type: `string`,
			default: `''`,
			description: `Where the head's link goes. Empty keeps it a button for the page to handle.`,
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'No reviews yet.'`,
			description: `Shown while there is neither a score nor a review.`,
		},
		{
			name: `hoverBorder`,
			type: `boolean`,
			default: `false`,
			description: `Each review card's border takes the theme's hover colour while the pointer is over it or focus is inside it (ui-card hoverBorder).`,
		},
		{
			name: `average`,
			type: `number`,
			default: `0`,
			description: `The mean score to one decimal, written by the section. A page reads it and does not bind it.`,
			derived: true,
		},
		{
			name: `count`,
			type: `number`,
			default: `0`,
			description: `How many readers the score covers, written by the section.`,
			derived: true,
		},
		{
			name: `bars`,
			type: `Array<object>`,
			default: `[]`,
			description: `The distribution as ui-bar-list items, written by the section.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `Bar id, stars-N.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The star count as words.`,
				},
				{
					name: `value`,
					type: `number`,
					description: `How many readers gave that score.`,
				},
			],
		},
		{
			name: `rows`,
			type: `Array<object>`,
			default: `[]`,
			description: `The shown reviews as plain rows, written by the section.`,
			derived: true,
			fields: [
				{
					name: `key`,
					type: `string|number`,
					description: `Row key. The review id, or its place.`,
				},
				{
					name: `id`,
					type: `string`,
					description: `Review id.`,
				},
				{
					name: `name`,
					type: `string`,
					description: `The reviewer.`,
				},
				{
					name: `date`,
					type: `string`,
					description: `Shown as given.`,
				},
				{
					name: `src`,
					type: `string`,
					description: `Reviewer picture.`,
				},
				{
					name: `text`,
					type: `string`,
					description: `The review.`,
				},
				{
					name: `rating`,
					type: `number`,
					description: `Score, clamped to max.`,
				},
				{
					name: `max`,
					type: `number`,
					description: `The top of the scale.`,
				},
				{
					name: `unrated`,
					type: `boolean`,
					description: `True when the score is 0.`,
				},
				{
					name: `hoverBorder`,
					type: `boolean`,
					description: `The card rings on hover.`,
				},
			],
		},
	],
	slots: [
		{
			name: `actions`,
			description: `Controls at the end of the head, before the link: a sort menu, a Write a review button.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `review-section:more`,
			data: {
				href: `string`,
			},
		},
	],
	sections: [
		{
			title: `The score`,
			body: `The summary is the average in large type, its stars and how many ratings it covers, beside ui-bar-list bars of how the stars fall, five down to one. Every figure comes from distribution when it is given, so a work rated by hundreds shows that score over the few reviews on the page; otherwise from the reviews themselves. The summary sits beside the bars when the column has room and over them when it does not, so the same section reads in a page's main column and in an aside.`,
		},
		{
			title: `The reviews`,
			body: `Each review is a ui-card: a ui-credit byline with the date, the score in a ui-rating medallion and the words under them. The cards fill a grid whose columns are at least 18rem, one column in an aside and more in a wide column. limit keeps the first reviews; the head's action leads to the rest.`,
		},
	],
	related: [
		`ui-rating`,
		`ui-bar-list`,
		`ui-card`,
		`ui-credit`,
		`ui-section-header`,
		`ui-episode-section`,
		`ui-track-section`,
		`ui-comment-section`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5320724d9c20759d11cea110d3b0c371bd2b92f0e5785d1cc881d138bb5bc225`,
			'index.css': `cb099d6bb467555f1ac481638dcdbe1f7fab6a4343ffd148e89b883b219b90ee`,
			'index.js': `13171ed88744ab2ad0e52edc0e19cddf8a5c74b591197bade51563aecb3b567d`,
			'manifest.js': `1a646d59d2c68e7b5f77c9aaf9372afcf22a882a9f64424fb1acefd77807b700`,
		},
	},
};
export default manifest;
