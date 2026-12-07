/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `floating-panel`,
	tag: `ui-floating-panel`,
	className: `UIFloatingPanel`,
	dirName: `floating-panel`,
	version: `1.8.1`,
	description: `ui-floating-panel — a panel that grows out of its trigger and shrinks back into it. It is a ui-dialog preset: its own trigger, a glass card beside that trigger, and the dialog's window bar and footer bar, both clear on the glass.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-floating-panel .state.text=\${'Filters'} .state.heading=\${'Filter results'}>
  <p>Only my accounts.</p>
</ui-floating-panel>`,
			js: ``,
		},
		{
			title: `A footer`,
			html: `<ui-floating-panel .state.text=\${'Filters'} .state.heading=\${'Filter results'}>
  <p>Only my accounts.</p>
  <div slot="footer"><button type="button">Apply</button></div>
</ui-floating-panel>`,
			js: ``,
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
			description: `The panel title, and the dialog name. Empty leaves the dialog unnamed.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `The panel writes it when the surface opens or closes. The trigger calls toggle(). Writing it opens or closes the panel, as on ui-dialog.`,
		},
		{
			name: `plainTrigger`,
			type: `boolean`,
			default: `false`,
			description: `The trigger slot is the whole look: the trigger button drops its border, fill, padding and hover scale and fills the host's inline size. Set the host to block for a full-width face, such as a progress bar that opens the panel.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The dialog name is the painted heading. An empty heading leaves it unnamed. aria.label overrides it. The close button stays Close.`,
		},
		{
			name: `tabIndex`,
			type: `number`,
			default: `0`,
			description: `The trigger's tab index. -1 takes it out of the Tab order and leaves it to the pointer, as a card that is not its host's Tab stop does.`,
		},
		{
			name: `lazy`,
			type: `boolean`,
			default: `false`,
			description: `True keeps the panel's parts, and anything the owner slots into them, out of the DOM until the panel opens, and lets the parts go once a close has landed. The owner writes that slot as it hears floating-panel:open, and the open waits for it.`,
		},
	],
	slots: [
		{
			name: `trigger`,
			description: `Replaces the trigger words.`,
		},
		{
			name: `default`,
			description: `Panel body.`,
		},
		{
			name: `footer`,
			description: `Actions under the body, at the foot's end. A filled slot shows the foot.`,
		},
	],
	cssVars: [
		{
			name: `--content-rise-step`,
			default: `calc(var(--duration-base) * 0.2)`,
			description: `Delay between the head, the body, and the footer as they rise in over the opening panel: the shared content rise (core/dom/content-rise.css). The default collapses with the duration under reduced motion.`,
		},
		{
			name: `--floating-panel-body-padding`,
			default: `var(--space-4)`,
			description: `The body's padding. 0 lets content run edge to edge; a ui-section in the panel pads nothing of its own, so pad what keeps the text edge yourself.`,
		},
	],
	events: [
		{
			name: `floating-panel:open`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `floating-panel:close`,
			data: {
				open: `boolean`,
				returnValue: `string`,
			},
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `The overlay stays in THIS shadow (NOT a \`<portal>\` — that would orphan the panel's <slot>) and uses \`popover="manual"\` so the native top-layer escapes ancestor overflow. The container springs while header/body/footer rise in over it, one step apart, on the core content rise (core/dom/content-rise.css) — the container-vs-content decomposition.`,
		},
		{
			title: `Escape`,
			body: `An open panel registers on the layer stack through its OverlayController. closing is true from the start of close(), so a key during the leave reaches the layer beneath, and the close button leaves no layer behind.`,
		},
		{
			title: `Content`,
			body: `The panel is the frame. Its body pads the content once. Set --floating-panel-body-padding to 0 for a bleed. A ui-section anywhere in it is a column. It paints nothing, pads nothing, and fills the body, wherever the trigger sits. Never use a ui-surface around the content.`,
		},
		{
			title: `Head and foot`,
			body: `The head is ui-window-title-bar, clear, with the heading and the close. The foot is ui-window-footer-bar, clear, and the footer slot fills its end region, on the body's inline edge. Both are the dialog's bars: they keep their height and draw the popup's hairline, and the head wears the mono face on the small text, sentence case. The head's close (window-title-bar:close) closes the panel, and the bar's event stays inside it.`,
		},
	],
	related: [`ui-window-title-bar`, `ui-window-footer-bar`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `339fcb88b991d0266de27fd5c5e9d3683516475b1a96c2ccf6a24453ced82689`,
			'index.css': `61cd770336fd029b144d1d408c2529a10a7a9766b1b124e4a6779fe28c862997`,
			'index.js': `6f41296cac6dbfab97d5e24d4823b07724376711c9fa89c46cba987f1ed1ac45`,
			'manifest.js': `f4581ac3eb9058d20806dab6a7631edefb523de3e3cba5499fbde8acf6e58dd3`,
		},
	},
};
export default manifest;
