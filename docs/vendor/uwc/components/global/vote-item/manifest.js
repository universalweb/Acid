/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `vote-item`,
	tag: `ui-vote-item`,
	className: `UIVoteItem`,
	dirName: `vote-item`,
	version: `1.1.1`,
	description: `One row of a vote tally: a label, a description, and an upvote. The tally holds this row.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-vote-tally
  .state.heading=\${'Next'}
  .state.items=\${this.state.rows}></ui-vote-tally>`,
			js: `// The tally holds each row. An upvote emits vote-tally:toggle with id. The tally writes voted and votes and emits nothing.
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
      votes: 9,
    },
  ],
};`,
		},
		{
			title: `Voted`,
			html: `<ui-vote-tally
  .state.items=\${this.state.rows}></ui-vote-tally>`,
			js: `// voted paints the upvote as pressed. The tally holds this row.
static state = {
  rows: [
    {
      id: 'wallet',
      label: 'Wallet',
      votes: 13,
      voted: true,
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The row id. The upvote event carries it. The tally uses it to find the row.`,
			sample: `ship`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The row title.`,
			sample: `Ship the map`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A line under the title. Empty leaves it out.`,
			sample: `The public map`,
		},
		{
			name: `votes`,
			type: `number`,
			default: `0`,
			description: `The count. The tally writes it. The row rolls shownVotes toward it.`,
			sample: 12,
		},
		{
			name: `shownVotes`,
			type: `number`,
			default: `0`,
			description: `Written while the count rolls, from votes. A page does not bind it.`,
			derived: true,
		},
		{
			name: `voted`,
			type: `boolean`,
			default: `false`,
			description: `The upvote is pressed, and says aria-pressed true or false from it. The tally writes it. The row does not.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--vote-border`,
			default: `var(--border-light-color)`,
			description: `Border of the row.`,
		},
		{
			name: `--vote-bg`,
			default: `var(--background-panel)`,
			description: `Fill of the row.`,
		},
	],
	events: [
		{
			name: `vote-tally:toggle`,
			data: {
				id: `string`,
			},
		},
	],
	sections: [
		{
			title: `Upvote`,
			body: `The upvote is a house ui-button: an outline face, the chevron over the count, muted at rest, and voted takes the primary tone, pressed, the accent's rim and ink over a wash of it.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `291ce0c176974c98fe5e8efc20b9c8d85115399c7a667681fec6e52c36364bc8`,
			'index.css': `0d720939829710020714d17d3959cf2f371648f0f80360a98f9025901f198019`,
			'index.js': `fc06b85756833c2f2130377d84e581a044adb831e4ccf9092dffcaa051341f2b`,
			'manifest.js': `66437d77205ec987e4136bccbe591befb0bf86b9945a0ee318c262d606de4ea6`,
		},
	},
};
export default manifest;
