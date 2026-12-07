/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `notification-center-item`,
	tag: `ui-notification-center-item`,
	className: `NotificationCenterItem`,
	dirName: `notification-center-item`,
	version: `1.4.1`,
	description: `One row in the notification center. A press emits notification:activate. The row's actions end in a slim vertical-dots trigger: a press builds a small card with Dismiss, which emits notification:remove. readToggle adds a mark read or mark unread control first in that card, which emits notification:toggle and leaves seen to the host. copy adds the copy icon just before the trigger, and it copies the heading and the message. createdAt paints how long ago the row landed, as a link to link that acts as the row (a press emits notification:activate), or to timeLink when the row gives a different one, which the router follows. avatar and user paint the social variant: a face ahead of the text and the name before the heading; neither keeps the general row. kind is the group the panel's kind filter sorts the row under. progress paints a bar under the message while something runs: its fill and percent follow value, and a value that is not a number sweeps.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-notification-center-item
  .state.itemId=\${'note-1'}
  .state.heading=\${'Quote'}
  .state.message=\${'The quote settled.'}
  .state.itemType=\${'success'}
  @notification:activate=\${this.handleOpen}></ui-notification-center-item>`,
			js: `// notification:activate detail.data is id.
static state = {
  opened: '',
};
handleOpen(domEvent) {
  this.state.opened = domEvent.detail.data.id;
}`,
		},
		{
			title: `Remove`,
			html: `<ui-notification-center-item
  .state.itemId=\${'note-1'}
  .state.heading=\${'Quote'}
  .state.message=\${'The quote settled.'}
  @notification:remove=\${this.handleRemove}></ui-notification-center-item>`,
			js: `// notification:remove detail.data is id.
static state = {
  gone: '',
};
handleRemove(domEvent) {
  this.state.gone = domEvent.detail.data.id;
}`,
		},
		{
			title: `Read toggle and time`,
			html: `<ui-notification-center-item
  .state.itemId=\${'note-1'}
  .state.heading=\${'Quote'}
  .state.message=\${'The quote settled.'}
  .state.createdAt=\${this.state.createdAt}
  .state.seen=\${this.state.seen}
  .state.readToggle=\${true}
  @notification:toggle=\${this.handleToggle}></ui-notification-center-item>`,
			js: `// notification:toggle detail.data is id, seen.
static state = {
  createdAt: Date.now() - 300000,
  seen: false,
};
handleToggle(domEvent) {
  this.state.seen = domEvent.detail.data.seen;
}`,
		},
		{
			title: `Progress`,
			html: `<ui-notification-center-item
  .state.itemId=\${'download-1'}
  .state.heading=\${'Downloading'}
  .state.message=\${'1.2 GB of 3.4 GB · 12 MB/s'}
  .state.progress=\${this.state.progress}></ui-notification-center-item>`,
			js: `// The host writes progress as the work moves. value null sweeps.
static state = {
  progress: { value: 35, max: 100, label: 'model.gguf' },
};`,
		},
	],
	attributes: [
		{
			name: `itemId`,
			type: `string`,
			default: `null`,
			description: `The id on notification:activate and notification:remove.`,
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
			description: `Shows the copy icon immediately before the more trigger. It copies the heading and the message.`,
		},
		{
			name: `muted`,
			type: `boolean`,
			default: `false`,
			description: `True marks the row muted.`,
		},
		{
			name: `seen`,
			type: `boolean`,
			default: `false`,
			description: `False marks the row unseen: a wash of its accent and a full-weight title.`,
		},
		{
			name: `createdAt`,
			type: `number`,
			default: `0`,
			description: `When the row landed, in epoch ms. The row paints Now, 12m, 5h, 3d, then the day, with the full date and time as its tooltip. 0 paints no time.`,
		},
		{
			name: `timeLabel`,
			type: `string`,
			default: `''`,
			description: `The host's own short time words. They win over the words createdAt derives, so a host that keeps its ages current writes them here.`,
		},
		{
			name: `readToggle`,
			type: `boolean`,
			default: `false`,
			description: `Shows the read toggle first in the more card, before Dismiss. It reads Mark as read while unseen and Mark as unread once seen. A press emits notification:toggle with the seen it asks for and changes nothing itself.`,
		},
		{
			name: `moreOpen`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `True from the press on the more trigger until its card has closed. Only then is the card in the row. The row writes it; a page does not.`,
		},
		{
			name: `avatar`,
			type: `string`,
			default: `''`,
			description: `The address of a photo. With avatar or user the row paints the social variant: the photo, the user's name before the message, and the time beside the name. Neither keeps the general row.`,
		},
		{
			name: `user`,
			type: `string`,
			default: `''`,
			description: `The name of the person behind the notification, shown before the message in the social variant. Without a photo the first letter stands in.`,
		},
		{
			name: `kind`,
			type: `string`,
			default: `''`,
			description: `The group ui-notification-panel's kind filter sorts the row under. Blank falls back to itemType.`,
		},
		{
			name: `link`,
			type: `string|object`,
			default: `null`,
			description: `Where the notification goes: an address, { href }, or { route, params, query } that the router turns into an address. null has none. The row's own link acts as a press on the row: a plain click activates it, and a click with a modifier key opens a tab.`,
		},
		{
			name: `timeLink`,
			type: `string|object`,
			default: `null`,
			description: `Where the time goes, in the same forms as link. null follows link. An empty string leaves the time plain. A press on it goes there without activating the row.`,
		},
		{
			name: `progress`,
			type: `object`,
			default: `null`,
			description: `A bar under the message while something runs, with its percent beside it. null paints no bar. The host rewrites it as the work moves and sets it back to null when the work ends.`,
			fields: [
				{
					name: `value`,
					type: `number`,
					optional: true,
					description: `The fill, between 0 and max. A value that is not a number sweeps, for work whose size is not known yet.`,
				},
				{
					name: `max`,
					type: `number`,
					optional: true,
					description: `The high end of value. 100 when it is absent or not above 0.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The bar's name for a screen reader. Blank uses the heading.`,
				},
				{
					name: `showValue`,
					type: `boolean`,
					optional: true,
					description: `false hides the percent beside the bar, for a message that already says it. The bar then draws at its own height.`,
				},
			],
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `The names of the read toggle and the more menu, key by key over { markRead: 'Mark as read', markUnread: 'Mark as unread', more: 'More', dismiss: 'Dismiss' }.`,
			fields: [
				{
					name: `markRead`,
					type: `string`,
					optional: true,
					description: `The name of the control that marks the item read.`,
				},
				{
					name: `markUnread`,
					type: `string`,
					optional: true,
					description: `The name of the control that marks the item unread.`,
				},
				{
					name: `more`,
					type: `string`,
					optional: true,
					description: `The name of the vertical-dots trigger.`,
				},
				{
					name: `dismiss`,
					type: `string`,
					optional: true,
					description: `The name of the control that dismisses the row.`,
				},
			],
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
			name: `notification:remove`,
			data: {
				id: `string`,
			},
		},
		{
			name: `notification:toggle`,
			data: {
				id: `string`,
				seen: `boolean`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-12-01`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `fd7f49aebb520042ef57d020df5711738a6718a30461eb131fd2f8feb9957157`,
			'index.css': `97874ae12358df4560a5e102a56e1ccf7769ae3be60774c60890b2ae3e7492b5`,
			'index.js': `fb1603efd8b3d4763fc7d4bbd889e0895a78c58a5f2871b4d51401927a0a12d5`,
			'manifest.js': `e0b0c8c2a5a870aa8fa0cd2c37174dd39b81dc45b2c90c29acf2c313dafc1380`,
		},
	},
};
export default manifest;
