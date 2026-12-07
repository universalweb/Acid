/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `pulldown`,
	tag: `ui-pulldown`,
	className: `UIPullDown`,
	dirName: `pulldown`,
	version: `2.0.5`,
	description: `A full-screen sheet that drops from the top edge and is pulled back up to close. It is ui-drawer's top-sheet preset: open is the overlay boolean, and Escape, a press on the frost and a drag up close it through pulldown:toggle, the page-wide message every pulldown answers.`,
	examples: [
		{
			title: `Basic`,
			html: `<button type="button" @click=\${this.handleOpen}>Menu</button>
<ui-pulldown
  .state.open=\${this.state.open}
  @pulldown:toggle=\${this.handleToggle}>
  <nav>
    <a href="/">Home</a>
    <a href="/notes">Notes</a>
  </nav>
</ui-pulldown>`,
			js: `// pulldown:toggle detail.data is open. Escape, the backdrop and a drag up all send open false.
static state = {
  open: false,
};
handleOpen() {
  this.state.open = true;
}
handleToggle(domEvent) {
  this.state.open = domEvent.detail.data.open;
}`,
		},
		{
			title: `From another component`,
			html: `<button type="button" @click=\${this.handleMenu}>Menu</button>
<ui-pulldown>
  <nav>
    <a href="/">Home</a>
    <a href="/notes">Notes</a>
  </nav>
</ui-pulldown>`,
			js: `// pulldown:toggle is a page-wide message. Every mounted pulldown writes its own open from it.
handleMenu() {
  this.emit('pulldown:toggle', {
    open: true,
  });
}`,
		},
	],
	attributes: [
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `Whether the sheet is down. A parent may write it. Escape, a press on the backdrop and a drag up close the sheet and emit pulldown:toggle with open false.`,
			trigger: true,
		},
		{
			name: `handlePosition`,
			type: `string`,
			default: `'bottom'`,
			values: [
				`bottom`,
				`top`,
				`none`,
			],
			description: `Where the grab handle sits: bottom, top, or none (hidden). The bottom handle gives the whole viewport height of travel. It sets the drawer's handle: bottom is inner, top is outer, none is none.`,
		},
		{
			name: `dragToClose`,
			type: `boolean`,
			default: `true`,
			description: `Dragging the handle, or the frost, up closes the sheet. The slotted content never starts a drag. false turns the gesture off.`,
		},
		{
			name: `sharedDrag`,
			type: `boolean`,
			default: `true`,
			description: `The sheet's drag goes on the bus as pulldown:dragstart, pulldown:drag and pulldown:dragend, and a bar's drag on the same messages moves the sheet. false keeps the drag to itself.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `The sheet's content.`,
			sample: `<ui-text .state.text=\${'Three cards moved since you last looked.'}></ui-text>`,
		},
	],
	cssVars: [
		{
			name: `--pulldown-shadow`,
			default: `0 12px 32px rgb(0 0 0 / 0.45)`,
			description: `Shadow under the sheet.`,
		},
		{
			name: `--pulldown-handle-size`,
			default: `1.75rem`,
			description: `Height of the handle strip, and the room the sheet keeps clear for it on that edge.`,
		},
		{
			name: `--pulldown-handle-width`,
			default: `2.5rem`,
			description: `Width of the grab bar.`,
		},
		{
			name: `--pulldown-handle-thickness`,
			default: `0.25rem`,
			description: `Thickness of the grab bar.`,
		},
		{
			name: `--pulldown-handle-color`,
			default: `color-mix(in oklab, var(--text-main) 32%, transparent)`,
			description: `Color of the grab bar.`,
		},
	],
	events: [
		{
			name: `pulldown:toggle`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `pulldown:dragstart`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `pulldown:drag`,
			data: {
				progress: `number`,
				barTop: `number`,
				delta: `number`,
			},
		},
		{
			name: `pulldown:dragend`,
			data: {
				open: `boolean`,
			},
		},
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
	],
	methods: [
		{
			name: `open`,
			description: `Open the pulldown and emit drawer:open. It shows the sheet before it returns, so the caller can move focus inside. An open pulldown stays as it is.`,
		},
		{
			name: `close`,
			params: [
				{
					name: `reason`,
					type: `string`,
					optional: true,
					description: `Why it closes. escape is refused while dismissable is false, and the call then returns false.`,
				},
			],
			description: `Close the pulldown and emit drawer:close. A closed pulldown stays as it is.`,
		},
		{
			name: `toggle`,
			description: `Close the pulldown when it is open, else open it.`,
		},
		{
			name: `openFrom`,
			params: [
				{
					name: `element`,
					type: `Element`,
					description: `The element to grow from. The close shrinks back into the last box it drew.`,
				},
			],
			returns: `boolean`,
			description: `Open the pulldown growing out of an element's box, whatever its entrance. True when this call opened it; false when it was already open.`,
		},
		{
			name: `dismiss`,
			params: [
				{
					name: `reason`,
					type: `string`,
					optional: true,
					description: `Why it closes. escape while dismissable is false returns false and emits nothing.`,
				},
			],
			description: `Emit pulldown:toggle with open false, so every mounted pulldown and a bar close together.`,
		},
	],
	sections: [
		{
			title: `Built on ui-drawer`,
			body: `\`UIPullDown extends UIDrawer\`. The drawer draws the sheet, runs the drag on its one dragSnap engine, settles it, traps focus, takes Escape and lays the scrim. This class sets the drawer's defaults and keeps the pulldown's contract. The defaults: side \`block-start\` at \`size: '100%'\`, variant \`plain\`, a \`clear\` backdrop, \`sharedDrag\` on, no close button and no head. Every other ui-drawer option applies too, and the sheet also emits the drawer's own events.

The sheet fills the view with no margin. Its frost lets a press through to the clear scrim behind it, so a press on the frost closes the sheet and a drag on it pulls the sheet up. The handle and the slotted content take their own presses, and the content never starts a drag. The content pads itself: the drawer's body adds no padding. Opens and closes run on the snap clock, \`--duration-snap\` on \`--ease-spring\`, the clock a bar snaps on.`,
		},
		{
			title: `The bus`,
			body: `\`pulldown:toggle { open }\` is the page-wide message: every mounted pulldown answers it, whatever it names. A message without \`open\` toggles. The pulldown settles its own closes on it: Escape, a press on the frost and a press outside emit \`pulldown:toggle\` with \`open: false\`, and the message closes every pulldown. A drag of the sheet emits it when it settles, \`open\` true on a spring back too, so a bar that rode the sheet's edge snaps home. Writing \`open\` emits nothing.

A drag of the sheet publishes \`pulldown:dragstart { open }\`, \`pulldown:drag { progress, barTop, delta }\` and \`pulldown:dragend { open }\`. \`barTop\` is the viewport y of the sheet's bottom edge, which a bar pins itself under. \`progress\` is how open the sheet is, 1 at rest open. A bar that publishes the same messages moves the sheet: on \`pulldown:drag\` the sheet's bottom edge sits on \`barTop\`, and the bar's \`pulldown:toggle\` or \`pulldown:dragend\` settles it.`,
		},
		{
			title: `Top layer`,
			body: `The drawer's sheet is the popover. It is shown before \`data-open\` paints, and hidden once the panel's leave settles. The host is \`display: contents\`. Escape closes an open pulldown through the layer stack, one layer per press, so a menu open inside it closes first.`,
		},
	],
	related: [
		`ui-drawer`,
		`ui-page-slide`,
		`ui-backdrop`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `98d710ce12eab436e7205d90c14ce92c0cd7bcd52032d57ee9a4a97bddb58643`,
			'index.css': `95cd5da58b34701ebcba03805839447189d6f02c03a312c1cc0b004de3aba253`,
			'index.js': `d38dfea0b8df5fd3550fef60ebe32d63ded5fdd23d3c50b5af1ec9b71dc4f130`,
			'manifest.js': `c6fdc8965fccc2f206accbaef4bca8fd48b41f537f9117b18fb9b8fa7e6ddad6`,
		},
	},
};
export default manifest;
