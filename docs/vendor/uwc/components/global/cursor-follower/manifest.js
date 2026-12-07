/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `cursor-follower`,
	tag: `ui-cursor-follower`,
	className: `UICursorFollower`,
	dirName: `cursor-follower`,
	version: `1.2.4`,
	description: `ui-cursor-follower — a ring that trails the pointer inside its scope. It grows over a control and shrinks while pressed. A label sits beside the ring. cursor virtual hides the system cursor in the scope and draws one on the pointer. Off on touch, on a coarse pointer and in forced colours.`,
	examples: [
		{
			title: `In a region`,
			html: `<ui-surface data-direction="column" data-gap="md" .state.padding=\${'lg'}>
  <ui-cursor-follower></ui-cursor-follower>
  <p>The ring follows the pointer while it is over this surface.</p>
</ui-surface>`,
			js: `// The scope is the ui-surface the follower sits in.`,
		},
		{
			title: `A label on a target`,
			html: `<ui-surface data-direction="row" data-wrap data-gap="sm" .state.padding=\${'lg'}>
  <ui-cursor-follower></ui-cursor-follower>
  <ui-button .state.text=\${'Open'} data-cursor-text="View"></ui-button>
</ui-surface>`,
			js: ``,
		},
		{
			title: `The whole page, inverted`,
			html: `<ui-cursor-follower .state.scope=\${this.state.scope} .state.blend=\${this.state.blend}></ui-cursor-follower>`,
			js: `static state = {
  scope: 'document',
  blend: 'difference',
};`,
		},
	],
	attributes: [
		{
			name: `scope`,
			type: `string`,
			default: `'parent'`,
			description: `parent follows inside the element the follower sits in. document follows across the window. Any other word is parent.`,
			values: [`parent`, `document`],
		},
		{
			name: `ease`,
			type: `number`,
			default: `0.18`,
			description: `The share of the way to the pointer the ring covers in a 60Hz frame, the same speed at any frame rate. 1 sticks to the pointer.`,
		},
		{
			name: `blend`,
			type: `string`,
			default: `''`,
			description: `Empty paints the ring in its own colour. difference paints it white and inverts whatever it passes over. Any other word paints no blend.`,
			values: [``, `difference`],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Stops following and hides the ring.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Words the label shows anywhere in the scope. A target's data-cursor-text wins. Empty shows the label only over such a target.`,
		},
		{
			name: `labelPlacement`,
			type: `string`,
			default: `'right-center'`,
			description: `A side (right, left, top or bottom) and an align (center, start or end). A side alone uses center. It flips, slides along that side, and falls back to the other axis to stay on screen. Anything else is right-center.`,
			values: [
				`right-center`,
				`right-start`,
				`right-end`,
				`left-center`,
				`left-start`,
				`left-end`,
				`top-center`,
				`top-start`,
				`top-end`,
				`bottom-center`,
				`bottom-start`,
				`bottom-end`,
			],
		},
		{
			name: `cursor`,
			type: `string`,
			default: `'system'`,
			description: `system shows the system cursor and the ring trails it. virtual hides the system cursor in the scope and draws a dot, or the element in the cursor slot, on the pointer. Any other word is system. A text field keeps its caret, and a surface in the top layer keeps the system cursor.`,
			values: [`system`, `virtual`],
		},
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `The pointer is in the scope and the ring shows. The follower writes it from the pointer.`,
			derived: true,
		},
		{
			name: `hover`,
			type: `boolean`,
			default: `false`,
			description: `The pointer is over a control. The follower writes it from the pointer.`,
			derived: true,
		},
		{
			name: `pressed`,
			type: `boolean`,
			default: `false`,
			description: `A button is down. The follower writes it from the pointer.`,
			derived: true,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `The words the label shows. The follower writes them. A target's data-cursor-text wins over label.`,
			derived: true,
		},
		{
			name: `labelSide`,
			type: `string`,
			default: `'right'`,
			description: `The side the label took, after any flip. The follower writes it.`,
			derived: true,
		},
		{
			name: `drawn`,
			type: `boolean`,
			default: `false`,
			description: `The drawn cursor shows: the cursor is virtual and the system cursor is hidden under the pointer. The follower writes it.`,
			derived: true,
		},
	],
	slots: [
		{
			name: `cursor`,
			description: `Replaces the dot when cursor is virtual. The hotspot, the point that is the pointer, is the middle of the dot; --cursor-follower-hotspot-x and --cursor-follower-hotspot-y name another point.`,
			sample: `<ui-icon .state.text=\${'+'} .state.size=\${'sm'}></ui-icon>`,
		},
	],
	cssVars: [
		{
			name: `--cursor-follower-size`,
			default: `2rem`,
			description: `The ring's diameter.`,
		},
		{
			name: `--cursor-follower-color`,
			default: `var(--cyan, var(--teal))`,
			description: `The ring and the label. difference ignores it and paints white.`,
		},
		{
			name: `--cursor-follower-hover-scale`,
			default: `1.75`,
			description: `How much the ring grows over a control.`,
		},
		{
			name: `--cursor-follower-press-scale`,
			default: `0.75`,
			description: `How much the ring or the label shrinks while pressed.`,
		},
		{
			name: `--cursor-follower-hotspot-x`,
			default: `50%`,
			description: `The point of the drawn cursor that is the pointer, across its box. An arrow's tip is 0.`,
		},
		{
			name: `--cursor-follower-hotspot-y`,
			default: `50%`,
			description: `The point of the drawn cursor that is the pointer, down its box. An arrow's tip is 0.`,
		},
		{
			name: `--cursor-follower-dot-size`,
			default: `0.5rem`,
			description: `The diameter of the dot that stands in for the system cursor.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Targets`,
			body: `A control is a link with an href, a button, a form control or its label, a summary, an element with an interactive ARIA role, or one with a tabindex of 0 or more; a disabled one does not count. The nearest element with data-cursor-text wins over any control under it, and over the follower's own label.`,
		},
		{
			title: `Drawn cursor`,
			body: `cursor virtual hides the system cursor over the scope and draws a dot on the pointer, ahead of the ring. An element in the cursor slot takes the dot's place. The hotspot is the middle of the dot; --cursor-follower-hotspot-x and --cursor-follower-hotspot-y name another point, such as an arrow's tip. A text field keeps its caret and the dot fades there, and a surface in the top layer keeps the system cursor. The system cursor stays hidden over the scope (the parent, or the whole document for scope document) while the follower tracks on a device that allows it, so crossing the scope's edge restyles nothing. A drawn cursor replaces the reader's own cursor size and shape, so keep it to a region about the pointer, such as a canvas or a showcase, not a whole app.`,
		},
		{
			title: `Label`,
			body: `The label is a pill of words beside the ring, never under the pointer. It shows label anywhere in the scope, and a target's data-cursor-text wins; empty shows it only over such a target. labelPlacement names a side and an align, right-center unless it names one of those. The tooltip engine places it: it flips to the other side, slides along that side, and falls back to the other axis to stay on screen. It eases to a new place, a fresh show snaps, and it grows out of the edge that faces the ring. Under reduced motion it snaps to each place.`,
		},
		{
			title: `When it shows`,
			body: `Only for a pointer that hovers and points finely, without forced colours, and never for a touch. It hides when the pointer leaves the scope or the window, and steps aside over a modal dialog or an open popover, which would paint under it. The ring is a popover="manual" element, so the top layer places it against the viewport even inside a transformed or contained ancestor.`,
		},
		{
			title: `Motion`,
			body: `The shared pointer feed (core/gestures/pointerTrack.js) runs one animation frame for every follower on the page, only while a pointer moves or a ring is still catching up; a pointer at rest costs no frames. The ring moves by translate and changes by scale and opacity, all on the compositor. Under reduced motion the ring sticks to the pointer and the scale changes are instant.`,
		},
	],
	related: [`ui-parallax`, `ui-hover-card`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `9a35b289883147c776e5af37b6a993dffbb45d30e56342c9843eca84097c6ead`,
			'index.css': `414ba924535f3b1385f6dd0c104d0ee9f45af73348763dee49454f83c25cce10`,
			'index.js': `acfbbb7c77fe0aefa96d55641debb5157454ed36701bba3b0f3190e1362a9fb9`,
			'manifest.js': `dec3cec8b0822656291b69572ce7f6213205c4330258fc92eb3312d5bead240c`,
		},
	},
};
export default manifest;
