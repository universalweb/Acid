/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `hover-gallery`,
	tag: `ui-hover-gallery`,
	className: `UIHoverGallery`,
	dirName: `hover-gallery`,
	version: `1.0.3`,
	description: `A picture box that shows a different picture for each place the pointer rests across it, and the first picture again when the pointer leaves. Up to ten pictures, one invisible equal column each. A finger scrubs sideways (touch-action pan-y) and the picture it ends on stays after release: a lifted finger fires pointerleave, so release never snaps back. One tab stop, role group, aria-roledescription image gallery, named by aria.label, default Images; no tab stop with one picture. Left and Right step and Home and End jump, and a polite live region reads \`Image 2 of 4: <alt>\` after a key step only. Only the first picture is fetched until the first pointer, finger, focus or step. A swap waits until the new picture has loaded and decoded, so the box never shows empty. The swap is an opacity-only crossfade, the incoming picture over the held one, and it is instant under reduced motion because the duration tokens collapse. A picture with no alt is named by its place.`,
	category: `base>media>gallery`,
	tags: [
		`hover`,
		`gallery`,
		`scrub`,
		`product`,
		`pictures`,
		`preview`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-hover-gallery
  .state.items=\${this.state.shots}
  @hover-gallery:change=\${this.handleChange}></ui-hover-gallery>`,
			js: `// hover-gallery:change detail.data is index, id.
static state = {
  picked: 0,
  shots: [
    {
      id: 'robot',
      src: '/images/robot-frien.jpg',
      alt: 'A small white robot in a blue UWC cape',
    },
    {
      id: 'mascots',
      src: '/images/uwc-cats.jpg',
      alt: 'The UWC mascots poster',
    },
    {
      id: 'mino',
      src: '/images/mino-viat-gundum.jpg',
      alt: 'Mino the cat in mech armour',
    },
    {
      id: 'bot',
      src: '/images/mino-bot.png',
      alt: 'Mino in a white mech suit and a blue UWC cape, thumbs up',
    },
  ],
};
handleChange(domEvent) {
  this.state.picked = domEvent.detail.data.index;
}`,
		},
		{
			title: `Indicator under`,
			html: `<ui-hover-gallery
  .state.items=\${this.state.shots}
  .state.indicator=\${'under'}></ui-hover-gallery>`,
			js: `static state = {
  shots: [
    {
      id: 'robot',
      src: '/images/robot-frien.jpg',
      alt: 'A small white robot in a blue UWC cape',
    },
    {
      id: 'mascots',
      src: '/images/uwc-cats.jpg',
      alt: 'The UWC mascots poster',
    },
  ],
};`,
		},
		{
			title: `In a product card`,
			html: `<ui-product-card
  .state.heading=\${'Mino mech figure'}
  .state.amount=\${32}
  .state.media=\${this.state.shots}
  .state.mediaMode=\${'hover'}></ui-product-card>`,
			js: `static state = {
  shots: [
    {
      id: 'armour',
      src: '/images/mino-viat-gundum.jpg',
      alt: 'Mino the cat in mech armour, holding up a coin',
    },
    {
      id: 'cape',
      src: '/images/mino-bot.png',
      alt: 'Mino in a white mech suit and a blue UWC cape, thumbs up',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `object[]`,
			default: `[]`,
			description: `The pictures, in order: { id?, src, alt? }. The first ten are the columns. The array is never written to.`,
			sample: [
				{
					id: `robot`,
					src: `/images/robot-frien.jpg`,
					alt: `A small white robot in a blue UWC cape`,
				},
				{
					id: `mascots`,
					src: `/images/uwc-cats.jpg`,
					alt: `The UWC mascots poster`,
				},
				{
					id: `mino`,
					src: `/images/mino-viat-gundum.jpg`,
					alt: `Mino the cat in mech armour`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Sent on hover-gallery:change.`,
				},
				{
					name: `src`,
					type: `string`,
					description: `The picture.`,
				},
				{
					name: `alt`,
					type: `string`,
					optional: true,
					description: `The picture name. Empty uses its place.`,
				},
			],
		},
		{
			name: `activeIndex`,
			type: `number`,
			default: `0`,
			description: `The picture asked for. 0 is the one at rest. A pointer, a finger or a key writes it and sends hover-gallery:change. A host's own write does not.`,
		},
		{
			name: `indicator`,
			type: `string`,
			default: `'over'`,
			description: `over lays the bars on the picture, under puts them below it, and none shows the bars only while the keys hold the gallery. Any other value is over.`,
			values: [
				`over`,
				`under`,
				`none`,
			],
		},
		{
			name: `fit`,
			type: `string`,
			default: `'cover'`,
			description: `How the picture fills the box: cover or contain. Any other value is cover.`,
			values: [`cover`, `contain`],
		},
		{
			name: `aspect`,
			type: `string`,
			default: `''`,
			description: `The picture box's aspect-ratio. Empty keeps the sheet's 4 / 3, or the page's --hover-gallery-aspect.`,
		},
		{
			name: `loading`,
			type: `string`,
			default: `'lazy'`,
			description: `The first picture's loading: lazy or eager. The rest stay lazy until the first pointer, finger, focus or step. Any other value is lazy.`,
			values: [`lazy`, `eager`],
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader names. label names the gallery. The default name is Images.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The gallery name. It replaces Images.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--hover-gallery-fade`,
			default: `var(--duration-fast)`,
			description: `How long the incoming picture takes to fade in. The duration tokens collapse under reduced motion, so the swap is instant there.`,
		},
		{
			name: `--hover-gallery-radius`,
			default: `var(--radius-md)`,
			description: `Corner radius of the picture box.`,
		},
		{
			name: `--hover-gallery-ground`,
			default: `color-mix(in oklab, var(--text-main) 6%, transparent)`,
			description: `The box behind the pictures.`,
		},
		{
			name: `--hover-gallery-bar-size`,
			default: `0.1875rem`,
			description: `Block size of the bars.`,
		},
		{
			name: `--hover-gallery-bar-gap`,
			default: `0.25rem`,
			description: `Gap between the bars.`,
		},
		{
			name: `--hover-gallery-bar-inset`,
			default: `0.625rem`,
			description: `Inset of the bars when they sit on the picture.`,
		},
		{
			name: `--hover-gallery-bar`,
			default: `color-mix(in oklab, var(--text-main) 16%, transparent)`,
			description: `A bar at rest. On the picture this becomes --hover-gallery-art-bar.`,
		},
		{
			name: `--hover-gallery-lit`,
			default: `var(--cyan, var(--teal))`,
			description: `The bar of the picture on show. On the picture this becomes --hover-gallery-art-lit.`,
		},
		{
			name: `--hover-gallery-art-bar`,
			default: `oklch(1 0 0 / 0.4)`,
			description: `A bar at rest when the bars sit on the picture. Art does not follow the theme.`,
		},
		{
			name: `--hover-gallery-art-lit`,
			default: `oklch(1 0 0)`,
			description: `The lit bar when the bars sit on the picture.`,
		},
		{
			name: `--hover-gallery-art-rim`,
			default: `oklch(0 0 0 / 0.28)`,
			description: `The hairline around a bar that sits on the picture.`,
		},
		{
			name: `--hover-gallery-aspect`,
			default: `4 / 3`,
			description: `The picture box's aspect-ratio while nothing else sets its height. aspect writes it; empty leaves this, or the page's own value.`,
		},
	],
	events: [
		{
			name: `hover-gallery:change`,
			data: {
				index: `number`,
				id: `string`,
			},
		},
	],
	sections: [],
	related: [
		`ui-product-card`,
		`ui-gallery`,
		`ui-product-gallery`,
		`ui-media-stage`,
		`ui-image`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `00d2e46b8ca53e4084aa2c56dad37c7c3e94ff35fd5c100ace2dda5b62f8bd73`,
			'index.css': `afcf637aa678fd28abe5db39895993ad53dadd8e5d9af1f39f89825c2a98ca2c`,
			'index.js': `47269cae3356e0f0056f0938200828fc76afd7d51c19e85abe16e66c8083e1e5`,
			'manifest.js': `9e7935cc7c571f857e702b0be77861afa0b7f2e6dc872d92fb50fc82c0001479`,
		},
	},
};
export default manifest;
