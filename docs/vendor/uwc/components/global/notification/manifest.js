/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `notification`,
	tag: `ui-notification`,
	className: `UINotification`,
	dirName: `notification`,
	version: `1.0.5`,
	description: `ui-notification — toast stack + history pane. An empty host is marked but not shown, and joins the top layer with its first item or when its centre opens.`,
	examples: [
		{
			title: `Show`,
			html: `<button type="button" @click=\${this.handleShow}>Show</button>
<ui-notification #notices @notification:show=\${this.handleShown}></ui-notification>`,
			js: `// notification:show detail.data is id.
static state = {
  shown: 0,
};
handleShow() {
  this.refs.notices?.show({
    heading: 'Quote',
    message: 'The yard is open.',
  });
}
handleShown(domEvent) {
  this.state.shown = domEvent.detail.data.id;
}`,
		},
		{
			title: `Open`,
			html: `<button type="button" @click=\${this.handleOpen}>Open</button>
<ui-notification
  #notices
  .state.centerOpen=\${this.state.open}
  @notification-panel:close=\${this.handleClose}></ui-notification>`,
			js: `// notification-panel:close detail.data is open.
static state = {
  open: false,
};
handleOpen() {
  this.state.open = true;
}
handleClose() {
  this.state.open = false;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The notices. show() adds one at the front. Each is { id, itemId, heading, message, itemType, timeout, autoRemove, muted, seen, createdAt }; itemId is unique across every ui-notification on the page. Muted notices stay in the list and drop off the stack.`,
			sample: [
				{
					id: 1,
					itemId: 1,
					heading: `Build finished`,
					message: `The site is up.`,
					itemType: `success`,
					timeout: 0,
					muted: false,
					seen: false,
				},
				{
					id: 2,
					itemId: 2,
					heading: `Review`,
					message: `Two comments are waiting.`,
					itemType: `info`,
					timeout: 0,
					muted: false,
					seen: false,
				},
				{
					id: 3,
					itemId: 3,
					heading: `Payment failed`,
					message: `The card was declined.`,
					itemType: `danger`,
					timeout: 0,
					muted: false,
					seen: true,
				},
			],
		},
		{
			name: `position`,
			type: `string`,
			default: `'top-end'`,
			values: [
				`top-end`,
				`top-start`,
				`bottom-end`,
				`bottom-start`,
			],
			description: `The stack corner: top-end, top-start, bottom-end, or bottom-start. Anything else becomes top-end.`,
		},
		{
			name: `clickAction`,
			type: `string`,
			default: `'hide'`,
			description: `What a press on a notice does. hide keeps it in the pane. remove drops it from the list.`,
		},
		{
			name: `centerOpen`,
			type: `boolean`,
			default: `false`,
			description: `True shows the history pane and hides the stack. openCenter() writes it true and closeCenter() writes it false. The pane emits notification-panel:close with open when it closes.`,
		},
		{
			name: `stackLimit`,
			type: `number`,
			default: `4`,
			description: `How many notices stay in a column. Past this the stack layers the rest behind the front one.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--stack-limit`,
			default: `4`,
			description: `Written from stackLimit. A page sets stackLimit.`,
		},
	],
	events: [
		{
			name: `notification:show`,
			data: {
				id: `number`,
			},
		},
	],
	methods: [
		{
			name: `show`,
			params: [
				{
					name: `spec`,
					type: `object`,
					optional: true,
					description: `Notice fields. message is required.`,
				},
			],
			returns: `number|null`,
			description: `Add a notice and emit notification:show. Returns its id, unique across every ui-notification on the page, or null when message is empty.`,
		},
		{
			name: `openCenter`,
			description: `Open the notification center.`,
			trigger: true,
		},
	],
	sections: [
		{
			title: `Inside an open modal dialog`,
			body: `Everything outside an open modal dialog is inert, so a notice under the page would paint over the dialog and take no press. While a ui-modal or ui-media-lightbox is open as a modal, every ui-notification outside its dialog lends its notices to the stack that dialog holds (its layer outlet). That stack paints them at the corner of the stack that showed the newest, where a press, hide and close reach them; each goes back to the stack that owns the notice, so items stay in that stack and every timer keeps the time it had left. While a stack lends, openCenter, closeCenter, toggleCenter and the notification-center bus open the centre inside the dialog, listing the lent notices, and its clear and delete act on the stacks that own them. When the dialog closes, each stack paints its notices again. A ui-notification inside the open dialog paints its own.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `326f8be4b1395256aec34be1adef628c5962402079a6bf66ab07e0d14a2c3c4e`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `c1051b55bbd488cb555a7a47e3b97ca791c4243548611fa5c8ac3f8eb67efef2`,
			'manifest.js': `f722f5624f0762a7c2dfd1c79e88863c066a60c20aa1fb9a770290fe55a277f2`,
		},
	},
};
export default manifest;
