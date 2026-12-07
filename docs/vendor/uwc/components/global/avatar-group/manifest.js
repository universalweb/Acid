/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `avatar-group`,
	tag: `ui-avatar-group`,
	className: `UIAvatarGroup`,
	dirName: `avatar-group`,
	version: `1.1.6`,
	description: `Overlapping avatar stack. Size is a CSS custom property on this host (--avatar-group-size), inherited by children — never copied onto each item. max paints the first N plus a +N overflow chip. Each face shows its person's name on hover, and the +N chip lists the hidden names.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-avatar-group .state.size=\${'md'} .state.max=\${3}
    .state.items=\${[{ name: 'Ada' }, { name: 'Grace' }, { name: 'Alan' }, { name: 'Nix' }]}>
  </ui-avatar-group>`,
			js: `  import { UIAvatarGroup } from './index.js';
  const host = new UIAvatarGroup({
    size: 'md',
    max: 3,
    items: [{ name: 'Ada' }, { name: 'Grace' }],
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Avatar state objects passed as-is to ui-avatar via list(). Do not put size on them — the group inherits size via --avatar-group-size. A face's hover content is item.tooltip when set (text, or rich content for a hover card), else item.name. An item's href (and target) makes its face a link to that person.`,
			sample: [
				{
					name: `Ada`,
				},
				{
					name: `Grace`,
				},
				{
					name: `Alan`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Keys the face. An empty id uses the name, then the position.`,
				},
				{
					name: `src`,
					type: `string`,
					optional: true,
					description: `The photo. Empty draws initials or the icon.`,
				},
				{
					name: `name`,
					type: `string`,
					optional: true,
					description: `The person. It is the hover text when tooltip is empty, and the initials when initials is empty.`,
				},
				{
					name: `initials`,
					type: `string`,
					optional: true,
					description: `The letters on a face with no photo. Empty derives them from the name.`,
				},
				{
					name: `fill`,
					type: `string`,
					optional: true,
					description: `The initials disc colour. Empty keeps the colour hashed from the name.`,
				},
				{
					name: `radius`,
					type: `string`,
					optional: true,
					description: `circle, rounded, or square. Empty is circle.`,
				},
				{
					name: `ring`,
					type: `boolean`,
					optional: true,
					description: `A ring in the panel colour around the face.`,
				},
				{
					name: `status`,
					type: `string`,
					optional: true,
					description: `A presence dot: online, away, busy, or offline. Empty draws none.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `The count on the corner. Empty draws none.`,
				},
				{
					name: `badgeTone`,
					type: `string`,
					optional: true,
					description: `The badge tone. Empty keeps the badge default.`,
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
					name: `tooltip`,
					type: `string|object`,
					optional: true,
					description: `Hover content. Text is a tooltip. A template or an element is a hover card. Empty uses the name.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `Makes the face a link. An address that could run script stays a plain face.`,
				},
				{
					name: `target`,
					type: `string`,
					optional: true,
					description: `Where href opens. Empty is this page. _blank is a new tab.`,
				},
				{
					name: `interactive`,
					type: `boolean`,
					optional: true,
					description: `A face with no href that still takes a press.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name. It replaces the photo and the initials.`,
				},
				{
					name: `phase`,
					type: `string`,
					optional: true,
					description: `A ring and corner mark. Presence stays on status.`,
				},
				{
					name: `activityIcon`,
					type: `string`,
					optional: true,
					description: `The corner glyph. Empty uses the phase default.`,
				},
				{
					name: `tintIcon`,
					type: `boolean`,
					optional: true,
					description: `Paints the icon face and the corner mark in the phase tone.`,
				},
				{
					name: `tintBorder`,
					type: `boolean`,
					optional: true,
					description: `Paints the ring in the phase tone.`,
				},
				{
					name: `aria`,
					type: `object`,
					optional: true,
					description: `Screen-reader attributes for the status dot. label overrides the status word.`,
				},
			],
		},
		{
			name: `max`,
			type: `number`,
			default: `0`,
			description: `Max faces to paint. 0 = unlimited. Remainder becomes the +N overflow chip.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `xs, sm, md, lg, or xl. Reflected as data-size on the host. Sets --avatar-group-size and --avatar-group-font for the faces. Any other word is md.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `overflow`,
			type: `number`,
			default: `0`,
			description: `Derived count of hidden faces. Not a caller knob.`,
			derived: true,
		},
		{
			name: `visibleItems`,
			type: `array`,
			default: `[]`,
			description: `Derived slice of items for list(). Same object references as items — not an enrichment.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Keys the face. An empty id uses the name, then the position.`,
				},
				{
					name: `src`,
					type: `string`,
					optional: true,
					description: `The photo. Empty draws initials or the icon.`,
				},
				{
					name: `name`,
					type: `string`,
					optional: true,
					description: `The person. It is the hover text when tooltip is empty, and the initials when initials is empty.`,
				},
				{
					name: `initials`,
					type: `string`,
					optional: true,
					description: `The letters on a face with no photo. Empty derives them from the name.`,
				},
				{
					name: `fill`,
					type: `string`,
					optional: true,
					description: `The initials disc colour. Empty keeps the colour hashed from the name.`,
				},
				{
					name: `radius`,
					type: `string`,
					optional: true,
					description: `circle, rounded, or square. Empty is circle.`,
				},
				{
					name: `ring`,
					type: `boolean`,
					optional: true,
					description: `A ring in the panel colour around the face.`,
				},
				{
					name: `status`,
					type: `string`,
					optional: true,
					description: `A presence dot: online, away, busy, or offline. Empty draws none.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `The count on the corner. Empty draws none.`,
				},
				{
					name: `badgeTone`,
					type: `string`,
					optional: true,
					description: `The badge tone. Empty keeps the badge default.`,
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
					name: `tooltip`,
					type: `string|object`,
					optional: true,
					description: `Hover content. Text is a tooltip. A template or an element is a hover card. Empty uses the name.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `Makes the face a link. An address that could run script stays a plain face.`,
				},
				{
					name: `target`,
					type: `string`,
					optional: true,
					description: `Where href opens. Empty is this page. _blank is a new tab.`,
				},
				{
					name: `interactive`,
					type: `boolean`,
					optional: true,
					description: `A face with no href that still takes a press.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name. It replaces the photo and the initials.`,
				},
				{
					name: `phase`,
					type: `string`,
					optional: true,
					description: `A ring and corner mark. Presence stays on status.`,
				},
				{
					name: `activityIcon`,
					type: `string`,
					optional: true,
					description: `The corner glyph. Empty uses the phase default.`,
				},
				{
					name: `tintIcon`,
					type: `boolean`,
					optional: true,
					description: `Paints the icon face and the corner mark in the phase tone.`,
				},
				{
					name: `tintBorder`,
					type: `boolean`,
					optional: true,
					description: `Paints the ring in the phase tone.`,
				},
				{
					name: `aria`,
					type: `object`,
					optional: true,
					description: `Screen-reader attributes for the status dot. label overrides the status word.`,
				},
			],
		},
	],
	slots: [
		{
			name: `default`,
			description: `Composed ui-avatar children when items is empty. Faces past max are hidden on slotchange.`,
		},
	],
	cssVars: [
		{
			name: `--avatar-group-size`,
			description: `Face box size inherited by ui-avatar and the overflow chip.`,
		},
		{
			name: `--avatar-group-font`,
			description: `Face type size inherited by ui-avatar initials and the overflow chip.`,
		},
		{
			name: `--avatar-group-overlap`,
			default: `0.28`,
			description: `How far a face slides under the next one, as a share of the face size. xs is 0.12 and sm is 0.2, so the next face and its ring clear the second initial; md and up are 0.28.`,
		},
		{
			name: `--avatar-ring`,
			default: `2px`,
			description: `Ring width between overlapping faces. Each ui-avatar draws it on its own face, so a square face gets a square ring; the +N chip draws the same ring.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Scope`,
			body: `An overlapping stack of nested ui-avatar children, with max and a "+N" overflow. Size is one group-level CSS custom property: shared group styling inherits, it is not copied onto every item. Each ui-avatar keeps its own radius. RTL comes from logical CSS (margin-inline-start).`,
		},
		{
			title: `Convergence`,
			body: `Composes existing ui-avatar via list('visibleItems', UIAvatar) and the default slot. REJECTED: a second avatar renderer, copying size onto each item, a dedicated overflow avatar with size written onto it (the +N chip is a span that reads the same custom properties).`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `05365a8672d08f27bad199e5241ab6f74761ceb0398d4190932bdfbd3e807b6f`,
			'index.css': `c688d884c27578516bba9fd6a14fd22a44e63edec76759a16a0c244f0dd4068a`,
			'index.js': `d2ab06c7507fd161371fea60fdc2f14cac2cda1cc79372a24ce5e4fe9dd0f93c`,
			'manifest.js': `4cc41fb264249c252af00abe0606a60da64a4557e86a515a35dde38e7d77d694`,
		},
	},
};
export default manifest;
