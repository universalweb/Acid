/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `notification-item`,
	tag: `ui-notification-item`,
	className: `NotificationItem`,
	dirName: `notification-item`,
	version: `1.1.5`,
	description: `A toast row. A press emits notification:activate. The close control starts a remove. copy adds the copy icon immediately before that close, and it copies the heading and the message. A timeout starts a hide, or a remove when autoRemove is set.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-notification-item
  .state.itemId=\${'note-1'}
  .state.heading=\${'Quote'}
  .state.message=\${'The quote settled.'}
  .state.itemType=\${'success'}
  @notification:activate=\${this.handleOpen}></ui-notification-item>`,
			js: `// notification:activate detail.data is id.
static state = {
  opened: '',
};
handleOpen(domEvent) {
  this.state.opened = domEvent.detail.data.id;
}`,
		},
		{
			title: `A timeout`,
			html: `<ui-notification-item
  .state.itemId=\${'note-1'}
  .state.heading=\${'Quote'}
  .state.message=\${'The quote settled.'}
  .state.timeout=\${4000}
  @notification:hide=\${this.handleHide}></ui-notification-item>`,
			js: `// notification:hide detail.data is id.
static state = {
  hiddenId: '',
};
handleHide(domEvent) {
  this.state.hiddenId = domEvent.detail.data.id;
}`,
		},
	],
	attributes: [
		{
			name: `itemId`,
			type: `string`,
			default: `null`,
			description: `The id on notification:activate, notification:hide, and notification:remove.`,
		},
		{
			name: `itemType`,
			type: `string`,
			default: `'default'`,
			description: `Paints the row accent. success and danger are the named accents. Anything else uses the default accent.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `'Notification'`,
			description: `The title line.`,
		},
		{
			name: `message`,
			type: `string`,
			default: `''`,
			description: `The line under the title.`,
		},
		{
			name: `copy`,
			type: `boolean`,
			default: `false`,
			description: `Shows the copy icon immediately before close. It copies the heading and the message.`,
		},
		{
			name: `timeout`,
			type: `number`,
			default: `0`,
			description: `Milliseconds before the row hides. 0 waits. The timer runs from createdAt, or from connect when createdAt is 0.`,
		},
		{
			name: `createdAt`,
			type: `number`,
			default: `0`,
			description: `When the stack showed the notice, in ms since the epoch. A row painted again elsewhere keeps the time it had left, and one whose time ran out leaves at once.`,
		},
		{
			name: `autoRemove`,
			type: `boolean`,
			default: `false`,
			description: `With a timeout, the timer removes the row instead of hiding it.`,
		},
		{
			name: `exiting`,
			type: `boolean`,
			default: `false`,
			description: `Written while the row plays out. A page does not bind it.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `notification:activate`,
			data: {
				id: `string`,
			},
		},
		{
			name: `notification:hide`,
			data: {
				id: `string`,
			},
		},
		{
			name: `notification:remove`,
			data: {
				id: `string`,
			},
		},
	],
	sections: [
		{
			title: `Row contract`,
			body: `ui-notification-item and ui-notification-center-item extend NotificationRow (notificationRow.js): the notification's fields (itemId, itemType, message, heading, muted, seen, copy), the activate answer (a click, Enter or Space emits notification:activate) and the clipboard words. Only this toast row times out.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-01`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `13e65a2d05e676941ca7b72ee30e1ccb06416f260ca6a45e1f1be199ed7c4f0d`,
			'index.css': `456207a6c4d034909923b65eb3038e4cb073cc1a20a3b46177c14d45c3d9f588`,
			'index.js': `7c0e79d9c671c0bbf0b47f6421b071df353f55d71563e24f648b80886a0f856d`,
			'manifest.js': `e992ddfdd89de1f0177364fd782f7334775852b1589e0e9074afa922d39af3ad`,
		},
	},
};
export default manifest;
