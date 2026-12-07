/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `card`,
	tag: `ui-card`,
	className: `UICard`,
	dirName: `card`,
	version: `1.4.7`,
	description: `ui-card — A content card: a media banner, a header with an avatar and a heading, a body, and a row of actions. The header also carries a subheading and a trailing action, and the card is composed on ui-surface for tone, elevation, border and radius.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-card .state.heading=\${'North'} .state.subheading=\${'Ridge'}>
  <p>A quiet trail.</p>
</ui-card>`,
			js: ``,
		},
		{
			title: `Stacked`,
			html: `<ui-card
  .state.heading=\${'North'}
  .state.headerLayout=\${'stacked'}>
  <p>A quiet trail.</p>
</ui-card>`,
			js: ``,
		},
		{
			title: `Hover border`,
			html: `<ui-card .state.heading=\${'North'} .state.hoverBorder=\${true}>
  <p>The border takes the theme's hover colour under the pointer.</p>
</ui-card>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Title text, an h3. A filled header slot replaces it.`,
			sample: `Atlas Rig`,
		},
		{
			name: `subheading`,
			type: `string`,
			default: `''`,
			description: `Line under the title. A filled header slot replaces it.`,
		},
		{
			name: `headerLayout`,
			type: `string`,
			default: `'row'`,
			description: `row keeps the avatar, titles and header action on one line. stacked puts the titles full width below. Any other word is row.`,
			values: [`row`, `stacked`],
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `The whole card's link. The heading becomes the anchor and its cover fills the card, which wears the interactive look. A blank or unsafe value leaves a plain card, and so does a card with no heading or with a filled header slot in its place: there is no anchor then.`,
		},
		{
			name: `interactive`,
			type: `boolean`,
			default: `false`,
			description: `Pointer cursor and the surface's interactive look. It adds no click handling.`,
		},
		{
			name: `hoverBorder`,
			type: `boolean`,
			default: `false`,
			description: `The border takes the theme's hover colour while the pointer is over the card or focus is inside it (ui-surface hoverBorder). A linked card always has it, in --card-link-border.`,
		},
		{
			name: `surfaceState`,
			type: `object`,
			default: `{ tone: 'panel', padding: 'none', radius: 'lg', border: true, elevation: '1' }`,
			description: `State for the composed ui-surface. Override any key. edge is a tone (accent, success, warning, danger, info, neutral): the surface paints that bar. The card has no edge key of its own.`,
			fields: [
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The surface tone. The card default is panel.`,
					values: [
						`transparent`,
						`neutral`,
						`subtle`,
						`panel`,
						`popup`,
						`inverse`,
						`success`,
						`warning`,
						`danger`,
						`info`,
						`accent`,
						`ink`,
					],
				},
				{
					name: `fill`,
					type: `string`,
					optional: true,
					description: `The surface fill. Empty keeps the surface default.`,
					values: [`wash`, `solid`],
				},
				{
					name: `padding`,
					type: `string`,
					optional: true,
					description: `The surface padding. The card default is none, so each region pads itself.`,
					values: [
						`none`,
						`xs`,
						`sm`,
						`md`,
						`lg`,
						`xl`,
					],
				},
				{
					name: `radius`,
					type: `string`,
					optional: true,
					description: `The corner radius. The card default is lg.`,
					values: [
						`none`,
						`sm`,
						`md`,
						`lg`,
						`xl`,
						`full`,
					],
				},
				{
					name: `elevation`,
					type: `string`,
					optional: true,
					description: `The shadow step. The card default is 1.`,
					values: [
						`0`,
						`1`,
						`2`,
						`3`,
					],
				},
				{
					name: `border`,
					type: `boolean`,
					optional: true,
					description: `A hairline around the surface. The card default is on.`,
				},
				{
					name: `edge`,
					type: `string`,
					optional: true,
					description: `A tone bar: accent, success, warning, danger, info, or neutral. Empty draws none.`,
					values: [
						`accent`,
						`success`,
						`warning`,
						`danger`,
						`info`,
						`neutral`,
					],
				},
				{
					name: `edgeSide`,
					type: `string`,
					optional: true,
					description: `The side the bar sits on. The surface default is top.`,
					values: [
						`top`,
						`bottom`,
						`start`,
						`end`,
					],
				},
				{
					name: `flowBorder`,
					type: `string`,
					optional: true,
					description: `The flowing border: hover, always, auto, or beam. Empty draws none.`,
				},
				{
					name: `interactive`,
					type: `boolean`,
					optional: true,
					description: `The card sets this from its own flag and from href, so a value here does not stick.`,
				},
				{
					name: `hoverBorder`,
					type: `boolean`,
					optional: true,
					description: `The card sets this from its own flag and from href, so a value here does not stick.`,
				},
			],
		},
		{
			name: `image`,
			type: `string`,
			default: `''`,
			description: `A cover picture in the media region. It fills the region at its own shape and crops from the centre. The region opens for it with nothing slotted. Empty draws none.`,
		},
		{
			name: `imageAlt`,
			type: `string`,
			default: `''`,
			description: `The name of the cover picture. Empty marks it decorative.`,
		},
		{
			name: `images`,
			type: `array`,
			default: `[]`,
			description: `When set, the media region is a gallery, and it opens with nothing slotted. Each entry is { src, alt? }.`,
			fields: [
				{
					name: `src`,
					type: `string`,
					description: `The picture address.`,
				},
				{
					name: `alt`,
					type: `string`,
					optional: true,
					description: `The picture name. Empty is decorative.`,
				},
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Names the picture for a lightbox selection. Empty matches on src.`,
				},
			],
		},
		{
			name: `slideshow`,
			type: `boolean`,
			default: `false`,
			description: `Forwarded to that gallery.`,
		},
		{
			name: `headerSlotted`,
			type: `boolean`,
			default: `false`,
			description: `Written when the avatar, header, or header-action slot has content. A page does not bind it.`,
			derived: true,
		},
		{
			name: `headingReplaced`,
			type: `boolean`,
			default: `false`,
			description: `Written while the header slot has content, which replaces the text heading and its link. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [
		{
			name: `media`,
			description: `Edge-to-edge banner above the header. A slotted img, video or picture covers the region.`,
		},
		{
			name: `avatar`,
			description: `Leading face in the header.`,
		},
		{
			name: `header`,
			description: `Replaces the heading and subheading, keeping the avatar and header action beside it.`,
		},
		{
			name: `header-action`,
			description: `Trailing control in the header.`,
		},
		{
			name: `default`,
			description: `Body content. An empty slot hides the body, so a header-only card keeps the gap under the header and above the actions without an empty box.`,
		},
		{
			name: `actions`,
			description: `Footer row of controls.`,
		},
	],
	cssVars: [
		{
			name: `--card-image-aspect`,
			default: `16 / 9`,
			description: `The cover picture's shape where the media region has no height of its own.`,
		},
		{
			name: `--card-padding-inline`,
			default: `var(--surface-padding-inline)`,
			description: `Inline padding of every text region, so the header, body and actions share one edge.`,
		},
		{
			name: `--card-header-padding-block-start`,
			default: `var(--surface-padding-block)`,
			description: `Space above the header.`,
		},
		{
			name: `--card-body-padding-block`,
			default: `var(--surface-padding-block)`,
			description: `Space above and below the body.`,
		},
		{
			name: `--card-actions-padding-block-end`,
			default: `var(--surface-padding-block)`,
			description: `Space below the actions row.`,
		},
		{
			name: `--card-link-border`,
			default: `color-mix(in oklab, var(--cyan, var(--teal)) 55%, transparent)`,
			description: `A linked card's hover border: the frame's border while the pointer is over the card or focus is inside it. The card sets it as the surface's --surface-hover-border.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `This is the opposite of ui-surface (a blank Paper) and distinct from ui-panel (a titled section whose header joins a heading and subheading) and ui-expandable-card (a MorphSurface). Optional regions (media, avatar, header-action, actions) collapse when their slot is empty, so an empty slot adds no chrome. \`heading\`/\`subheading\` avoid the native \`title\`/\`open\` prop-name footgun.`,
		},
		{
			title: `Header`,
			body: `The header shows when there is title text or when the avatar, header or header-action slot is filled. isSlotFilled is the check. A flattened read of an unassigned slot returns that slot's own fallback, so an unassigned slot never counts as filled: the header slot's fallback is the text titles, and those titles do not open the header by themselves. A composite that forwards its own slot into a card region (\`<slot name="banner" slot="media">\`) opens that region only when something is assigned through it.`,
		},
		{
			title: `Height`,
			body: `A card is as tall as its content. When a grid or a flex row stretches the host, the surface fills that height: the body takes the spare room and the actions sit on the foot. Cards in one row share a height, and a card with a solid fill leaves no strip under it. In a row that shrinks, a card keeps the minimum width of its content.`,
		},
		{
			title: `Shadow and clipping`,
			body: `The surface draws the card's shadow: surfaceState.elevation at rest, and the hover lift when interactive is set. The card never clips its surface, so both paint outside the card. Set surfaceState.elevation to '0' for a flat card. A box that clips and holds a card (a scroll area, a collapsed panel) cuts the shadow at its own edge, so give it padding as deep as the shadow. Content is clipped by the surface frame, and only while that frame has a radius or a border: a card with radius none and no border clips nothing, and its container bounds it.`,
		},
		{
			title: `A card that is a link`,
			body: `href makes the heading the card's anchor, and its cover (the core .stretched-link rule) fills the card: a press anywhere that is not a control follows the link, a press on the heading does too, and a modified or a middle click opens a new tab. A linked card takes the surface's hover border in the link colour: under a pointer, or while focus is inside the card, the frame lights its border (--card-link-border), and the heading underlines under the pointer or while the link has keyboard focus; the surface also takes its interactive look. The avatar, the header action, the actions row and the image gallery sit above the cover and keep their own press. Body content sits under it, so a control in the body sets position: relative and a z-index of 2 from the page's sheet. With a slotted header, put an anchor with class stretched-link in it to get the same cover. A card that is a link needs no Open button.`,
		},
		{
			title: `Parts and tokens`,
			body: `image, media, header, heads (the titles box), body and actions are exposed with part. image is the cover picture. The padding tokens are declared on the host, so slotted content inherits them: a composite can read --card-header-padding-block-start to pull an avatar up over the media. A container-driven layout styles the parts from outside, for example \`ui-card::part(heads) { order: 0; flex-basis: auto; }\` to undo stacked.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6536e2019b512ed0c6310072f645cd84bab4db8d2f46979fc1b962f7faefdb90`,
			'index.css': `b20c2abd32807d0a8df4e13d3aa47be710630a8b19084c758297efc9f1c931e4`,
			'index.js': `5998b4cd26669b2dea9477f3952e62bcc767b951c4af4267f75e3afc211335cd`,
			'manifest.js': `b23e0072e2c43f19d491f5d8abfd1f945a092824fe7c6b4dd5a2d238e85a5237`,
		},
	},
};
export default manifest;
