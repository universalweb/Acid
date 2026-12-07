/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `confirm-popup`,
	tag: `ui-confirm-popup`,
	className: `UIConfirmPopup`,
	dirName: `confirm-popup`,
	version: `1.6.3`,
	description: `Anchored confirm on ui-dialog: the page-wide prompt of this.confirm(message, { anchor }), or a declarative instance. There is no second Promise API.`,
	examples: [
		{
			title: `Public entry`,
			html: `  <ui-button #wipe .state.text=\${'Delete'} @button:click=\${this.ask}></ui-button>`,
			js: `  async ask() {
    const ok = await this.confirm('Delete this draft?', { anchor: this.refs.wipe });
    if (!ok) return;
  }`,
		},
		{
			title: `Declarative instance`,
			html: `  <ui-button #wipe .state.text=\${'Delete'} @button:click=\${this.ask}></ui-button>
  <ui-confirm-popup #wipe_confirm .state.heading=\${'Delete this draft?'} @confirm-popup:action=\${this.wipe}></ui-confirm-popup>`,
			js: `  ask() {
    const popup = this.refs.wipe_confirm;
    popup.state.anchor = this.refs.wipe;
    popup.open();
  }`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Prompt title. confirmPrompt writes this from the message argument.`,
			sample: `Archive this card?`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `Detail under the heading. It describes the alertdialog.`,
			sample: `It leaves the board. You can bring it back from the archive.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `ui-icon name painted before the heading.`,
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
			name: `defaultFocus`,
			type: `string`,
			default: `''`,
			values: [
				`action`,
				`cancel`,
				`alternate`,
			],
			description: `First focus: action, cancel or alternate. Empty is cancel for a danger tone and the action otherwise. A requireText starts focus in its field.`,
		},
		{
			name: `requireText`,
			type: `string`,
			default: `''`,
			description: `Type-to-confirm words (ui-dialog-actions). Focus starts in the field and the action waits until they are typed. Each open starts empty.`,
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
			name: `anchor`,
			type: `Element`,
			default: `null`,
			description: `The element the card grows from and sits beside, held by reference. ask() writes it with the anchored look. With none, the prompt is the centred window. The popup draws no trigger of its own.`,
		},
		{
			name: `side`,
			type: `string`,
			default: `'bottom'`,
			values: [
				`top`,
				`bottom`,
				`left`,
				`right`,
			],
			description: `Preferred side of the anchor: top, bottom, left or right. It flips on collision.`,
		},
		{
			name: `align`,
			type: `string`,
			default: `'center'`,
			values: [
				`start`,
				`center`,
				`end`,
			],
			description: `start, center or end along that side.`,
		},
		{
			name: `showArrow`,
			type: `boolean`,
			default: `false`,
			description: `An arrow pointing at the anchor.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `Overlay boolean. Driven by confirmPrompt, or open()/close(). An open() while open moves the popup to the current anchor.`,
			trigger: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `confirm-popup:open`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `confirm-popup:close`,
			data: {
				open: `boolean`,
				returnValue: `string`,
			},
		},
		{
			name: `confirm-popup:action`,
		},
		{
			name: `confirm-popup:alternate`,
		},
		{
			name: `confirm-popup:cancel`,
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
			title: `One Promise path`,
			body: `\`this.confirm(message, options?)\` is the only API (\`confirmPrompt\` on the prototype). No \`confirmPopup()\`.

- No \`anchor\` → the page-wide \`ui-alert-dialog\`.
- \`options.anchor\` or \`options.target\` → this chrome, the compact card beside that element.

One prompt at a time: a newer call settles the pending one with false. On this popup it stays open and moves to the new anchor; a modal prompt closes it. \`options.signal\` aborts. Both elements take the answer row's \`actionIcon\`, \`cancelIcon\`, \`cancelTone\`, \`requireText\`, \`typePrompt\`, \`hold\` and \`holdHint\`; an anchored call also takes \`side\`, \`align\`, \`showArrow\`, \`icon\` and \`defaultFocus\`. Every call writes all of them, so one prompt's options never carry into the next. Contract: docs/library/dialogs/confirm.md.

The buttons are ui-dialog-actions, the answer row ui-alert-dialog also renders.

Cancel, Action, Escape, a backdrop click and a scroll all close through close() and shrink back into the anchor. A \`<ui-confirm-popup>\` in a template is its own instance: the service never opens, closes or answers it.`,
		},
		{
			title: `Role and events`,
			body: `The surface is an \`alertdialog\` named by the heading and described by the description. Each prompt emits \`confirm-popup:open\`, then \`confirm-popup:close\` when it starts to close, then its answer, \`confirm-popup:action\` or \`confirm-popup:cancel\`. A takeover moves the open popup and emits neither open nor close.`,
		},
		{
			title: `Focus`,
			body: `Open moves focus to the default answer (defaultFocus), or into the type-to-confirm field when requireText is set. A FocusTrap keeps Tab inside the surface, which is \`aria-modal\` while the prompt is open. Close returns focus, without scrolling, to what was focused before the popup opened, or to the anchor when nothing was. Focus is back before \`confirm-popup:close\` and the answer event. A takeover moves focus to the new prompt's default answer. Contract: docs/library/dialogs/confirm.md.`,
		},
	],
	related: [
		`ui-dialog-actions`,
		`ui-popover`,
		`ui-alert-dialog`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4639d893fce9fd041d0f1da7baeab85308a17c1d9916a20d5afb14c81ce73914`,
			'index.js': `073bd0eead009be0d21c6871c3f87aaf9792931d952a463d212cc90e537ea834`,
			'manifest.js': `a37ff5b45a9dc4c0c16f6e0c56e9445b2403cba305e58ac3026f1da3284292e0`,
		},
	},
};
export default manifest;
