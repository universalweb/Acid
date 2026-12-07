/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `poll`,
	tag: `ui-poll`,
	className: `UIPoll`,
	dirName: `poll`,
	version: `1.0.5`,
	description: `A question and its choices. One pick, or several. Vote locks the tally and shows each share.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-poll
  .state.question=\${'Which should we build first?'}
  .state.items=\${this.state.choices}
  @poll:vote=\${this.handleVote}></ui-poll>`,
			js: `// poll:vote detail.data is totalVotes.
// Each item is one ui-poll-option. The poll draws the rows.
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
			title: `Several`,
			html: `<ui-poll
  .state.question=\${'What should the next release include?'}
  .state.multiple=\${true}
  .state.items=\${this.state.choices}
  @poll:vote=\${this.handleVote}></ui-poll>`,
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
      label: 'Multisig vaults',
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
			description: `The line above the choices. Empty leaves it out.`,
			sample: `Which day works?`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Choices. Each is { id, label, description?, votes? }. The poll draws one ui-poll-option per item and writes selected, votes, percentage, and revealed onto those objects.`,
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
					description: `A line under the label. Empty leaves it out.`,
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
			description: `Off is one choice. On toggles each choice.`,
		},
		{
			name: `instant`,
			type: `boolean`,
			default: `false`,
			description: `A single-choice poll locks on the pick and leaves the Vote button out.`,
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
			description: `The choices no longer toggle. Vote sets this.`,
		},
		{
			name: `showResults`,
			type: `boolean`,
			default: `false`,
			description: `The total line is showing. Vote sets this.`,
		},
		{
			name: `hasSelection`,
			type: `boolean`,
			default: `false`,
			description: `Written from the picked choices. The Vote button stays disabled until a choice is on. A page does not bind it.`,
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
			default: `'Vote'`,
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
	sections: [
		{
			title: `Notes`,
			body: `The canonical base for ui-choice-poll / ui-feature-poll / ui-poll-widget (thin preset subclasses).`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `775b4cc71763ebc1e1ab66a277b6a3023f4b1097d05553d14df2838416bde7a1`,
			'index.css': `31fff035ab46daa1e2527cbc82d1391f40f8521dd7024d8cd1afb52792998f0f`,
			'index.js': `c75220790fe6b3f3eb8fda4fdbdaf5a5cbda7b3db9f3f8950c1087fe9df27386`,
			'manifest.js': `ad330f3848893fe9aeb1ca0ed0c0538527d909d1924b37c65ee5573e06549b02`,
		},
	},
};
export default manifest;
