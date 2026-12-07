/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `popover`,
	tag: `ui-popover`,
	className: `UIPopover`,
	dirName: `popover`,
	version: `1.10.6`,
	description: `ui-popover — compact morph popover. Grows from its trigger; transparent outside-click catcher (no page dim). On a touch the press alone opens and closes it. triggerIcon makes the trigger icon-only: just the icon, with no padding, border or fill, laid out like a bare icon in its row.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-popover .state.text=\${'Details'} .state.heading=\${'City'}>
  <p>Sydney</p>
</ui-popover>`,
			js: `// A click opens the panel against the trigger.
// The heading is City. The default slot's text is Sydney.`,
		},
		{
			title: `In a button row`,
			html: `<ui-popover
  .state.text=\${'Effort'}
  .state.triggerIcon=\${'gauge'}
  .state.triggerVariant=\${'ghost'}
  .state.triggerTone=\${'inherit'}
  .state.triggerSize=\${'xs'}
  .state.heading=\${'Effort'}>
  <p>Medium</p>
</ui-popover>`,
			js: `// A click opens the panel. The trigger is a ghost icon button at xs, the face ui-ai-prompt's effort control uses.`,
		},
	],
	attributes: [
		{
			name: `text`,
			type: `string`,
			default: `'Open'`,
			description: `Trigger words. The trigger slot paints them. The dialog name uses them when heading is empty. With triggerIcon they name the trigger instead of painting.`,
		},
		{
			name: `triggerIcon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name for an icon-only trigger. The button shows just the icon and drops its padding, border and fill (the plain rule), and the host lays out as a flex box, so no text line adds space under the icon. A text tooltip names the trigger, else text does. The trigger slot still overrides the face.`,
		},
		{
			name: `triggerIconSize`,
			type: `string`,
			default: `'sm'`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
			description: `ui-icon size of the icon-only trigger: xs, sm, md, lg or xl.`,
		},
		{
			name: `triggerVariant`,
			type: `string`,
			default: `''`,
			values: [
				`solid`,
				`outline`,
				`ghost`,
				`link`,
				`icon`,
			],
			description: `Empty keeps the framed popover trigger. A button variant such as ghost paints the trigger with the framework button face, in triggerTone at triggerSize, so it can sit in a row of ghost icon buttons. With triggerIcon the trigger is the square icon-only face, and its glyph is 1.05em, the same size as the icon buttons beside it. ui-ai-prompt's effort control uses ghost, inherit and xs.`,
		},
		{
			name: `triggerTone`,
			type: `string`,
			default: `'neutral'`,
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
			description: `Button tone when triggerVariant is set. Ignored while triggerVariant is empty.`,
		},
		{
			name: `triggerSize`,
			type: `string`,
			default: `'sm'`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
			description: `Button size when triggerVariant is set.`,
		},
		{
			name: `tooltip`,
			type: `string|ComponentPartialTemplate|ComponentHTMLTemplate|Element`,
			default: `''`,
			description: `Tooltip on the trigger. Text shows a tooltip and names an icon-only trigger. Rich content (a this.partial template, an html template or an element) opens a hover card.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Painted title. It is the dialog name.`,
		},
		{
			name: `plainTrigger`,
			type: `boolean`,
			default: `false`,
			description: `The trigger slot is the whole look: the trigger button drops its border, fill, padding and hover scale. Put a visually-hidden name in an icon-only face.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `Painted under the heading. When set, it describes the dialog (aria-describedby).`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `ui-icon name painted before the heading, in the same row.`,
		},
		{
			name: `dialogRole`,
			type: `string`,
			default: `'dialog'`,
			description: `The surface role: dialog, or alertdialog for a prompt that waits on an answer, as ui-confirm-popup sets it. Any other value is dialog.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The dialog name is the painted heading, or the trigger text. aria.label overrides it.`,
		},
		{
			name: `anchor`,
			type: `Element`,
			default: `null`,
			description: `An element outside the popover that the surface grows from and sits beside, held by reference. While one is set the popover draws no trigger of its own. openFrom(anchor) writes it and opens.`,
		},
		{
			name: `side`,
			type: `string`,
			default: `'bottom'`,
			values: [
				`top`,
				`bottom`,
				`left`,
				`right`,
			],
			description: `The edge of the trigger the surface opens on: top, bottom, left or right. It flips to the opposite edge when the surface would leave the screen and that side fits. Any other value is bottom.`,
		},
		{
			name: `align`,
			type: `string`,
			default: `'center'`,
			values: [
				`start`,
				`center`,
				`end`,
			],
			description: `Where the surface lines up along that edge: start, center or end. Any other value is center.`,
		},
		{
			name: `offset`,
			type: `number`,
			default: `8`,
			description: `The gap between the trigger and the surface, in pixels.`,
		},
		{
			name: `showArrow`,
			type: `boolean`,
			default: `false`,
			description: `An arrow stands out of the edge that faces the trigger and points at its middle (see Arrow).`,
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
			description: `True keeps the surface's parts, and anything the owner slots into them, out of the DOM until the popover opens, and lets the parts go once a close has landed. The owner writes that slot as it hears popover:open, and the open waits for it.`,
		},
	],
	slots: [
		{
			name: `trigger`,
			description: `Replaces the trigger face. With triggerIcon the slot still overrides the icon.`,
		},
		{
			name: `default`,
			description: `The card body, under the heading and the description.`,
		},
	],
	cssVars: [
		{
			name: `--popover-card-min-inline-size`,
			default: `11rem`,
			description: `The floor of the card's width beside its anchor, never more than its container's width. A card of icons alone sets it low so it hugs them. The card is never wider than 20rem, or than the viewport less 2rem.`,
		},
	],
	events: [
		{
			name: `popover:open`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `popover:close`,
			data: {
				open: `boolean`,
				returnValue: `string`,
			},
		},
	],
	sections: [
		{
			title: `Escape`,
			body: `An open popover registers on the layer stack through its OverlayController. closing is true from the start of close(), so a key during the leave reaches the layer beneath, and closing from the trigger leaves no layer behind.`,
		},
		{
			title: `Arrow`,
			body: `With showArrow on, the surface points at its trigger with the dialog's arrow: a square turned an eighth, half out of the edge that faces the trigger, in the surface's own fill and rim, at the trigger's middle along that edge. ui-popover draws it at 0.55rem, so its tip stays inside the default 8px offset, and keeps it 14px from either corner of that edge (arrowInset), so it clears the 6px round and still points near the middle of a short trigger. It moves to the other edge with a flip, and points at the anchor that openFrom sets.`,
		},
		{
			title: `Scrolling`,
			body: `The heading, the description and the content scroll in a ui-scroll-area, up to 60% of the viewport's height or 24rem, whichever is less, with the surface's room inside it, so its edge fade passes over room rather than words. While the content overflows, the wheel stays in it at either end, so reading to the end never scrolls the page under the popover. The surface itself does not scroll, so nothing clips the arrow.`,
		},
		{
			title: `Anchored`,
			body: `\`openFrom(anchor)\` opens the popover against any element: the surface grows from that element and sits beside it, and the popover's own trigger is hidden while an anchor is set. On a popover that is already open it moves the surface to the new element. It returns true when that call opened the surface and false when it only moved it, so a caller resets its content only on a fresh open. One popover can serve many elements this way: ui-task-board opens one for every created-date icon. Clear \`anchor\` to show the trigger again. openFrom is the dialog's, so a close shrinks into the last box the anchor drew.`,
		},
		{
			title: `Room`,
			body: `A surface above or below its anchor that fits that side or the opposite one keeps its natural height, and computeAnchor flips it when it must. One taller than the room on both sides takes the roomier side and caps its scroll area to that room (fitRoom writes --popover-room on #surface; core/dom/anchor.js roomOn measures it), so its body scrolls inside the viewport instead of running past the edge. Each placement measures again, so a surface that fits after a resize or a shorter body drops the cap. A surface beside its anchor (left, right) keeps its side.`,
		},
		{
			title: `Focus`,
			body: `The popover is not modal: opening it leaves focus where it was, and Tab may leave the surface. A close hands focus back, without scrolling, when the surface held it: to what had focus as it opened, else the anchor, else the trigger. A control inside the surface pressed and then closed with Escape, or a press on the backdrop that dropped focus to the page body, both land back on the tile or button it opened from. A hover leave, or a close after another node took focus, moves nothing. The rule is the dialog's.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `15b06876c56ca99971918afaa3680ec39ad7bbdbe65385527af9fb38bb361aaf`,
			'index.css': `63bab653037c010efda6906ba77411007591950223d13811950e63428fe92482`,
			'index.js': `12efa9658e85d73420aff41c95ba379003f0d95a5c167e2d86ed3d61fe4a3b21`,
			'manifest.js': `2bbc2c474c8b03678cbf9db22be1041673936d76f8e050423e4587cb297a86f3`,
		},
	},
};
export default manifest;
