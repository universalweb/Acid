/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `questionnaire`,
	tag: `ui-questionnaire`,
	className: `UIQuestionnaire`,
	dirName: `questionnaire`,
	version: `2.2.1`,
	description: `Single, multi, or step questionnaire with an opt-in start → questions → finish phase channel. A step with more than one question shows a tab per question. One action bar holds Begin, Back, Next and Edit, and each phase shows only its own. allowOther adds an Other row; picking it folds a text field open under the choices and stores the typed text. Nothing is selected until the user picks. showAnswers lists the choices on the finish phase. allowEdit returns to the questions so Finish can run again. Every action is a ui-button: Begin, Next and Finish solid primary, Back and Edit outline neutral. A card's step sweeps in from its tab's side, and a phase rises. variant card, the default, uses a root gap of md and action size sm. variant metro uses a root gap of lg and action size md, with no panel. A single questionnaire submits the chosen answer, and Other submits the typed text; multi submits one entry per value; a step submits one entry per question in order, an empty string when unanswered, and required on a step means every question is answered.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-questionnaire
  .state.kind=\${'single'}
  .state.heading=\${'Pick a plan'}
  .state.items=\${this.state.items}
  @questionnaire:change=\${this.handleChange}></ui-questionnaire>`,
			js: `// questionnaire:change detail.data is value, values, index.
static state = {
  picked: '',
  items: [
    {
      value: 'pro',
      label: 'Pro',
    },
    {
      value: 'team',
      label: 'Team',
    },
  ],
};
handleChange(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
		{
			title: `Start and finish`,
			html: `<ui-questionnaire
  .state.kind=\${'step'}
  .state.startHeading=\${'Ready?'}
  .state.startDescription=\${'Two questions.'}
  .state.finishHeading=\${'Done'}
  .state.questions=\${this.state.questions}
  @questionnaire:start=\${this.handleStart}
  @questionnaire:complete=\${this.handleComplete}>
  <p slot="start">Two questions, then the summary.</p>
  <p slot="finish">The answers stay on the questionnaire.</p>
</ui-questionnaire>`,
			js: `// questionnaire:start detail.data is kind.
// questionnaire:complete detail.data is value, values, answers.
// questionnaire:edit detail.data is index.
static state = {
  started: '',
  finished: false,
  questions: [
    {
      id: 'plan',
      label: 'Which plan?',
      items: [
        {
          value: 'pro',
          label: 'Pro',
        },
        {
          value: 'team',
          label: 'Team',
        },
      ],
    },
    {
      id: 'size',
      label: 'How many seats?',
      items: [
        {
          value: 'one',
          label: 'One',
        },
        {
          value: 'many',
          label: 'A team',
        },
      ],
    },
  ],
};
handleStart(domEvent) {
  this.state.started = domEvent.detail.data.kind;
}
handleComplete() {
  this.state.finished = true;
}`,
		},
	],
	attributes: [
		{
			name: `kind`,
			type: `string`,
			default: `'single'`,
			description: `single is one radio pick. multi is several checkbox picks. step is a tab per question. steps is the same as any other word: single.`,
			values: [
				`single`,
				`multi`,
				`step`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'card'`,
			description: `card is the bordered panel, root gap md, action size sm. metro drops the panel: a display-size question, single choices as radio tiles, multi choices as checkbox tiles under one ring, each step on the next palette hue, and answers as metro parts. Root gap lg, action size md. Any other word is card.`,
			values: [`card`, `metro`],
		},
		{
			name: `glassBars`,
			type: `boolean`,
			default: `false`,
			description: `The card's chrome as frosted bars: the question tabs as pills on a bar at the top and the actions on a bar at the foot. The content between them scrolls under both once it is taller than --questionnaire-max-block-size. The metro variant ignores it.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Question heading for single/multi. Step uses the active question label.`,
			sample: `Which plan?`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `Question description for single/multi. Step uses the active question description.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Choices for single and multi: { value, label, description? }.`,
			sample: [
				{
					value: `pro`,
					label: `Pro`,
				},
				{
					value: `team`,
					label: `Team`,
				},
			],
		},
		{
			name: `questions`,
			type: `array`,
			default: `[]`,
			description: `Step questions: { id, label, description?, items }. Each items entry is { value, label }.`,
			sample: [
				{
					id: `plan`,
					label: `Plan`,
					items: [
						{
							value: `pro`,
							label: `Pro`,
						},
						{
							value: `team`,
							label: `Team`,
						},
					],
				},
				{
					id: `seats`,
					label: `Seats`,
					items: [
						{
							value: `few`,
							label: `A few`,
						},
						{
							value: `many`,
							label: `Many`,
						},
					],
				},
				{
					id: `region`,
					label: `Region`,
					items: [
						{
							value: `eu`,
							label: `Europe`,
						},
						{
							value: `us`,
							label: `United States`,
						},
					],
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The single or step answer.`,
			sample: `pro`,
		},
		{
			name: `values`,
			type: `array`,
			default: `[]`,
			description: `The multi answers.`,
			sample: [
				`pro`,
				`few`,
				`eu`,
			],
		},
		{
			name: `activeIndex`,
			type: `number`,
			default: `0`,
			description: `The step on show. Next, Back and a tab write it.`,
		},
		{
			name: `allowOther`,
			type: `boolean`,
			default: `false`,
			description: `Every single or step question gains an Other row. The stored answer is the typed text.`,
		},
		{
			name: `otherLabel`,
			type: `string`,
			default: `'Other'`,
			description: `The Other row's words.`,
		},
		{
			name: `otherPlaceholder`,
			type: `string`,
			default: `'Enter a specific answer'`,
			description: `Hint in the Other field.`,
		},
		{
			name: `startHeading`,
			type: `string`,
			default: `''`,
			description: `Opt-in start phase heading. Empty, with no start slot, skips the intro.`,
		},
		{
			name: `startDescription`,
			type: `string`,
			default: `''`,
			description: `Opt-in start phase description.`,
		},
		{
			name: `startLabel`,
			type: `string`,
			default: `'Begin'`,
			description: `Start-phase action label. Empty hides the host Begin button.`,
		},
		{
			name: `finishHeading`,
			type: `string`,
			default: `''`,
			description: `Opt-in finish phase heading. Empty, with no finish slot, showAnswers, or allowEdit, keeps the last question after complete.`,
		},
		{
			name: `showAnswers`,
			type: `boolean`,
			default: `false`,
			description: `Finish phase lists each choice. Also opts into the finish phase.`,
		},
		{
			name: `allowEdit`,
			type: `boolean`,
			default: `false`,
			description: `Finish phase shows Edit. Edit clears completed and emits questionnaire:edit. Also opts into the finish phase.`,
		},
		{
			name: `editLabel`,
			type: `string`,
			default: `'Edit'`,
			description: `Edit button label.`,
		},
		{
			name: `finishDescription`,
			type: `string`,
			default: `''`,
			description: `Opt-in finish phase description.`,
		},
		{
			name: `started`,
			type: `boolean`,
			default: `false`,
			description: `False until Begin. Ignored when no start surface is configured.`,
		},
		{
			name: `completed`,
			type: `boolean`,
			default: `false`,
			description: `Set by complete(), which also emits questionnaire:complete. Edit clears it.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A named questionnaire submits its answer, and a single or multi answer submits nothing while it is empty.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an empty answer. A step is empty until every question is answered.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Blocks the control. A disabled fieldset does the same through formDisabled.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [
		{
			name: `start`,
			description: `Opt-in intro content. Presence sets host data-has-start and unhides the start wrap. An empty slot spends no layout.`,
		},
		{
			name: `finish`,
			description: `Opt-in completion content. Presence sets host data-has-finish and unhides the finish wrap. An empty slot spends no layout.`,
		},
	],
	cssVars: [
		{
			name: `--questionnaire-max-block-size`,
			default: `min(28rem, 70dvh)`,
			description: `How tall the card body grows before the content scrolls under the glass bars.`,
		},
	],
	events: [
		{
			name: `questionnaire:start`,
			data: {
				kind: `string`,
			},
		},
		{
			name: `questionnaire:change`,
			data: {
				value: `string`,
				values: `array`,
				index: `number`,
			},
		},
		{
			name: `questionnaire:complete`,
			data: {
				value: `string`,
				values: `array`,
				answers: `array`,
			},
		},
		{
			name: `questionnaire:edit`,
			data: {
				index: `number`,
			},
		},
	],
	sections: [
		{
			title: `Metro`,
			body: `variant metro sets data-variant metro and drops the panel: no border, no background, no padding. The question title is display type and scales with the column. The root gap is lg. Each action (Begin, Next, Finish, Back, Edit) is size md. Card keeps the panel, root gap md, and action size sm.

Single choices are a ui-radio-group with layout tile. Multi choices are ui-checkbox tiles under one glide ring, and a press scales the ring with the tile. Each step writes --metro-hue from seriesHue at the active step and --metro-ink. Answers carry metro-part, in a grid with a 16rem minimum column and a gap of sm.

A card's step sweeps in from the side its tab lies toward. A phase rises, and metro rises for every arrival. The change does not wait on the motion. Reduced motion fades the parts in instead of moving them. The metro variant ignores glassBars.`,
		},
		{
			title: `Phase`,
			body: `The host phase channel is \`data-phase\` via \`phaseToken()\` — the same method-spot shape as map \`hostPhase\` and media \`phaseToken\`. Tokens are \`start\` → \`questions\` → \`finish\`. Start and finish are opt-in: no heading, description, filled slot, showAnswers, or allowEdit and the host stays on \`questions\`. One action bar holds Begin, Back, Next and Edit, and the phase on show is the only one whose actions show. \`complete()\` writes \`completed\` and emits \`questionnaire:complete\` in the same turn. No radio is selected until the user picks one. Picking Other folds the text field open under the choices. A chosen Other stays on Other, and the typed text is the stored answer. A tab change or Edit restores only that saved choice. Edit clears \`completed\` and emits \`questionnaire:edit\`. Finish again emits \`questionnaire:complete\` again. Chrome that can never act is not drawn: there is no stepper and no progress bar, and Back is left out when a run of one question has nowhere to go.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `55d8e140a1bcf5fe8749635d175c03c5e32e7873023c0003ead79deecb55ca1c`,
			'index.css': `b224d808ea5644f00b5799066e286f2c32944ec657e8aa8d62b29cd0095c5789`,
			'index.js': `d305b1d16d4ecaf0d580536305fc1f0ea50bb2cb73b3c410bd47a8d8d06ac24d`,
			'manifest.js': `9427d401fb646185d864d3e5c2fa0e2dd78bc274288aa66896bb99336b7a00ea`,
		},
	},
};
export default manifest;
