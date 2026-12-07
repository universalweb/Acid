/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `poll-option`,
	tag: `ui-poll-option`,
	className: `UIPollOption`,
	dirName: `poll-option`,
	version: `1.0.5`,
	description: `ui-poll-option — one choice in a poll: a label, description and vote count, with its share shown once revealed. Selecting it emits poll:select.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-poll
  .state.question=\${'Which should we build first?'}
  .state.items=\${this.state.choices}></ui-poll>`,
			js: `// ui-poll draws one ui-poll-option per item. A page does not place the row.
// poll:select detail.data is id. ui-poll handles that event.
static state = {
  choices: [
    {
      id: 'wallet',
      label: 'Wallet',
      description: 'Send and hold',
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
			title: `Revealed`,
			html: `<ui-poll
  .state.question=\${'Which should we build first?'}
  .state.locked=\${true}
  .state.items=\${this.state.choices}></ui-poll>`,
			js: `// A locked poll shows each row's share. percentage and revealed are the row's.
static state = {
  choices: [
    {
      id: 'wallet',
      label: 'Wallet',
      votes: 12,
      percentage: 57,
      selected: true,
      revealed: true,
    },
    {
      id: 'stake',
      label: 'Staking',
      votes: 9,
      percentage: 43,
      revealed: true,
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
			description: `The choice key. poll:select carries it. ui-poll matches the row by this.`,
			sample: `dawn`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The choice words.`,
			sample: `Dawn`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A second line. Empty leaves it out.`,
			sample: `The early light`,
		},
		{
			name: `votes`,
			type: `number`,
			default: `0`,
			description: `The count before the share is computed. ui-poll adds one when the choice is picked and the poll locks.`,
			sample: 18,
		},
		{
			name: `percentage`,
			type: `number`,
			default: `0`,
			description: `The bar's share of the option, 0 through 100. The bar scales out from the start edge to it, so ui-poll's write when the poll locks springs it open.`,
			sample: 42,
		},
		{
			name: `selected`,
			type: `boolean`,
			default: `false`,
			description: `The choice is on. ui-poll writes it. The option button says aria-pressed true or false from it.`,
		},
		{
			name: `revealed`,
			type: `boolean`,
			default: `false`,
			description: `The share is showing. ui-poll writes it when the poll locks.`,
			sample: true,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--poll-indicator-radius`,
			default: `50%`,
			description: `Corner of the choice mark. Inherited from ui-poll.`,
		},
	],
	events: [
		{
			name: `poll:select`,
			data: {
				id: `string`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `25725471b5583c26ce356b7562c9ab3d0f6f29f316cdfbbff33a9d0dd2cc3746`,
			'index.css': `a3c2d440ebc90e5518bf6cd96501e88f8858f2f2f4ab832ad361240243259227`,
			'index.js': `66a01fbb8dfc8deff6c4060b5e6dabeb8e82ff40b76734fe8b74d4bb186d1a27`,
			'manifest.js': `28bdf4b2cef84ac5be1f076048bb728a47155fcb6dadbd273f36edeb8dfa6a62`,
		},
	},
};
export default manifest;
