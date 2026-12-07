/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `dialog-actions`,
	tag: `ui-dialog-actions`,
	className: `UIDialogActions`,
	dirName: `dialog-actions`,
	version: `2.2.3`,
	description: `The answer row of a dialog: Cancel, an optional alternate answer and the action button, each emitting its own event.`,
	examples: [
		{
			title: `In a dialog`,
			html: `<ui-dialog-actions
  .state.actionLabel=\${'Delete'}
  .state.tone=\${'danger'}
  @dialog-actions:cancel=\${this.handleCancel}
  @dialog-actions:action=\${this.handleDelete}></ui-dialog-actions>`,
			js: `// dialog-actions:cancel and dialog-actions:action carry no detail.data fields.
static state = {
  choice: '',
};
handleCancel(domEvent) {
  this.state.choice = 'cancel';
}
handleDelete(domEvent) {
  this.state.choice = 'delete';
}`,
		},
		{
			title: `Type to confirm`,
			html: `<ui-dialog-actions
  .state.actionLabel=\${'Delete'}
  .state.tone=\${'danger'}
  .state.requireText=\${'delete'}
  @dialog-actions:action=\${this.handleDelete}></ui-dialog-actions>`,
			js: `// The action stays disabled until the field matches requireText.
// dialog-actions:action carries no detail.data fields.
static state = {
  choice: '',
};
handleDelete(domEvent) {
  this.state.choice = 'delete';
}`,
		},
	],
	attributes: [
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
			default: `'primary'`,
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
			description: `Type-to-confirm words. While set, a labelled field shows above the buttons and the action stays disabled until the field holds exactly these words (outer spaces forgiven, case kept).`,
		},
		{
			name: `typePrompt`,
			type: `string`,
			default: `'Type "{0}" to confirm'`,
			description: `The field's label. {0} is the words to type.`,
		},
		{
			name: `typedText`,
			type: `string`,
			default: `''`,
			description: `What the user has typed so far. reset() clears it.`,
		},
		{
			name: `hold`,
			type: `number`,
			default: `0`,
			description: `Hold-to-confirm: milliseconds the action button must stay pressed. 0 answers on a click. Passed to the action ui-button's hold.`,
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
			description: `A third answer between Cancel and the action, such as Archive beside Delete. Empty draws no button, so a two-answer row holds two.`,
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
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `dialog-actions:action`,
		},
		{
			name: `dialog-actions:alternate`,
		},
		{
			name: `dialog-actions:cancel`,
		},
	],
	methods: [
		{
			name: `reset`,
			returns: `void`,
			description: `Clear the typed text and cancel a hold still running. An owner calls it when a new prompt opens.`,
		},
		{
			name: `firstFocusTarget`,
			params: [
				{
					name: `settings`,
					type: `object`,
					description: `defaultFocus is action, cancel or alternate. requireText focuses the typed field. An empty choice focuses cancel for a danger tone, otherwise the action.`,
				},
			],
			returns: `HTMLElement|null`,
			description: `The control an owner focuses when its prompt opens. The owner's template copies these settings onto this row on the next patch, after a focus move made in the same tick.`,
		},
	],
	sections: [
		{
			title: `Owners`,
			body: `One answer row for every dialog: ui-confirm-popup, ui-alert-dialog and ui-task-edit render it and pass their own labels, icons and tones. The row only reports the answer. The owner closes its dialog and emits its own event.`,
		},
		{
			title: `First focus`,
			body: `\`firstFocusTarget(settings)\` returns the control an owner focuses when its prompt opens. \`settings\` is the owner's own state. A \`requireText\` focuses the field. Otherwise \`defaultFocus\` ('action' or 'cancel') wins, and without it a \`tone\` of 'danger' focuses Cancel and any other tone the action. The owner passes its settings because its template copies them onto this row only on the next patch.`,
		},
		{
			title: `Alternate answer`,
			body: `With \`alternateLabel\` set, a third outline button sits between Cancel and the action and emits \`dialog-actions:alternate\`: a safer second choice, such as Archive beside a held Delete. The hold and the typed words guard the action only, so the alternate answers on a plain press. \`firstFocusTarget\` takes \`defaultFocus: 'alternate'\`. this.choose draws it; this.confirm never does (docs/library/dialogs/confirm.md).`,
		},
		{
			title: `Type to confirm`,
			body: `With \`requireText\` set, a ui-field labelled with \`typePrompt\` ('Type "words" to confirm') holds a ui-input, and the action button is disabled until the typed words match. Enter in the field answers once they match, unless a hold is set. An owner calls \`reset()\` when a new prompt opens, so nothing typed for one prompt unlocks the next.`,
		},
		{
			title: `Hold to confirm`,
			body: `With \`hold\` set, the action is a hold button (ui-button hold, on the core hold gesture): it is drawn as an outline in its tone, and a press (the primary pointer, Space or Enter) fills it over \`hold\` ms. The answer goes out when it is full, while the press is still down. Releasing early, sliding the pointer off, or losing focus drains the fill and answers nothing. The click a release fires is swallowed, and every Enter keydown, repeats included, is cancelled, so a press never answers early. A click with no press at all, such as a screen reader's activate or \`host.click()\`, answers at once: the hold is friction for a hand on the button, not a lock on assistive technology. The button carries \`holdHint\` ('Press and hold to confirm') as its description, and a muted hint shows the same words. \`reset()\` stops a running hold, and so does the row leaving the page.`,
		},
	],
	related: [
		`ui-confirm-popup`,
		`ui-alert-dialog`,
		`ui-task-edit`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `a5bc2323e7ae0854f4cfce318af495e2e55499b8df5b305e65c53401ba39876e`,
			'index.css': `9f9f71ec7b6f8d63201fe6e62bc930704f9329f5135662a0d634bcecfe0576b9`,
			'index.js': `218ab4a1c0883ebd15e7399bf223447f70405196b99b3ca947dcf7101f7c2d70`,
			'manifest.js': `b7a1fd36977ac3011ec83b2bb2c2e581369d5f3ca99a2336889f5e40da4af825`,
		},
	},
};
export default manifest;
