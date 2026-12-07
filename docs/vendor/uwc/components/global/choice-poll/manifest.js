/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `choice-poll`,
	tag: `ui-choice-poll`,
	className: `UIChoicePoll`,
	dirName: `choice-poll`,
	version: `1.0.4`,
	description: `A single-choice poll that locks on the pick and shows the tally. There is no Vote button.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-choice-poll
  .state.question=\${'Which should we build first?'}
  .state.items=\${this.state.choices}
  @poll:vote=\${this.handleVote}></ui-choice-poll>`,
			js: `// poll:vote detail.data is totalVotes.
// A pick writes selected, votes, percentage, and revealed on the choice objects, then locks.
static state = {
  choices: [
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
  total: 0,
};
handleVote(domEvent) {
  this.state.total = domEvent.detail.data.totalVotes;
}`,
		},
		{
			title: `Results`,
			html: `<ui-choice-poll
  .state.question=\${'Which shipped?'}
  .state.locked=\${true}
  .state.showResults=\${true}
  .state.totalVotes=\${10}
  .state.items=\${this.state.choices}></ui-choice-poll>`,
			js: `static state = {
  choices: [
    {
      id: 'wallet',
      label: 'Wallet',
      votes: 6,
      percentage: 60,
      revealed: true,
    },
    {
      id: 'stake',
      label: 'Staking',
      votes: 4,
      percentage: 40,
      revealed: true,
    },
  ],
};`,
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
			description: `Choices. Each is { id, label, description?, votes? }. A pick writes selected, votes, percentage, and revealed onto those objects.`,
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
			description: `On toggles each choice. This preset is instant, so the Vote button stays hidden and a multi-choice pick does not lock or emit poll:vote.`,
		},
		{
			name: `instant`,
			type: `boolean`,
			default: `true`,
			description: `A single choice locks on the pick and hides the Vote button.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'default'`,
			description: `default uses the tighter gap. feature uses a looser gap. Any other word, including widget, uses the tighter gap.`,
			values: [`default`, `feature`],
		},
		{
			name: `locked`,
			type: `boolean`,
			default: `false`,
			description: `The choices no longer toggle. A single-choice pick sets this.`,
		},
		{
			name: `showResults`,
			type: `boolean`,
			default: `false`,
			description: `The tally is showing. A single-choice pick sets this.`,
		},
		{
			name: `hasSelection`,
			type: `boolean`,
			default: `false`,
			description: `Written from the picked choices. A page does not bind it.`,
			derived: true,
		},
		{
			name: `totalVotes`,
			type: `number`,
			default: `0`,
			description: `The tally after a pick. The event carries the same number.`,
		},
		{
			name: `buttonText`,
			type: `string`,
			default: `'Vote'`,
			description: `The button label before the poll locks. Hidden while instant is on.`,
		},
		{
			name: `votedLabel`,
			type: `string`,
			default: `'Voted ✓'`,
			description: `The button label after the poll locks. Hidden while instant is on.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--poll-indicator-radius`,
			default: `50%`,
			description: `Corner of the choice mark.`,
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
			'README.md': `7432ea80063fc26d75a7352ac4331cbfd8fd75602d098d7a7eab215179d87ef4`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `a146d2aaeee9c815981693d0dd52b9cdeec2ca90f1fc56da7a63df9421d3803a`,
			'manifest.js': `165512927e2f91677ecd43b73255d28e2afa349f44b0dd86f464db2ee8e83a42`,
		},
	},
};
export default manifest;
