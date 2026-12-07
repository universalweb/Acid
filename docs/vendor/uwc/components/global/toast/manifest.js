/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `toast`,
	tag: `ui-toast`,
	className: `UIToast`,
	dirName: `toast`,
	version: `1.0.7`,
	description: `Viewport toast stack. Host owns items; show() pushes. AppShell provides the listening host; mount your own listen:true ui-toast only outside an AppShell. An empty host is marked but not shown, and joins the top layer with its first item.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-button @button:click=\${this.handleSave}>Save</ui-button>
<ui-toast
  .show(\${this.state.notice})
  @toast:show=\${this.handleShown}></ui-toast>`,
			js: `// toast:show detail.data is id, item.
// .show(spec) pushes one toast. An empty spec pushes nothing, so the first patch stays quiet.
static state = {
  notice: {},
  shown: 0,
};
handleSave() {
  this.state.notice = {
    title: 'Saved',
    itemType: 'success',
  };
}
handleShown(domEvent) {
  this.state.shown = domEvent.detail.data.id;
}`,
		},
		{
			title: `An action`,
			html: `<ui-button @button:click=\${this.handlePublish}>Publish</ui-button>
<ui-toast
  .show(\${this.state.notice})
  @toast:action=\${this.handleAction}></ui-toast>`,
			js: `// toast:action detail.data is id. The toast dismisses itself after the event.
// toast:dismiss detail.data is id.
static state = {
  notice: {},
  acted: 0,
};
handlePublish() {
  this.state.notice = {
    title: 'Published',
    actionLabel: 'Undo',
  };
}
handleAction(domEvent) {
  this.state.acted = domEvent.detail.data.id;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Visible toast rows. Host-owned; show() unshifts and trims to limit. Each row's id is unique across every ui-toast on the page.`,
			sample: [
				{
					id: 1,
					toastId: 1,
					title: `Published`,
					description: `The board is live.`,
					itemType: `success`,
					timeout: 0,
				},
				{
					id: 2,
					toastId: 2,
					title: `Saved`,
					description: `Your draft is stored.`,
					itemType: `default`,
					timeout: 0,
				},
				{
					id: 3,
					toastId: 3,
					title: `Check the pump`,
					description: `The loop pressure is low.`,
					itemType: `warning`,
					timeout: 0,
				},
			],
		},
		{
			name: `position`,
			type: `string`,
			default: `bottom-center`,
			values: [
				`bottom-center`,
				`bottom-start`,
				`bottom-end`,
				`top-center`,
				`top-start`,
				`top-end`,
			],
			description: `Viewport corner: bottom-center | bottom-start | bottom-end | top-center | top-start | top-end.`,
		},
		{
			name: `limit`,
			type: `number`,
			default: `5`,
			description: `Max visible toasts; older entries drop off the front.`,
		},
		{
			name: `listen`,
			type: `boolean`,
			default: `false`,
			description: `When true, delegate toast:notify on the document bus and push via show(). AppShell provides the listening host; mount your own listen:true ui-toast only outside an AppShell. Never listens to toast:show.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--toast-gap`,
			default: `0.75rem`,
			description: `Room between toasts once the stack is expanded.`,
		},
		{
			name: `--toast-peek`,
			default: `0.55rem`,
			description: `How far a toast behind the front one stays in view.`,
		},
	],
	events: [
		{
			name: `toast:show`,
			data: {
				id: `number`,
				item: `object`,
			},
		},
		{
			name: `toast:dismiss`,
			data: {
				id: `number`,
			},
		},
		{
			name: `toast:action`,
			data: {
				id: `number`,
			},
		},
		{
			name: `toast:notify`,
			data: {
				message: `string`,
				title: `string`,
				itemType: `string`,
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
					description: `Toast fields: title, description, itemType, timeout, actionLabel, position.`,
				},
			],
			returns: `number|null`,
			description: `Push a toast and emit toast:show. Returns its id, unique across every ui-toast on the page, or null when both title and description are empty.`,
		},
		{
			name: `promise`,
			params: [
				{
					name: `task`,
					type: `Promise`,
					description: `Async work.`,
				},
				{
					name: `labels`,
					type: `object`,
					optional: true,
					description: `loading, success and error copy. success and error may be text or a function of the result or the error.`,
				},
			],
			returns: `Promise`,
			description: `Show a loading toast, then a success or error toast. Resolves or rejects with the task.`,
		},
	],
	sections: [
		{
			title: `Inbound notify`,
			body: `listen:true is the shared inbound channel. Publishers emit toast:notify { message|title, itemType|type, description?, timeout? }. The handler calls show(), which emits toast:show outbound. Those names stay distinct so show() cannot recurse. The host ignores a toast:notify whose detail.source is itself. AppShell provides the listening host; mount your own listen:true ui-toast only outside an AppShell — each ui-toast self-promotes to the top layer, so a second listening host doubles every toast.`,
		},
		{
			title: `Inside an open modal dialog`,
			body: `Everything outside an open modal dialog is inert, so a toast under the page would paint over the dialog and take no press. While a ui-modal or ui-media-lightbox is open as a modal, every ui-toast outside its dialog lends its toasts to the stack that dialog holds (its layer outlet). That stack paints them at the corner of the stack that showed the newest, where their close and action take presses. The toasts stay in their own stack's items, toast:dismiss and toast:action fire from that stack, and each toast keeps the time it had left. When the dialog closes, each stack paints its toasts again. With two modal dialogs open, the newest one paints them. A ui-toast inside the open dialog paints its own.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `e043c2fdf544d308fd16ac5aac5ce29c78fb62b23767d1250cf06b9f771a397b`,
			'index.css': `8fc67c3cfcc8177ead1675fc92137a9eabffabeb37416e9b2e76fe5cc2dc23b0`,
			'index.js': `735745f4875c1f14a92f6ef63b5fdc0b3b01c5584b0592fd60c57d5d0af6f583`,
			'manifest.js': `fce4d592171c2e32b22b74907b5fb1f7631fd609e7f59b2b43577d8e0df33564`,
		},
	},
};
export default manifest;
