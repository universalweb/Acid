/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `morph-drawer`,
	tag: `ui-morph-drawer`,
	className: `UIMorphDrawer`,
	dirName: `morph-drawer`,
	version: `2.0.3`,
	description: `ui-morph-drawer — A button that opens a drawer growing out of itself, a full-height sheet at the end edge that shrinks back into the button on close. It is a trigger and a ui-drawer with the grow entrance, so it takes every drawer option through drawerState. openFrom(anchor) grows it out of any element instead, such as a tile or a menu row.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-morph-drawer .state.text=\${'Details'} .state.heading=\${'Node details'}>
  <p>Public key and address.</p>
</ui-morph-drawer>`,
			js: ``,
		},
		{
			title: `A trigger`,
			html: `<ui-morph-drawer .state.heading=\${'Node details'}>
  <span slot="trigger">Details</span>
  <p>Public key and address.</p>
</ui-morph-drawer>`,
			js: ``,
		},
		{
			title: `Drawer options`,
			html: `<ui-morph-drawer .state.text=\${'Activity'} .state.heading=\${'Activity'} .state.drawerState=\${this.state.activityDrawer}>
  <p>The last day of transfers.</p>
</ui-morph-drawer>`,
			js: `static state = {
  activityDrawer: { side: 'start', resizable: true },
};`,
		},
	],
	attributes: [
		{
			name: `text`,
			type: `string`,
			default: `'Open'`,
			description: `Trigger words. The trigger slot replaces them. The dialog name stays the heading.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The drawer title, and the dialog name. Empty leaves the dialog unnamed.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `Read only. Mirrors the drawer from its drawer:open and drawer:close. Writing it does not open the drawer: open(), openFrom(element) and the trigger do.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes, forwarded to the drawer. The dialog name is the painted heading. An empty heading leaves it unnamed. aria.label overrides it. The close button stays Close.`,
		},
		{
			name: `anchor`,
			type: `Element`,
			default: `null`,
			description: `An element outside the drawer that it grows out of and shrinks back into, held by reference. openFrom(element) writes it. It gets no listener. While one is set the trigger is hidden (see Anchored).`,
		},
		{
			name: `opener`,
			type: `Element`,
			default: `null`,
			description: `A button handed over to be the trigger, held by reference and forwarded to the drawer, which listens to it. While one is set the trigger is hidden.`,
		},
		{
			name: `drawerState`,
			type: `object`,
			default: `{}`,
			description: `Every other ui-drawer option (side, size, resizable, variant, entrance, dragToClose…), merged over the defaults: variant plain, side end, headAlign start, entrance grow. heading, aria and opener come from this component's own keys.`,
		},
	],
	slots: [
		{
			name: `trigger`,
			description: `Replaces the trigger words.`,
		},
		{
			name: `default`,
			description: `Drawer body.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `drawer:open`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `drawer:close`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `drawer:after-close`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `drawer:resize`,
			data: {
				size: `number`,
			},
		},
	],
	methods: [
		{
			name: `open`,
			description: `Open the drawer. It grows out of the element it last grew from, or slides in from its edge before it has grown from any.`,
		},
		{
			name: `close`,
			description: `Close the drawer. It shrinks back into the element it grew out of.`,
		},
		{
			name: `toggle`,
			description: `Close the drawer when it is open, else open it.`,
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
			description: `Open the drawer growing out of an element outside it, such as a tile or a menu row. The trigger hides while that element is the anchor. True when this call opened it; false when it was already open.`,
		},
		{
			name: `dismiss`,
			params: [
				{
					name: `reason`,
					type: `string`,
					optional: true,
					description: `Why it closes. escape is refused while dismissable is false, and the call then returns false.`,
				},
			],
			description: `The reader closed the drawer from its chrome: Escape, the scrim, a press outside, or the close button. This calls close.`,
		},
	],
	sections: [
		{
			title: `The drawer`,
			body: `This component is a trigger and a ui-drawer, and every drawer behaviour is the drawer's own: the grow entrance, drag to close, the scrim, Escape, the focus trap, sides, size and resize. Its methods are the drawer's names: \`open()\`, \`close()\`, \`toggle()\`, \`openFrom(element)\` and \`dismiss(reason?)\`, which return what the drawer's do. The drawer's events leave this host as they are.

The look is the drawer's plain variant at the end side: a sheet flush to the wall along its whole height, 26rem across, with the mono face on the small text and a start-aligned title. As it grows, the head and then the body rise in over the morph.`,
		},
		{
			title: `Anchored`,
			body: `\`openFrom(anchor)\` grows the drawer out of any element, so one drawer serves every place that asks for it: a tile, a menu row, a toolbar button. It returns true when that call opened the drawer and false when it was already open. The drawer still lands at the edge; only the box it grows from and shrinks into changes. While an anchor is set the trigger is hidden, so a host that only opens it by script shows nothing in its own place. A close shrinks the drawer into the last box the anchor drew, so a row of a launcher that closed on the press still gives the drawer a place to return to. The anchor gets no listener: a launcher that calls openFrom itself never opens the drawer twice. \`opener\` is the key for a button handed over to be the trigger.`,
		},
		{
			title: `Focus`,
			body: `The drawer is modal: its scrim dims the page. As it opens a FocusTrap moves focus to its first control and keeps Tab inside it. The drawer is shown as openFrom returns, so a host that opens it on a form can move focus to its first field right after, and the trap leaves it there. Every close (the close button, the scrim, Escape) lets the trap go and hands focus back, without scrolling, to what had it before the drawer opened, or to the element it grew out of when that was nothing.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-16`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2d6abb9b62621d42b905e11cb5e661a23e8f7d89487be5731d1cbec677de1c42`,
			'index.css': `476bdf13c053226aca5f1d277850440d01a1edec16261766154c746cef5f4799`,
			'index.js': `982a4fca8450d6007ea9d5c8be63cbf0d2ec74eb669dd8ad9cbccdc198fade3d`,
			'manifest.js': `f4e66e07528af65fba98422bb5b1e24de3058291af81839afe45a52eb7f8f34d`,
		},
	},
};
export default manifest;
