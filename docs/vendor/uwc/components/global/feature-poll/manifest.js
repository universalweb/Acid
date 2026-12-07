/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `feature-poll`,
	tag: `ui-feature-poll`,
	className: `UIFeaturePoll`,
	dirName: `feature-poll`,
	version: `1.0.4`,
	description: `A feature poll with a description on each choice and a Cast vote button. A vote locks the choices and shows the tally.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-feature-poll
  .state.question=\${'Which should we build first?'}
  .state.items=\${this.state.choices}
  @poll:vote=\${this.handleVote}></ui-feature-poll>`,
			js: `// poll:vote detail.data is totalVotes.
static state = {
  choices: [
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
  total: 0,
};
handleVote(domEvent) {
  this.state.total = domEvent.detail.data.totalVotes;
}`,
		},
		{
			title: `Several`,
			html: `<ui-feature-poll
  .state.question=\${'What should the next release include?'}
  .state.multiple=\${true}
  .state.items=\${this.state.choices}
  @poll:vote=\${this.handleVote}></ui-feature-poll>`,
			js: `// poll:vote detail.data is totalVotes.
static state = {
  choices: [
    {
      id: 'studio',
      label: 'Theme studio',
      votes: 4,
    },
    {
      id: 'vault',
      label: 'Shared vault',
      votes: 7,
    },
  ],
  total: 0,
};
handleVote(domEvent) {
  this.state.total = domEvent.detail.data.totalVotes;
}`,
		},
	],
	attributes: [
		{
			name: `question`,
			type: `string`,
			default: `''`,
			description: `The line above the choices. Empty hides it.`,
			sample: `Which day works?`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Choices. Each is { id, label, description?, votes? }. Vote writes selected, votes, percentage, and revealed onto those objects.`,
			sample: [
				{
					id: `mon`,
					label: `Monday`,
				},
				{
					id: `tue`,
					label: `Tuesday`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The choice. A pick matches on it.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words on the choice.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line under the label.`,
				},
				{
					name: `votes`,
					type: `number`,
					optional: true,
					description: `The tally before a pick. A pick adds one to the choice that is selected.`,
				},
				{
					name: `selected`,
					type: `boolean`,
					optional: true,
					description: `A pick writes it. True is the choice that was picked.`,
				},
				{
					name: `percentage`,
					type: `number`,
					optional: true,
					description: `A pick writes it. The choice share of the total, from 0 to 100.`,
				},
				{
					name: `revealed`,
					type: `boolean`,
					optional: true,
					description: `A pick writes it. True shows the tally.`,
				},
			],
		},
		{
			name: `multiple`,
			type: `boolean`,
			default: `false`,
			description: `Off is one choice. On toggles each choice, and Vote tallies every choice that is on.`,
		},
		{
			name: `instant`,
			type: `boolean`,
			default: `false`,
			description: `A single choice locks on the pick and hides the Vote button. Off, this preset shows Cast vote.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'feature'`,
			description: `The poll variant this preset is. The class sets feature, which uses the looser gap.`,
			values: [`feature`],
		},
		{
			name: `locked`,
			type: `boolean`,
			default: `false`,
			description: `The choices no longer toggle. Vote sets this.`,
		},
		{
			name: `showResults`,
			type: `boolean`,
			default: `false`,
			description: `The tally is showing. Vote sets this.`,
		},
		{
			name: `hasSelection`,
			type: `boolean`,
			default: `false`,
			description: `Written from the picked choices. The button stays disabled until a choice is on. A page does not bind it.`,
			derived: true,
		},
		{
			name: `totalVotes`,
			type: `number`,
			default: `0`,
			description: `The tally after Vote. The event carries the same number.`,
		},
		{
			name: `buttonText`,
			type: `string`,
			default: `'Cast vote'`,
			description: `The button label before the poll locks.`,
		},
		{
			name: `votedLabel`,
			type: `string`,
			default: `'Voted ✓'`,
			description: `The button label after the poll locks.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--poll-indicator-radius`,
			default: `50%`,
			description: `Corner of the choice mark. Several choices use a small radius instead.`,
		},
	],
	events: [
		{
			name: `poll:vote`,
			data: {
				totalVotes: `number`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f171059a5e680a7d49752622c1cb3d5d2044aad5b59b5c9737f2ba64abfa9125`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `2e4912a7839593d5be48a50d20ff49de7b89e4d5034a56d341468b292e7805ee`,
			'manifest.js': `3d160d30c966ae5a4616cf55032832ce3941c43f6f79c38328d3f818c924d141`,
		},
	},
};
export default manifest;
