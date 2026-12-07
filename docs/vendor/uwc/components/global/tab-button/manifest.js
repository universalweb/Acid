/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `tab-button`,
	tag: `ui-tab-button`,
	className: `UITabButton`,
	dirName: `tab-button`,
	version: `1.7.0`,
	description: `One tab. A press emits tab-button:select and does not flip active. The parent writes active.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-tab-button
  .state.id=\${'overview'}
  .state.label=\${'Overview'}
  .state.icon=\${'layout'}
  .state.active=\${this.state.current === 'overview'}
  @tab-button:select=\${this.handleTab}></ui-tab-button>`,
			js: `// tab-button:select detail.data is id.
static state = {
  current: '',
};
handleTab(domEvent) {
  this.state.current = domEvent.detail.data.id;
}`,
		},
		{
			title: `A label over the face`,
			html: `<ui-tab-button
  .state.id=\${'notes'}
  .state.label=\${'Notes'}
  .state.labelPlace=\${'over'}
  .state.active=\${this.state.current === 'notes'}
  @tab-button:select=\${this.handleTab}></ui-tab-button>`,
			js: `// tab-button:select detail.data is id.
static state = {
  current: '',
};
handleTab(domEvent) {
  this.state.current = domEvent.detail.data.id;
}`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The tab id. The select and hover events carry it.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Glyph name. Empty draws no glyph.`,
			sample: `house`,
		},
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `The selected face. The parent sets this from tab-button:select.`,
		},
		{
			name: `display`,
			type: `string`,
			default: `''`,
			description: `icon shows the glyph only. On a pill strip that face is a circle and the indicator is the same circle. The button sets its own padding, --tab-button-icon-pad at 0.6em so it follows the face's font, and aspect-ratio 1, which keeps the square when the button's minimum block size is taller than the glyph. label shows the words only. icon-label shows both. Empty infers: an icon and a label show both, an icon alone is the icon, and anything else is the label. Any other word infers the same way.`,
			values: [
				``,
				`icon`,
				`label`,
				`icon-label`,
			],
		},
		{
			name: `empty`,
			type: `boolean`,
			default: `false`,
			description: `The tab does not select or hover, and is aria-disabled.`,
		},
		{
			name: `tabStop`,
			type: `boolean`,
			default: `false`,
			description: `Keeps the button in the tab order while it is not active.`,
		},
		{
			name: `color`,
			type: `string`,
			default: `''`,
			description: `Sets the label color. Empty leaves the sheet color.`,
		},
		{
			name: `weight`,
			type: `number`,
			default: `0`,
			description: `A positive number sets the track flex. 0 clears it.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'ghost'`,
			description: `The face. solid fills it. outline draws the stroke. ghost is quiet until hover. link is the text link. icon is the icon face. Empty is ghost. Any other word is set on the face.`,
			values: [
				`solid`,
				`outline`,
				`ghost`,
				`link`,
				`icon`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'sm'`,
			description: `xs, sm, md or lg. Empty is sm. Any other word is set on the face.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `stripSized`,
			type: `boolean`,
			default: `false`,
			description: `The strip sizes the button.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `The face colour. Empty is neutral. Any other word is set on the face.`,
			values: [
				`neutral`,
				`primary`,
				`success`,
				`danger`,
				`warning`,
				`subtle`,
				`muted`,
				`info`,
				`inherit`,
			],
		},
		{
			name: `tickStart`,
			type: `string`,
			default: `''`,
			description: `Text in the start tick under the face.`,
		},
		{
			name: `tickEnd`,
			type: `string`,
			default: `''`,
			description: `Text in the end tick under the face.`,
		},
		{
			name: `labelPlace`,
			type: `string`,
			default: `'in'`,
			description: `in keeps the label in the face. over draws it above the face. Empty is in. Any other word is in.`,
			values: [`in`, `over`],
		},
		{
			name: `stripVariant`,
			type: `string`,
			default: `''`,
			description: `The strip's variant, written onto the host as data-variant. pill, blocks, or generic. Empty clears it. Any other word is set on the host and matches none of these paints.`,
			values: [
				`pill`,
				`blocks`,
				`generic`,
			],
		},
		{
			name: `stripOrientation`,
			type: `string`,
			default: `''`,
			description: `The strip's orientation, written onto the host as data-orientation. horizontal or vertical. Empty clears it, which is the horizontal strip. Any other word is set on the host.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `stripJoin`,
			type: `string`,
			default: `''`,
			description: `The strip's join, written onto the host as data-join. detached or attached. Empty clears it. Any other word is set on the host and matches neither join.`,
			values: [`detached`, `attached`],
		},
		{
			name: `timeGuide`,
			type: `boolean`,
			default: `false`,
			description: `Reflects the strip's time guide.`,
		},
		{
			name: `sized`,
			type: `boolean`,
			default: `false`,
			description: `A blocks strip writes it: this block has the open size, as data-sized on the host. It is the open block, or while a pointer rests on the strip the block that had that size when the pointer came in.`,
		},
		{
			name: `folded`,
			type: `boolean`,
			default: `false`,
			description: `A menu-mode strip writes it: this tab is in the More menu, so the strip keeps the tab hidden. The host reflects it as data-folded.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The tab name. This is not the button text key. It is the hover tooltip only where the face does not show it: an icon-only tab. A tab that shows its label has no tooltip. An item tooltip wins.`,
			sample: `Overview`,
		},
		{
			name: `badge`,
			type: `number|boolean|string`,
			default: `0`,
			description: `A count above zero, true for a dot, or a word that is not a number. A count past 99 shows as 99+. 0, false and an empty string show none.`,
		},
		{
			name: `badgeTone`,
			type: `string`,
			default: `'accent'`,
			description: `The badge's tone. Empty is accent. Any other word is passed to the badge.`,
			values: [
				`neutral`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
			],
		},
		{
			name: `badgeLabel`,
			type: `string`,
			default: `''`,
			description: `What the tab's name says after the name for a shown badge. Empty says the badge's own words. A dot says nothing without one.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `A press is ignored. Inherited from the button base and read by this face.`,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `A press is ignored. Inherited from the button base and read by this face.`,
		},
		{
			name: `data-variant`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `Host attribute the sheet reads for the strip's variant. The button writes it from stripVariant. Empty removes it.`,
		},
		{
			name: `data-orientation`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `Host attribute the sheet reads for the strip's orientation. The button writes it from stripOrientation. Empty removes it.`,
		},
		{
			name: `data-join`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `Host attribute the sheet reads for the strip's join. The button writes it from stripJoin. Empty removes it.`,
		},
		{
			name: `data-time-guide`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `Host attribute the sheet reads for the strip's time guide. The button writes it from timeGuide.`,
		},
		{
			name: `data-sized`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `Host attribute the sheet reads for the open block size. The button writes it from sized.`,
		},
		{
			name: `data-folded`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `Host attribute the sheet reads for a tab kept in the More menu. The button writes it from folded.`,
		},
	],
	slots: [
		{
			name: `lead`,
			description: `Content before the label, inside the button.`,
		},
		{
			name: `default`,
			description: `Content after the label, inside the button.`,
		},
		{
			name: `trail`,
			description: `Content after the default slot, inside the button.`,
		},
	],
	cssVars: [
		{
			name: `--tab-button-radius`,
			default: `var(--radius-sm)`,
			description: `Corner radius of the face.`,
		},
		{
			name: `--tab-button-padding`,
			default: `var(--space-3) var(--space-4)`,
			description: `Padding of the face. An icon face does not read this: it sets --tab-button-icon-pad.`,
		},
		{
			name: `--tab-button-icon-pad`,
			default: `0.6em`,
			description: `Padding of an icon-only face. It is in em so it follows the face's font. aspect-ratio 1 keeps that face square when the button's minimum block size is taller than the glyph.`,
		},
		{
			name: `--tab-button-icon-size`,
			default: `1.2em`,
			description: `Glyph size.`,
		},
		{
			name: `--tab-button-ring-offset`,
			default: `0.125rem`,
			description: `How far the focus ring sits outside the face. A negative value draws it inside, as an open ui-tabs strip does, whose box ends at its tabs and would clip a ring outside them.`,
		},
		{
			name: `--tab-button-start-radius`,
			default: `0`,
			description: `Radius on the start side when a strip joins the buttons.`,
		},
		{
			name: `--tab-button-end-radius`,
			default: `0`,
			description: `Radius on the end side when a strip joins the buttons.`,
		},
		{
			name: `--tab-button-letter-spacing`,
			default: `var(--ui-button-letter-spacing, 0.04em)`,
			description: `A pill tab's letter spacing. The other variants take the button's own, --ui-button-letter-spacing.`,
		},
		{
			name: `--tab-button-text-transform`,
			default: `uppercase`,
			description: `A pill tab's case. The other variants take the button's own, --ui-button-text-transform, which is uppercase unless set.`,
		},
		{
			name: `--tab-button-font`,
			default: `var(--text-sm, 0.8125rem)`,
			description: `The label size in a strip with no size: var(--text-sm) on a pill, var(--text-xs) on the other variants. A sized strip takes the button size's font.`,
		},
		{
			name: `--tab-button-font-family`,
			default: `var(--font-mono, monospace)`,
			description: `Label font. ui-metro sets its display font, so the pivots read as headings.`,
		},
		{
			name: `--tab-button-color`,
			default: `var(--text-muted, rgb(255 255 255 / 0.55))`,
			description: `Label color of a tab that is not selected. The selected tab takes --tab-button-selected-color.`,
		},
		{
			name: `--tab-button-selected-color`,
			default: `var(--text-main)`,
			description: `Label color while the tab is selected.`,
		},
		{
			name: `--tab-button-text-shadow`,
			default: `none`,
			description: `The shadow under the label. A native button drops the shadow its host passes down, so a host that wants one on the words sets it here.`,
		},
	],
	events: [
		{
			name: `tab-button:select`,
		},
		{
			name: `tab-button:hover`,
		},
	],
	methods: [
		{
			name: `displayMode`,
			returns: `string`,
			description: `The parts the tab shows: icon, label, or icon-label. A display of icon, label or icon-label wins. Otherwise an icon and a label show both, an icon alone shows the icon, and anything else shows the label.`,
		},
	],
	sections: [
		{
			title: `Badge`,
			body: `The badge follows the label and the default slot. A count above zero shows that count, and past 99 it shows 99+. True is a dot with no words. A word that is not a number shows as written. Zero, false and empty show none. The tone is accent unless another is named. The tab's name adds the badge after the name, using the words set for it or the badge's own words, and a dot adds nothing unless those words are set. The badge is hidden from that name. An icon-only tab says the same. A vertical strip puts the badge at the end of the row. It is one element, so a new count patches it and it pulses.`,
		},
		{
			title: `Notes`,
			body: `\`display\`: '' (infer) | 'icon' | 'label' | 'icon-label'. \`empty\`: unfilled/null — not selectable. The strip passes variant, orientation, join, the time-guide flag, \`sized\` and \`folded\` through \`rowState\`. This host reflects them as \`data-variant\`, \`data-orientation\`, \`data-join\`, \`data-time-guide\`, \`data-sized\` and \`data-folded\`. A blocks tab's open width, label room and padding follow \`data-sized\`. A menu-mode strip hides a folded tab. \`state.variant\` stays the inner button's chrome. \`tab-button:hover\` sends on a mouse or a pen coming onto the tab; a touch is no hover and sends none. \`focus(options)\` moves focus to the tab's own button and takes the options a native focus() takes.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-24`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `dc10120b4bb0f3666a837a37d024d0007f8a1a7ba4fc7ac497de8183dfebd580`,
			'index.css': `cf4c7c0afb5da82de3448cfbbbf12a0e5213cb75f7a4eb06d1c3e0b679422ddd`,
			'index.js': `ffd1232cb572191974c5d6843ad368619a7eeac86732b37d90e705514a36a06f`,
			'manifest.js': `71f17e390420e660726772879a479a60a4e1de7f92c9450510fc44d71449dffc`,
		},
	},
};
export default manifest;
