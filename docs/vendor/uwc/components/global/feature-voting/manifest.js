/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `feature-voting`,
	tag: `ui-feature-voting`,
	className: `UIFeatureVoting`,
	dirName: `feature-voting`,
	version: `1.0.3`,
	description: `A feature vote list. Each row shows a description and an upvote, and the list ranks the rows by their counts.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-feature-voting
  .state.heading=\${'Next'}
  .state.items=\${this.state.rows}></ui-feature-voting>`,
			js: `// An upvote toggles voted and votes on that row. The tally handles it and emits nothing.
static state = {
  rows: [
    {
      id: 'wallet',
      label: 'Wallet',
      description: 'Send and hold.',
      votes: 12,
    },
    {
      id: 'stake',
      label: 'Staking',
      description: 'Lock a balance.',
      votes: 9,
    },
  ],
};`,
		},
		{
			title: `Ascending`,
			html: `<ui-feature-voting
  .state.heading=\${'Next'}
  .state.sortBy=\${'asc'}
  .state.items=\${this.state.rows}></ui-feature-voting>`,
			js: `// Changing sortBy after connect does not reorder. The first items bind uses it. none keeps the given order.
static state = {
  rows: [
    {
      id: 'wallet',
      label: 'Wallet',
      votes: 12,
    },
    {
      id: 'stake',
      label: 'Staking',
      votes: 9,
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Rows. Each is { id, label, description?, votes?, voted? }. An upvote writes voted and votes on that object. The row writes shownVotes while the count rolls.`,
			sample: [
				{
					id: `wallet`,
					label: `Wallet`,
					votes: 12,
				},
				{
					id: `stake`,
					label: `Staking`,
					votes: 9,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The row. A vote matches on it.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The row words.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line.`,
				},
				{
					name: `votes`,
					type: `number`,
					optional: true,
					description: `The count. A vote adds or removes one.`,
				},
				{
					name: `voted`,
					type: `boolean`,
					optional: true,
					description: `True when the reader has voted on this row. A vote writes it.`,
				},
				{
					name: `shownVotes`,
					type: `number`,
					optional: true,
					description: `The count on screen while it rolls toward votes. The row writes it.`,
				},
			],
		},
		{
			name: `sortBy`,
			type: `string`,
			default: `'desc'`,
			description: `desc orders high votes first, asc the other way. none keeps the given order and hides the sort control. Any other word orders high votes first. A press writes asc or desc, never none.`,
			values: [
				`desc`,
				`asc`,
				`none`,
			],
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Title above the rows. Empty hides it, and the sort control with it.`,
			sample: `Next`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'feature'`,
			description: `feature is the roomier layout. default is the tighter list. Any other word is default.`,
			values: [`default`, `feature`],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f2a1e437ca6f7d360b3d38f213f99d2b1dfa80a9a3a777f340f31cad8fe79da6`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `642045059c57745ea21441a77ef06bcdb74b0b19510873b0f56d988778ae9187`,
			'manifest.js': `e9d768997a5401dcbd7cfc4712800cf4ba01ac06ba4fe6f4b15d918b8a649ce3`,
		},
	},
};
export default manifest;
