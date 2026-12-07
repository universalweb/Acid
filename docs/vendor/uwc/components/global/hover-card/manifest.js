/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `hover-card`,
	tag: `ui-hover-card`,
	className: `UIHoverCard`,
	dirName: `hover-card`,
	version: `1.2.2`,
	description: `ui-hover-card — content that appears on hover/focus. A touch does not open it from the enter; focus still does. Slots: name="trigger"; default = card body. openDelay / closeDelay in ms. Surface is \`popover="manual"\` (top-layer) so it escapes preview clip. HideOnScroll dismisses on stage / page scroll, Escape dismisses by key.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-hover-card>
  <span slot="trigger">Ada</span>
  <p>Wrote the notes.</p>
</ui-hover-card>`,
			js: ``,
		},
		{
			title: `To the end`,
			html: `<ui-hover-card .state.side=\${'end'} .state.openDelay=\${100} .state.closeDelay=\${80}>
  <span slot="trigger">Ada</span>
  <p>Wrote the notes.</p>
</ui-hover-card>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes for the card surface. aria.label names the dialog; give it one when the card holds controls.`,
		},
		{
			name: `side`,
			type: `string`,
			default: `'bottom'`,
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
			description: `The side of the trigger: start, end, block-start or block-end, with left, right, top and bottom as their aliases.`,
		},
		{
			name: `align`,
			type: `string`,
			default: `'start'`,
			values: [
				`start`,
				`center`,
				`end`,
			],
			description: `Where the card lines up along that side: start, center or end.`,
		},
		{
			name: `openDelay`,
			type: `number`,
			default: `200`,
			description: `Milliseconds of hover or focus before the card opens.`,
		},
		{
			name: `closeDelay`,
			type: `number`,
			default: `150`,
			description: `Milliseconds after the pointer and focus leave before it closes.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `True while the card is showing. The surface writes it. Writing it opens or closes the card, as on ui-dialog.`,
		},
	],
	slots: [
		{
			name: `trigger`,
			description: `The element the card describes: a link, an avatar, a name.`,
			sample: `<ui-text .state.text=\${'Ana Ruiz'}></ui-text>`,
		},
		{
			name: `default`,
			description: `Card body. It may hold controls, such as a ui-profile-card with a Follow button.`,
			sample: `<ui-text .state.text=\${'Designs the components and the way they move.'}></ui-text>`,
		},
	],
	cssVars: [
		{
			name: `--hover-card-padding`,
			default: `0.85rem 1rem`,
			description: `Surface padding. Set 0 when the body brings its own padding, such as a card.`,
		},
	],
	events: [
		{
			name: `hover-card:open`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `hover-card:close`,
			data: {
				open: `boolean`,
				returnValue: `string`,
			},
		},
	],
	sections: [
		{
			title: `Interactive content`,
			body: `The surface is a non-modal dialog (role="dialog", no aria-modal), not a tooltip, because it may hold controls. It stays open while either the pointer or focus is on it: leaving with the pointer does not close it while focus is inside, and tabbing out does not close it while the pointer rests on it. Tab moves from the trigger into the card in document order. Escape closes it through the layer stack, and scrolling the page closes it; when focus was inside the card, it goes back to the trigger, and the card does not reopen for that focus. Focus inside is found by walking from the focused control across shadow roots to this host's light child: Chromium does not carry :focus-within from the top-layer surface up to the host.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6af388145daebc8e7eaa7a1bfade03516316de7bef312f49d502f9d04752a08e`,
			'index.css': `f8a3647af801e5a7751e113570741dfe5dacc18afef6bc3281492ae7b37e1d9f`,
			'index.js': `2c63aec74ecf1ab93450286bec48e28328303b3ab380ba1da1aca27fe0d0e681`,
			'manifest.js': `b3de6bfaa858bfbcb6397bcc3832b24a0acfde610fcae060d232ed0d0ae4218a`,
		},
	},
};
export default manifest;
