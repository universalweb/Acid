/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `morph`,
	tag: `ui-morph`,
	className: `UIMorph`,
	dirName: `morph`,
	version: `1.0.2`,
	description: `ui-morph — A button that opens a window growing out of itself, which shrinks back into the button when it closes. It is a ui-dialog with its own trigger and the grow entrance, so the window takes any of the dialog's places and ways: in the middle, hung from the top, along an edge, over the button or beside it with an arrow, as a modal or as a window the page stays usable around. openFrom(element) grows it out of any other element instead, such as a tile or a menu row.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-morph .state.text=\${'Details'} .state.heading=\${'Node details'}>
  <p>Public key and address.</p>
</ui-morph>`,
			js: ``,
		},
		{
			title: `A sheet along an edge`,
			html: `<ui-morph .state.text=\${'Activity'} .state.heading=\${'Activity'} .state.placement=\${'edge'} .state.side=\${'end'}>
  <p>The last day of transfers.</p>
</ui-morph>`,
			js: ``,
		},
		{
			title: `Beside the button`,
			html: `<ui-morph .state.text=\${'Filters'} .state.heading=\${'Filter results'} .state.mode=\${'floating'} .state.placement=\${'anchor'} .state.showArrow=\${true} .state.backdrop=\${'clear'}>
  <p>Only my accounts.</p>
</ui-morph>`,
			js: ``,
		},
		{
			title: `A trigger face`,
			html: `<ui-morph .state.heading=\${'Node details'}>
  <span slot="trigger">Details ▸</span>
  <p>Public key and address.</p>
</ui-morph>`,
			js: ``,
		},
		{
			title: `From another element`,
			html: `<ui-item .state.heading=\${'Validator #7'} .state.interactive=\${true} @item:select=\${this.handleItemSelect}></ui-item>
<ui-morph #details .state.heading=\${'Validator #7'}>
  <p>Uptime 99.98%.</p>
</ui-morph>`,
			js: `// item:select detail.data is { value, heading }; detail.source is the ui-item pressed.
handleItemSelect(domEvent) {
  this.refs.details.openFrom(domEvent.detail.source);
}`,
		},
	],
	attributes: [
		{
			name: `text`,
			type: `string`,
			default: `'Open'`,
			description: `The trigger's words. A face in the trigger slot takes their place. The dialog name stays the heading.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The window bar's title, and the dialog name. Empty leaves the dialog unnamed.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `Opens and closes the window, as on every dialog. The trigger, open(), toggle() and openFrom() write it, and every close writes it back to false.`,
		},
		{
			name: `entrance`,
			type: `string`,
			default: `'grow'`,
			values: [
				`edge`,
				`grow`,
				`diagonal`,
				`swing`,
				`tilt`,
				`iris`,
				`rise`,
			],
			description: `How the window comes in and goes. edge slides in from the side, grow grows out of the trigger, and a page also takes diagonal, swing, tilt, iris and rise. Empty plays the window's own enter and leave, and at the edge it slides. Any other word slides once the window is at the edge.`,
		},
		{
			name: `placement`,
			type: `string`,
			default: `'center'`,
			values: [
				`center`,
				`top`,
				`edge`,
				`over`,
				`anchor`,
			],
			description: `Where the window sits, any of the dialog's places: center, top, edge (along one side, see side), over (over the trigger, at least as wide as it) or anchor (beside the trigger, on side, lined up by align). An open window moves to a new place in one box morph.`,
		},
		{
			name: `side`,
			type: `string`,
			default: `''`,
			values: [
				`start`,
				`end`,
				`block-start`,
				`block-end`,
				`left`,
				`right`,
				`top`,
				`bottom`,
			],
			description: `The side for edge and anchor: start, end, block-start or block-end, with left, right, top and bottom as their aliases. Empty is end at the edge and block-end (below) beside the trigger.`,
		},
		{
			name: `mode`,
			type: `string`,
			default: `''`,
			values: [`modal`, `floating`],
			description: `modal locks the page behind a dim backdrop while the window is open; floating keeps the page usable around it. Empty reads modal. An open window changes way at once, without a close.`,
		},
		{
			name: `backdrop`,
			type: `string`,
			default: `''`,
			values: [`dim`, `clear`],
			description: `The layer behind the window: dim, or clear, which draws nothing while a press outside still closes the window. Empty is the way's own: a modal dims, and a floating window has none.`,
		},
		{
			name: `showClose`,
			type: `boolean`,
			default: `true`,
			description: `The close control in the window bar. On by default, so the window always shows its bar and a way out besides Escape.`,
		},
		{
			name: `plainTrigger`,
			type: `boolean`,
			default: `false`,
			description: `The trigger slot is the whole look: the trigger button drops its border, fill, padding and hover scale and fills the host's inline size. Put a visually hidden name in an icon-only face.`,
		},
		{
			name: `tabIndex`,
			type: `number`,
			default: `0`,
			description: `The trigger's tab index. -1 takes it out of the Tab order and leaves it to the pointer.`,
		},
		{
			name: `anchor`,
			type: `Element|null`,
			default: `null`,
			description: `An element the window grows out of in place of the trigger, held by reference. openFrom(element) writes it. While one is set the trigger hides, and the window sits at that element for placement over or anchor.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes for the window. Its name is the painted heading, and aria.label overrides it. The close button stays Close.`,
		},
	],
	slots: [
		{
			name: `trigger`,
			description: `Replaces the trigger words.`,
		},
		{
			name: `(default)`,
			description: `The window body. It scrolls, under the window bar and the footer bar.`,
		},
		{
			name: `header-start`,
			description: `The start of the window bar.`,
		},
		{
			name: `header-center`,
			description: `The middle of the window bar, on the window's centre line.`,
		},
		{
			name: `header-end`,
			description: `The end of the window bar, just inside the close. For header actions.`,
		},
		{
			name: `footer-start`,
			description: `The start of the footer bar.`,
		},
		{
			name: `footer-center`,
			description: `The middle of the footer bar.`,
		},
		{
			name: `footer-end`,
			description: `The end of the footer bar, for the actions that end the task.`,
		},
		{
			name: `footer`,
			description: `The end of the footer bar as well, after footer-end: the name a drawer's foot takes.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `morph:open`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `morph:cancel`,
		},
		{
			name: `morph:close`,
			data: {
				open: `boolean`,
				returnValue: `string`,
			},
		},
		{
			name: `morph:maximize`,
			data: {
				maximized: `boolean`,
			},
		},
		{
			name: `morph:minimize`,
			data: {
				minimized: `boolean`,
			},
		},
		{
			name: `morph:fullscreen`,
			data: {
				fullscreen: `boolean`,
			},
		},
	],
	methods: [
		{
			name: `open`,
			description: `Open the window, growing out of the trigger, or out of the anchor while one is set. An open window stays as it is.`,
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
			description: `Close the window. It shrinks back into the box it grew out of.`,
		},
		{
			name: `toggle`,
			description: `Open the window, or close it while it is open. The trigger calls it on each press.`,
		},
		{
			name: `openFrom`,
			params: [
				{
					name: `element`,
					type: `Element`,
					description: `The element to grow from. It becomes the anchor.`,
				},
			],
			returns: `boolean`,
			description: `Open the window growing out of an element outside it, such as a tile or a menu row, or move an open window to it. The trigger hides while that element is the anchor. True when this call opened the window; false when it was open and only moved.`,
		},
	],
	sections: [
		{
			title: `The dialog`,
			body: `ui-morph is a ui-dialog preset: the same element with its own trigger, the grow entrance and the close on by default. Every key, slot, method and custom property of ui-dialog is its own, so it moves, resizes, maximizes, takes a footer bar or opens lazily the same way. Its events are the dialog's under its own name: morph:open, morph:cancel, morph:close and the window events. They do not bubble: listen on the element, or on the host whose template draws it.`,
		},
		{
			title: `Trigger`,
			body: `The trigger is a button drawn before the dialog, in the page's flow: the host sits inline and stays while the window is closed. Its words are text, and a face in the trigger slot takes their place inside the button's frame. plainTrigger makes that face the whole look. A press opens the window and the next press closes it. Over a backdrop the scrim covers the button and takes that second press, so one press is still one close. The button names the window it opens (aria-haspopup) and says whether it is open (aria-expanded).`,
		},
		{
			title: `Growing`,
			body: `The window grows out of the trigger's box as it opens, on the core grow, and its head, body and foot rise in over the grow, one step apart, so the content never shows stretching. As it closes it shrinks back into the last box the trigger, or the anchor, drew, so it still lands where that element was once it has left the layout. The grow takes 380 ms and the shrink 260 ms on a spring. entrance '' plays the dialog's own enter and leave instead.`,
		},
		{
			title: `Places`,
			body: `placement is the dialog's, so one ui-morph can open any of its shapes, and an open window moves between them in one box morph. center, the default, is a window in the middle of the view. edge is a panel along one side of the view (side). over opens a card in place over the trigger, at least as wide as it, kept inside the view. anchor opens a card beside the trigger, with an arrow pointing at it under showArrow, on the other side when it would leave the view. With mode floating the page stays usable around the window, and a floating card at the trigger closes when a scroller around it scrolls.`,
		},
		{
			title: `Anchored`,
			body: `openFrom(element) grows the window out of any element instead of the trigger, so one ui-morph serves every place that asks for it: a tile, a menu row, a toolbar button. The element becomes the anchor, and for over and anchor the window sits at it. The trigger hides while an anchor is set, so a host that only opens the window by script shows nothing in its own place. An open window called again glides to the new element. A close shrinks into the last box the element drew.`,
		},
		{
			title: `Focus`,
			body: `A modal window locks the page behind it, so Tab stays inside, and focus moves into the window as it opens. Escape, the backdrop and the close button close it. Every close hands focus back, without a scroll, to what had it before the window opened, or to the trigger or the anchor when that was nothing.`,
		},
	],
	related: [
		`ui-dialog`,
		`ui-modal`,
		`ui-floating-panel`,
		`ui-popover`,
		`ui-morph-drawer`,
		`ui-expandable-card`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `bb6c290a5da7283a30d42d605fbc035632b0ee47f046dd91b76e67745e5b8a8b`,
			'index.js': `116e958bfdbb4c906066cd1c417bcb84970ff33aa3745bc54d5a8bbe2df752a7`,
			'manifest.js': `973200295841c6e11f7fe5b14a9fa9cdd995fbe76971eeb8323eacb3c922e286`,
		},
	},
};
export default manifest;
