/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `poll-widget`,
	tag: `ui-poll-widget`,
	className: `UIPollWidget`,
	dirName: `poll-widget`,
	version: `1.0.4`,
	description: `A compact poll for a sidebar or a card. The button reads Submit.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-poll-widget
  .state.question=\${'Wanted surfaces'}
  .state.items=\${this.state.choices}
  @poll:vote=\${this.handleVote}></ui-poll-widget>`,
			js: `// poll:vote detail.data is totalVotes.
// A pick writes selected. Submit writes votes, percentage, and revealed, then locks.
static state = {
  choices: [
    {
      id: 'mobile',
      label: 'Mobile',
      votes: 12,
    },
    {
      id: 'desktop',
      label: 'Desktop',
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
			html: `<ui-poll-widget
  .state.question=\${'Wanted surfaces'}
  .state.multiple=\${true}
  .state.items=\${this.state.choices}
  @poll:vote=\${this.handleVote}></ui-poll-widget>`,
			js: `// poll:vote detail.data is totalVotes.
static state = {
  choices: [
    {
      id: 'mobile',
      label: 'Mobile',
      votes: 4,
    },
    {
      id: 'desktop',
      label: 'Desktop',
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
			description: `Choices. Each is { id, label, description?, votes? }. One row per item. A pick writes selected. Submit writes votes, percentage, and revealed.`,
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
					description: `Choice id.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The choice.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A line under the label. Empty hides it.`,
				},
				{
					name: `votes`,
					type: `number`,
					optional: true,
					description: `The tally before a pick. Empty counts as 0.`,
				},
				{
					name: `percentage`,
					type: `number`,
					optional: true,
					description: `The share of the tally. The poll writes it when results show.`,
				},
				{
					name: `selected`,
					type: `boolean`,
					optional: true,
					description: `The choice is on. A pick writes it.`,
				},
				{
					name: `revealed`,
					type: `boolean`,
					optional: true,
					description: `The share is showing. The poll writes it with the tally.`,
				},
			],
		},
		{
			name: `multiple`,
			type: `boolean`,
			default: `false`,
			description: `Off is one choice. On toggles each choice. Submit stays visible.`,
		},
		{
			name: `instant`,
			type: `boolean`,
			default: `false`,
			description: `On hides Submit. A single choice then locks on the pick. Several choices do not lock and do not emit poll:vote.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'widget'`,
			description: `The poll variant this preset is. The class sets widget, which uses the tighter gap.`,
			values: [`widget`],
		},
		{
			name: `locked`,
			type: `boolean`,
			default: `false`,
			description: `The choices no longer toggle. Submit sets this.`,
		},
		{
			name: `showResults`,
			type: `boolean`,
			default: `false`,
			description: `The total line is showing. Submit sets this.`,
		},
		{
			name: `hasSelection`,
			type: `boolean`,
			default: `false`,
			description: `Written from the picked choices. Submit stays disabled until a choice is on. A page does not bind it.`,
			derived: true,
		},
		{
			name: `totalVotes`,
			type: `number`,
			default: `0`,
			description: `The tally after Submit. The event carries the same number.`,
		},
		{
			name: `buttonText`,
			type: `string`,
			default: `'Submit'`,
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
			'README.md': `7b0ebf58969a9d18657a962bb5e6d15836121a6b6bc887ae51962b58893a67f9`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `b6d50fa3833609c83d1f408153a62a726e6c58d7a0d366d042a8ddd97f1bfc27`,
			'manifest.js': `34f61f913bca4d03758250524950929eebbec8c7f2d0e935847333e9880be5ac`,
		},
	},
};
export default manifest;
