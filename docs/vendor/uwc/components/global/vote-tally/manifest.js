/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `vote-tally`,
	tag: `ui-vote-tally`,
	className: `UIVoteTally`,
	dirName: `vote-tally`,
	version: `1.1.3`,
	description: `An upvote list. Each row shows a count, and the list ranks the rows.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-vote-tally
  .state.heading=\${'Next'}
  .state.items=\${this.state.rows}></ui-vote-tally>`,
			js: `// An upvote toggles voted and votes on that row. The tally emits nothing.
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
			html: `<ui-vote-tally
  .state.heading=\${'Next'}
  .state.sortBy=\${'asc'}
  .state.items=\${this.state.rows}></ui-vote-tally>`,
			js: `// The list opens ranked lowest first.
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
			description: `Rows. Each is { id, label, description?, votes?, voted? }. An upvote writes voted and votes on that object. A ranking change replaces the array. The parent's own array keeps its old order.`,
			sample: [
				{
					id: `a`,
					label: `Ship it`,
					votes: 12,
				},
				{
					id: `b`,
					label: `Wait`,
					votes: 4,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The row id. The upvote event carries it.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The row title.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A line under the title.`,
				},
				{
					name: `votes`,
					type: `number`,
					optional: true,
					description: `The count. The tally writes it.`,
				},
				{
					name: `voted`,
					type: `boolean`,
					optional: true,
					description: `The upvote is pressed. The tally writes it.`,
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
			description: `Title above the rows. Empty leaves it out, and the sort control with it.`,
			sample: `Next`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'default'`,
			description: `default is the tighter list. feature is the roomier layout. Any other word is default.`,
			values: [`default`, `feature`],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `Each row carries an independent upvote toggle and a live count; voting re-ranks the list. Two motions: • count-up — the row number rolls to its new value (rAF tween, eased). • FLIP reorder — when a vote changes the ranking, rows slide to their new seats (measure → keyed moveBefore relocates the nodes → invert → play).`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b0ae62662cd4983495336fdeba1e8ace5b707e492ca2b1c13c37fcc4598c7776`,
			'index.css': `f8226e339172c0b852a80859282cb2e4313b86a1147d6fdcf0d915e341a6650d`,
			'index.js': `216472fd78721aa5e47db575bf7559f87f2f05584c3a5106746b4e222fb07694`,
			'manifest.js': `ecc67e9ebcda206bd555efda65ecbab85fcf42d47ebcc94fff3f6be4d390aaed`,
		},
	},
};
export default manifest;
