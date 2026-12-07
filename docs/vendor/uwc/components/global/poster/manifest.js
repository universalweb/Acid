/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `poster`,
	tag: `ui-poster`,
	className: `UIPoster`,
	dirName: `poster`,
	version: `1.5.2`,
	description: `ui-poster — one captioned poster for a library shelf or a gallery. It renders ui-card. A src is the art, a still that crops itself to ratio. With no src the preview slot is the stage. The caption is a heading, a subheading and a ui-heart-button: in the card, or with layout detached, on the page under the art. Watch progress is a thin rail on the foot of the stage. selected draws the accent ring.`,
	examples: [
		{
			title: `Poster`,
			html: `<ui-poster
  .state.heading=\${'Orbit Nine'}
  .state.subheading=\${'2026'}
  .state.src=\${this.state.art}
  .state.ratio=\${'2/3'}
  .state.progress=\${this.state.progress}
  .state.favorite=\${this.state.favorite}
  @poster:favorite=\${this.handleFavorite}>
  <ui-badge slot="badges" .state.label=\${'4K'}></ui-badge>
</ui-poster>`,
			js: `// poster:favorite detail.data is favorite. The poster asks; the parent writes the flag.
static state = {
  art: '/images/orbit-nine.jpg',
  progress: 40,
  favorite: false,
};
handleFavorite(domEvent) {
  this.state.favorite = domEvent.detail.data.favorite;
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The caption. Empty is art only: no caption and no heart, which is how a hero uses the poster.`,
			sample: `Orbit Nine`,
		},
		{
			name: `subheading`,
			type: `string`,
			default: `''`,
			description: `A second, muted caption line: a year, an artist, a kind.`,
			sample: `2026`,
		},
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `The still. Empty leaves the preview slot as the stage.`,
			sample: `/images/mino-viat-gundum.jpg`,
		},
		{
			name: `ratio`,
			type: `string`,
			default: `''`,
			description: `Width / height of the stage. 2/3 is a film poster and 1/1 an album. Empty keeps the natural shape of a still, and holds a preview at 4/3.`,
		},
		{
			name: `layout`,
			type: `string`,
			default: `'card'`,
			values: [`card`, `detached`],
			description: `card keeps the caption in the card, under the stage. detached takes it out: the card is the art alone and the caption is plain copy on the page under it. Any other value is card.`,
		},
		{
			name: `progress`,
			type: `number`,
			default: `0`,
			description: `0 to 100, the rail on the foot of the stage. 0 leaves it out. Above 100 is 100.`,
		},
		{
			name: `favorite`,
			type: `boolean`,
			default: `false`,
			description: `Fills the heart. The owner writes it back from poster:favorite.`,
		},
		{
			name: `heart`,
			type: `boolean`,
			default: `true`,
			description: `False leaves the heart out of the caption, in either layout.`,
		},
		{
			name: `heartButton`,
			type: `object`,
			default: `{}`,
			description: `The heart's options, any ui-heart-button state: variant, tone, size, circle, tooltip, icon. The heart is sm unless this names a size. favorite sets pressed, and a press still fires poster:favorite.`,
			off: [
				{
					when: {
						heart: [false],
					},
					reason: `Only while the heart shows.`,
				},
			],
			fields: [
				{
					name: `variant`,
					type: `string`,
					optional: true,
					description: `The face. Unset is ghost, and link is the heart alone.`,
					values: [
						`ghost`,
						`solid`,
						`outline`,
						`link`,
					],
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The face's tone. Unset is neutral.`,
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
					name: `size`,
					type: `string`,
					optional: true,
					description: `The button's size. Unset is sm.`,
					values: [
						`xs`,
						`sm`,
						`md`,
						`lg`,
					],
				},
				{
					name: `circle`,
					type: `boolean`,
					optional: true,
					description: `A round face.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `The hover text, which is also the button's name.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The glyph. Another closed shape (star, bookmark) fills the same way.`,
				},
			],
		},
		{
			name: `selected`,
			type: `boolean`,
			default: `false`,
			description: `Draws the accent ring on this poster. The ring is a shadow, so the grid does not shift.`,
		},
		{
			name: `framed`,
			type: `boolean`,
			default: `false`,
			description: `Draws the poster edge and the drop around the preview slot, as for a still, and takes the card border away: a gallery of stills, a portrait's initials. A hero's art gallery is a framed poster.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `The poster's link. The heading becomes the anchor and its cover fills the poster, so a press anywhere on it follows the link; the heart keeps its own press. Keyboard focus rings the art. A blank or unsafe value, or no heading, leaves no link.`,
		},
		{
			name: `hoverBorder`,
			type: `boolean`,
			default: `false`,
			description: `The card's border takes the theme's hover colour while the pointer is over the poster or focus is inside it (ui-card hoverBorder). A poster with art has no card border: its art edge brightens on hover instead.`,
		},
	],
	slots: [
		{
			name: `preview`,
			description: `The stage when src is empty: a mock, an illustration, any authored preview. It fills the stage.`,
		},
		{
			name: `badges`,
			description: `Marks on the top edge of the stage, such as a ui-badge for 4K or a kind. Over a still they are art marks (data-art-marks, effects.css): light ink on a dark ground that frosts the still under it, in every theme.`,
		},
	],
	cssVars: [
		{
			name: `--poster-shadow`,
			default: `a deep drop that follows the theme`,
			description: `The drop under a poster with art. Set it on ui-poster or an ancestor. none removes the drop and keeps the two edge lines.`,
		},
	],
	events: [
		{
			name: `poster:favorite`,
		},
	],
	sections: [
		{
			title: `One chrome`,
			body: `The poster fills ui-card and draws no chrome of its own. The stage is the card media, the caption the header, and the heart the header action. A still is ui-image with aspect set, so the picture crops to the ratio. A preview is held by ui-aspect-ratio. poster:favorite carries { favorite } and the owner writes it back.`,
		},
		{
			title: `Detached caption`,
			body: `layout detached is the library shelf look. The card holds the art and nothing else, so the edge, the drop and the selected ring frame the picture alone. The caption is the same two lines as plain copy on the page, flush with the art's edge, and the heart ends that row. heading, subheading, heart, favorite and poster:favorite work as they do in the card. With no heading there is no row under the art, so an art-only poster is the same in both layouts.`,
		},
		{
			title: `The edge`,
			body: `A poster with a src draws an edge two hairlines wide, both inset and both over the art: a black line on the rim, and a white line inside it. Each is one solid line that lets the art through, and the black one lets less through. The black line cuts the poster out of the page and the white line catches the picture, so the edge reads on any art and any ground. They are fixed colours, because art does not follow the theme. The edge is an overlay on the card, since an inset shadow would paint under the picture: the rim is the overlay's border and the white line a shadow inset from it, so the two never overlap. The card border is off so the art runs to the rim beneath them. The white line brightens under a pointer. A deep drop outside lifts the poster, and --poster-shadow replaces it. A selected poster keeps the edge and the drop, and adds the accent ring outside. In the card layout the edge frames the whole card, caption included; detached frames the art alone. A poster with a preview slot has no art and draws none of this.`,
		},
		{
			title: `Laying posters out`,
			body: `A poster takes the width its container gives it. A gallery is ui-grid. A shelf is ui-media-shelf: a titled row of detached posters in a horizontal ui-scroll-area whose arrows step it, with room kept for the drop and the ring. On a hero the poster is art only: leave heading empty, so the page has one title and one heart.`,
		},
		{
			title: `Notes`,
			body: `Under a pointer the still eases up by 4%, and not under reduced motion. REJECTED: a second card chrome; ui-aspect-ratio around ui-image (the image kept its own shape and left a strip); a heart drawn by the poster (ui-heart-button is the one favourite toggle); selected as a ui-card feature; a detached caption kept inside the card with the frame moved to the stage (the card clips its content, so a drop or a ring on the stage is cut off).`,
		},
	],
	related: [
		`ui-media-shelf`,
		`ui-card`,
		`ui-image`,
		`ui-aspect-ratio`,
		`ui-heart-button`,
		`ui-progress-bar`,
		`ui-badge`,
		`ui-hero-section`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2682a32e64a4b6335634d16d0caee0db2bf964f5c8fe8a04bd191e26fe57d94e`,
			'index.css': `2a4c5f5fdfc5dceeb2112c25c4df410bafa3d08da299c0deee8ee213f229678f`,
			'index.js': `2c1996428c12e335cdccd0bbcf73972fc574c2b36b040c6dd834119f0b6def22`,
			'manifest.js': `793e2301c32c765a38f35af36a3fb2d46f84b244d1af8d8479b86e9fc7cfef96`,
		},
	},
};
export default manifest;
