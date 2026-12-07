/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `alert-dialog`,
	tag: `ui-alert-dialog`,
	className: `UIAlertDialog`,
	dirName: `alert-dialog`,
	version: `1.6.4`,
	description: `ui-alert-dialog — a modal confirm on ui-dialog: a question, a description, and cancel and action. The question wraps, so a long heading reads whole on a narrow screen.`,
	examples: [
		{
			title: `Public entry`,
			html: `  <ui-button .state.text=\${'Delete wallet'} @button:click=\${this.ask}></ui-button>`,
			js: `  async ask() {
    if (!await this.confirm('Delete this wallet?', { actionLabel: 'Delete' })) return;
  }`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The modal title. confirmPrompt writes this from the message argument.`,
			sample: `Delete the project?`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `Detail under the heading.`,
			sample: `Its boards, files and history go with it. This cannot be undone.`,
		},
		{
			name: `actionLabel`,
			type: `string`,
			default: `'Continue'`,
			description: `Action button words.`,
		},
		{
			name: `cancelLabel`,
			type: `string`,
			default: `'Cancel'`,
			description: `Cancel button words.`,
		},
		{
			name: `actionIcon`,
			type: `string`,
			default: `''`,
			description: `ui-button leadicon on the action button.`,
		},
		{
			name: `cancelIcon`,
			type: `string`,
			default: `''`,
			description: `ui-button leadicon on the cancel button.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'danger'`,
			values: [
				`neutral`,
				`primary`,
				`success`,
				`danger`,
				`warning`,
				`subtle`,
				`muted`,
				`info`,
				`inherit`,
			],
			description: `Action button tone.`,
		},
		{
			name: `cancelTone`,
			type: `string`,
			default: `'neutral'`,
			values: [
				`neutral`,
				`primary`,
				`success`,
				`danger`,
				`warning`,
				`subtle`,
				`muted`,
				`info`,
				`inherit`,
			],
			description: `Cancel button tone. The cancel button stays outline.`,
		},
		{
			name: `requireText`,
			type: `string`,
			default: `''`,
			description: `Type-to-confirm words (ui-dialog-actions). The action waits until they are typed. Each open starts empty.`,
		},
		{
			name: `typePrompt`,
			type: `string`,
			default: `'Type "{0}" to confirm'`,
			description: `The type-to-confirm field's label. {0} is the words to type.`,
		},
		{
			name: `hold`,
			type: `number`,
			default: `0`,
			description: `Hold-to-confirm milliseconds (ui-dialog-actions): the action answers after a press held that long. 0 answers on a click.`,
		},
		{
			name: `holdHint`,
			type: `string`,
			default: `'Press and hold to confirm'`,
			description: `The muted hint beside the buttons, and the action button's description, while a hold is required.`,
		},
		{
			name: `alternateLabel`,
			type: `string`,
			default: `''`,
			description: `A third answer between Cancel and the action (this.choose), such as Archive beside Delete. Empty draws none.`,
		},
		{
			name: `alternateIcon`,
			type: `string`,
			default: `''`,
			description: `ui-button leadicon on the alternate button.`,
		},
		{
			name: `alternateTone`,
			type: `string`,
			default: `'neutral'`,
			values: [
				`neutral`,
				`primary`,
				`success`,
				`danger`,
				`warning`,
				`subtle`,
				`muted`,
				`info`,
				`inherit`,
			],
			description: `Alternate button tone. It stays outline.`,
		},
		{
			name: `closeOnBackdrop`,
			type: `boolean`,
			default: `false`,
			description: `Whether a backdrop click cancels. Off, so a stray click answers nothing.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `Overlay boolean. Driven by confirmPrompt, or open()/close().`,
			trigger: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `alert-dialog:open`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `alert-dialog:action`,
		},
		{
			name: `alert-dialog:alternate`,
		},
		{
			name: `alert-dialog:cancel`,
		},
		{
			name: `alert-dialog:close`,
			data: {
				open: `boolean`,
				returnValue: `string`,
			},
		},
	],
	methods: [
		{
			name: `ask`,
			params: [
				{
					name: `promptState`,
					type: `Record<string, unknown>`,
					description: `The prompt's state: heading, description, the answer keys, icon, defaultFocus, side, align and showArrow. Passed on to the dialog.`,
				},
				{
					name: `anchor`,
					type: `Element|null`,
					description: `The element to ask beside, or null for the middle of the view.`,
				},
			],
			returns: `Promise<boolean>`,
			description: `Show one prompt at its place. One asked while the last leaves shows once that leave has played. One asked while a prompt shows takes that card, and a new anchor moves it there. One that changes place closes there first. False when a newer ask or a withdraw took the turn.`,
		},
		{
			name: `open`,
			description: `Open the prompt. While a leave plays, the open waits and runs when the leave lands. While a prompt shows, the answer row resets and focus moves to the first answer. Otherwise the dialog opens.`,
		},
		{
			name: `withdraw`,
			description: `Close the prompt and drop an ask still waiting on a leave or a frame.`,
		},
		{
			name: `close`,
			params: [
				{
					name: `returnValue`,
					optional: true,
					description: `Passed to the native dialog once the leave has settled.`,
				},
			],
			returns: `Promise`,
			description: `Drop a waiting reopen, then close as the dialog does. A close from a script answers nothing.`,
		},
	],
	sections: [
		{
			title: `The question`,
			body: `headingWrap is on, so a long question wraps and the bar grows from its one-line height. The body stays clear of that bar. A short question stays one line.`,
		},
		{
			title: `Answer row`,
			body: `The buttons are ui-dialog-actions, the same answer row as ui-confirm-popup. The confirm service writes the row options (actionIcon, cancelIcon, cancelTone, requireText, typePrompt, hold, holdHint, and for this.choose the alternate's label, icon and tone) on every call. The alternate closes the dialog and emits \`alert-dialog:alternate\`. First focus here is the modal's own (its close button), not the typed field. The popup-only options (side, align, showArrow, icon, defaultFocus) are not given to this modal.`,
		},
		{
			title: `Escape`,
			body: `Escape cancels. The close button and a press outside are each a cancel too. Each emits \`alert-dialog:cancel\` and then closes. A close from a script answers nothing.`,
		},
		{
			title: `Close and reopen`,
			body: `close() plays the dialog leave, and that close never emits \`alert-dialog:cancel\`. An open() while the leave plays waits and opens again when the leave lands. A prompt asked for right after an answer stays open. The confirm service relies on this: docs/library/dialogs/confirm.md.

\`alert-dialog:close\` fires once the leave has played, before a waiting open reopens the dialog. The host's open flag drops as soon as a close is asked for. Code that moves focus after an answer waits for \`alert-dialog:close\`. The confirm service answers then.`,
		},
	],
	related: [
		`ui-dialog-actions`,
		`ui-confirm-popup`,
		`ui-dialog`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `ad091511ee5d36499491550ed96eff2ad0011251e5229de4dd65cc9e82bf02c2`,
			'index.css': `29d2ea92fed239c5b0470dbe8b622d0362e3dd306922e6c916e6a12fe7bafa1f`,
			'index.js': `1a940a5b4ddcc900998f6c5bdad27ba0d10b6f5a55538177315772e678803cc6`,
			'manifest.js': `d135dfbd25e78a0a63bb8f1c4062992ea61a3c57b2a9c4cb366fb062cacd9994`,
		},
	},
};
export default manifest;
