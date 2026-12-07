/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `toast-item`,
	tag: `ui-toast-item`,
	className: `UIToastItem`,
	dirName: `toast-item`,
	version: `1.2.3`,
	description: `ui-toast-item — One toast: a short message that shows for a moment, then leaves. It is one toast card in a row of them. Emits toast-item:dismiss | toast-item:action. copy adds the copy icon immediately before close, and it copies the title and the description. Host stack owns the list.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-toast-item
  .state.toastId=\${'note-1'}
  .state.title=\${'Quote'}
  .state.description=\${'The yard is open.'}
  .state.timeout=\${0}
  @toast-item:dismiss=\${this.handleDismiss}></ui-toast-item>`,
			js: `// toast-item:dismiss detail.data is id.
// The stack holds each card.
static state = {
  gone: '',
};
handleDismiss(domEvent) {
  this.state.gone = domEvent.detail.data.id;
}`,
		},
		{
			title: `An action`,
			html: `<ui-toast-item
  .state.toastId=\${'note-1'}
  .state.title=\${'Quote'}
  .state.itemType=\${'success'}
  .state.actionLabel=\${'Undo'}
  .state.timeout=\${0}
  @toast-item:action=\${this.handleAction}></ui-toast-item>`,
			js: `// toast-item:action detail.data is id.
// The stack holds each card.
static state = {
  acted: '',
};
handleAction(domEvent) {
  this.state.acted = domEvent.detail.data.id;
}`,
		},
	],
	attributes: [
		{
			name: `toastId`,
			type: `string`,
			default: `null`,
			description: `The id dismiss and action report.`,
		},
		{
			name: `title`,
			type: `string`,
			default: `''`,
			description: `The card title. Empty hides it.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `The line under the title. Empty hides it.`,
		},
		{
			name: `copy`,
			type: `boolean`,
			default: `false`,
			description: `Shows the copy icon immediately before close. It copies the title and the description.`,
		},
		{
			name: `itemType`,
			type: `string`,
			default: `'default'`,
			description: `default, success, info, warning, error, or loading. loading does not time out.`,
		},
		{
			name: `timeout`,
			type: `number`,
			default: `4000`,
			description: `Milliseconds before the card leaves. 0 waits.`,
		},
		{
			name: `createdAt`,
			type: `number`,
			default: `0`,
			description: `When the stack showed the toast, in ms since the epoch. The timeout runs from it, so a toast painted again elsewhere keeps the time it had left, and one whose time ran out leaves at once. 0 starts the timeout at connect.`,
		},
		{
			name: `actionLabel`,
			type: `string`,
			default: `''`,
			description: `The action words. Empty hides the action. A press emits toast-item:action and the card leaves.`,
		},
		{
			name: `exiting`,
			type: `boolean`,
			default: `false`,
			description: `Written when the card leaves. A page does not bind it. The dismiss event follows the leave animation.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `toast-item:dismiss`,
			data: {
				id: `string`,
			},
		},
		{
			name: `toast-item:action`,
			data: {
				id: `string`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-12-01`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `8995de1c22df12d1c3f2b37bf17afa745814c1e7f8d099ca25b9e50a3e5c53d6`,
			'index.css': `134ea730ba1ede60e3603b6a366718a6f9b7250d750ee0b88bc7c5f79a47fc29`,
			'index.js': `1ad11cd8d17fc80a368097a0b08cff19b2e897eff65cb1a46f995417fe66558b`,
			'manifest.js': `1251583be74c7affa6457af6baa94c4f5b13a0608aba4dfa3b88f18e63cd843f`,
		},
	},
};
export default manifest;
