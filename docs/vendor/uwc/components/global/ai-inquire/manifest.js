/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-inquire`,
	tag: `ui-ai-inquire`,
	className: `UIAiInquire`,
	dirName: `ai-inquire`,
	version: `2.1.2`,
	description: `A series of questions on ui-questionnaire. Each question is a step with its own tab. Its question tabs are pills on a frosted bar at the top and its actions sit on a frosted bar at the foot, and long content scrolls under both. allowOther is on, so every question has an Other row and a text field. Next stores the selected option, or the typed text, and moves on. Finish lists the choices. Edit returns to the questions. The last step emits ai-inquire:answer { answers, value }.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-inquire
  .state.questions=\${this.state.questions}
  @ai-inquire:answer=\${this.handleAnswers}></ui-ai-inquire>`,
			js: `// ai-inquire:answer detail.data is answers, value.
static state = {
  questions: [
    {
      id: 'ship',
      label: 'Ship the row?',
      items: [
        {
          value: 'yes',
          label: 'Yes',
        },
        {
          value: 'no',
          label: 'No',
        },
      ],
    },
  ],
  answer: '',
};
handleAnswers(domEvent) {
  const value = domEvent.detail.data.value;
  this.state.answer = Array.isArray(value) ? value.join(', ') : String(value);
}`,
		},
	],
	attributes: [
		{
			name: `kind`,
			type: `string`,
			default: `'step'`,
			description: `step is a tab per question, the default. single is one radio pick. multi is several checkbox picks. steps and any other word are single.`,
			values: [
				`single`,
				`multi`,
				`step`,
			],
		},
		{
			name: `questions`,
			type: `array`,
			default: `[]`,
			description: `Steps. Each is { id, label, items: [{ value, label }] }. Empty with question set becomes one step.`,
			sample: [
				{
					id: `net`,
					label: `Which network should I use?`,
					items: [
						{
							value: `main`,
							label: `Mainnet`,
						},
						{
							value: `test`,
							label: `Testnet`,
						},
					],
				},
				{
					id: `name`,
					label: `What should we call this wallet?`,
					items: [
						{
							value: `personal`,
							label: `Personal`,
						},
						{
							value: `treasury`,
							label: `Treasury`,
						},
					],
				},
				{
					id: `backup`,
					label: `Keep a backup in a second region?`,
					items: [
						{
							value: `yes`,
							label: `Yes`,
						},
						{
							value: `no`,
							label: `No`,
						},
					],
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The step's words. Empty uses Question and the place.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `The line under the step's words. Empty uses the questionnaire's description.`,
				},
				{
					name: `items`,
					type: `array`,
					optional: true,
					description: `The choices. Each is { value, label, other? }. other marks the Other row.`,
				},
				{
					name: `allowOther`,
					type: `boolean`,
					optional: true,
					description: `This step adds an Other row even when the questionnaire does not.`,
				},
			],
		},
		{
			name: `question`,
			type: `string`,
			default: `''`,
			description: `A single question when questions is empty. items are its choices. mode text asks for a typed answer.`,
		},
		{
			name: `mode`,
			type: `string`,
			default: `'choice'`,
			description: `choice uses items. text asks for a typed answer. Empty and any other word are choice.`,
			values: [`choice`, `text`],
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Choices for the single question form. Each is { value, label }.`,
			fields: [
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The choice's value. A string item is the value and the label.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words. Empty uses the value. A string item is the label.`,
				},
			],
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `'Enter a specific answer'`,
			description: `The text field shown when Other is picked, or when mode is text.`,
		},
		{
			name: `allowOther`,
			type: `boolean`,
			default: `true`,
			description: `Adds an Other row. Picking it reveals the text field.`,
		},
		{
			name: `showAnswers`,
			type: `boolean`,
			default: `true`,
			description: `The last step lists the choices.`,
		},
		{
			name: `allowEdit`,
			type: `boolean`,
			default: `true`,
			description: `Edit on the last step returns to the questions.`,
		},
		{
			name: `glassBars`,
			type: `boolean`,
			default: `true`,
			description: `The question tabs as pills on a frosted bar at the top and the actions on a frosted bar at the foot. Long content scrolls under both once it is taller than --questionnaire-max-block-size.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--questionnaire-max-block-size`,
			default: `min(28rem, 70dvh)`,
			description: `How tall the body grows before the content scrolls under the two frosted bars.`,
		},
	],
	events: [
		{
			name: `ai-inquire:answer`,
			data: {
				answers: `array`,
				value: `string|array`,
			},
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `ui-ai-inquire extends ui-questionnaire in step mode with allowOther, showAnswers, and allowEdit on. Pass questions: [{ id, label, items: [{ value, label }] }]. A single legacy question still works: question plus items, or mode text with no items, becomes one step. Every question gains an Other row. Picking it reveals the text field. Next stores the selected option, or the trimmed text, and advances. Finish lists the choices. Edit returns to the questions. Finish again emits ai-inquire:answer again. One question puts that answer in value. Several questions put the array in value and in answers.`,
		},
	],
	related: [`ui-questionnaire`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `9a4da7599325d46b9a8e0aa7d280b1f86ff1eb55e86ad96fcbc3d721c13a4443`,
			'index.css': `9f7809b96f841b2f61c60f611ff6443e9807cba3f35bc86b0e57fca9dbb166fa`,
			'index.js': `4cb742f4cd27a2f87f66327570d7c8e946698a0497a0663fd6534333d6a92a97`,
			'manifest.js': `f8510549edc21b4b84e5b3e811c2457d4c74de0c5ee7abc498390a732fe85e4b`,
		},
	},
};
export default manifest;
