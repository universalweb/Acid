/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `product-card`,
	tag: `ui-product-card`,
	className: `UIProductCard`,
	dirName: `product-card`,
	version: `1.1.2`,
	description: `ui-product-card — product tile: media, heading, price, qty, add. Composes ui-price, ui-number-stepper, ui-button, ui-badge, ui-rating, ui-toggle-group (size chips), ui-swatch-group (colour).`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-product-card>
    <img slot="media" src="/cover.jpg" alt="Atlas Tee">
  </ui-product-card>`,
			js: `  import { UIProductCard } from './index.js';
  const host = new UIProductCard();
  document.body.append(host);`,
		},
		{
			title: `Hover pictures`,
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
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The product id on product-card:add, product-card:favourite and product-card:action.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The product name.`,
			sample: `Atlas Tee`,
		},
		{
			name: `subheading`,
			type: `string`,
			default: `''`,
			description: `The line under the name. Empty leaves it out.`,
		},
		{
			name: `amount`,
			type: `number`,
			default: `0`,
			description: `The price ui-price paints.`,
			sample: 32,
		},
		{
			name: `original`,
			type: `number`,
			default: `null`,
			description: `A compare price. Null hides the strike and the percent on ui-price.`,
		},
		{
			name: `currency`,
			type: `string`,
			default: `'USD'`,
			description: `The currency code. Empty uses USD.`,
			values: [
				`USD`,
				`EUR`,
				`GBP`,
				`JPY`,
			],
		},
		{
			name: `quantity`,
			type: `number`,
			default: `1`,
			description: `How many one Add commits, on a variant that shows the stepper. A variant with no stepper always commits one.`,
		},
		{
			name: `maximumQuantity`,
			type: `number`,
			default: `99`,
			description: `The stepper's upper bound.`,
		},
		{
			name: `addLabel`,
			type: `string`,
			default: `'Add to cart'`,
			description: `The Add button's words.`,
		},
		{
			name: `badge`,
			type: `string`,
			default: `''`,
			description: `A corner flag, such as New or a percent off. Empty leaves it out.`,
		},
		{
			name: `badgeTone`,
			type: `string`,
			default: `'accent'`,
			description: `Passed to the badge. Any other word sets no tone on it.`,
			values: [
				`accent`,
				`neutral`,
				`success`,
				`warning`,
				`danger`,
				`info`,
			],
		},
		{
			name: `meta`,
			type: `string`,
			default: `''`,
			description: `A short meta line. Only the game variant shows it. Empty leaves it out.`,
		},
		{
			name: `rating`,
			type: `string`,
			default: `''`,
			description: `The rating ui-rating paints. A number works. Empty leaves it out. The compact variant never shows it.`,
		},
		{
			name: `ratingCount`,
			type: `number`,
			default: `0`,
			description: `The count beside the rating.`,
		},
		{
			name: `sizes`,
			type: `array`,
			default: `[]`,
			description: `Size chips, ui-toggle-group items. Empty leaves the row out. The compact variant never shows it.`,
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The size written to sizeValue.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words on the chip.`,
				},
			],
		},
		{
			name: `sizeValue`,
			type: `string`,
			default: `''`,
			description: `The picked size. A press writes it and emits product-card:option.`,
		},
		{
			name: `swatches`,
			type: `array`,
			default: `[]`,
			description: `Colour swatches, ui-swatch-group items. Empty leaves the row out. The compact variant never shows it.`,
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The colour written to swatchValue.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The swatch name.`,
				},
				{
					name: `color`,
					type: `string`,
					description: `The swatch colour.`,
				},
			],
		},
		{
			name: `swatchValue`,
			type: `string`,
			default: `''`,
			description: `The picked colour. A press writes it and emits product-card:option.`,
		},
		{
			name: `media`,
			type: `array`,
			default: `[]`,
			description: `The shots. Empty keeps the slotted image. Two or more show the dots and the nav, except on compact and in hover mode.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The shot id.`,
				},
				{
					name: `src`,
					type: `string`,
					description: `The picture address.`,
				},
				{
					name: `alt`,
					type: `string`,
					description: `The picture text.`,
				},
			],
		},
		{
			name: `mediaIndex`,
			type: `number`,
			default: `0`,
			description: `The shot on show. A gallery pick writes it.`,
		},
		{
			name: `showFavourite`,
			type: `boolean`,
			default: `false`,
			description: `A heart on the artwork. The compact variant never shows it.`,
		},
		{
			name: `favourite`,
			type: `boolean`,
			default: `false`,
			description: `The heart's pressed state. A press flips it and emits product-card:favourite.`,
		},
		{
			name: `actionIcon`,
			type: `string`,
			default: `''`,
			description: `A corner action's ui-icon name. Empty leaves the action out.`,
		},
		{
			name: `actionTooltip`,
			type: `string`,
			default: `''`,
			description: `The corner action's tooltip.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'tile'`,
			description: `tile is the stacked card with a stepper. compact is a list row and commits one unit. overlay lays the words on the picture. game is the cover card, with meta and tags, and commits one unit. split is the wide card with a stepper. Any other word is tile.`,
			values: [
				`tile`,
				`compact`,
				`overlay`,
				`game`,
				`split`,
			],
		},
		{
			name: `tags`,
			type: `array`,
			default: `[]`,
			description: `Genre or feature chips. Plain strings. Only the game variant shows them.`,
		},
		{
			name: `showThumbs`,
			type: `boolean`,
			default: `false`,
			description: `Thumbs under the stage when there are two or more shots. Compact, overlay and hover mode never show them.`,
		},
		{
			name: `mediaMode`,
			type: `string`,
			default: `'stage'`,
			description: `stage shows the shots on the stage, with its dots, nav and thumbs. hover shows them in a hover gallery in place of the stage, and the dots, nav and thumbs stay off. Any other word is the stage.`,
			values: [`stage`, `hover`],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Layout`,
			body: `Flex rows and stacks use the global util-layout contract: data-direction (row|column, value-gated), data-gap (none|2xs|xs|sm|md|base|lg|xl), data-align, data-justify, data-wrap. Split keeps display:grid and its track definitions — those cannot be expressed as one flex token. Padding, flex item grow/shrink, overlay absolute media, and container queries stay authored.`,
		},
		{
			title: `Notes`,
			body: `A media array adopts ui-product-gallery (stage, thumbs, cover, dots). mediaMode hover puts that same array in a ui-hover-gallery instead, and the stage, dots, nav and thumbs stay off. The named media slot remains the single-image fallback.`,
		},
		{
			title: `Shared buy box`,
			body: `ui-product-card and ui-product-detail extend ProductBase (productBase.js). It holds the state both carry, the size, colour, quantity, gallery, favourite and action handlers, and the checks that leave each region out. Events are named by eventPrefix(): product-card:add here, product-detail:add on the detail page. Each element keeps its own template and layout.`,
		},
		{
			title: `Favourite`,
			body: `showFavourite puts a ui-heart-button on the artwork; favourite is its pressed state and a press emits product-card:favourite. The heart is a white outline around a --backdrop-color fill in every theme, so it reads on light and dark images. Under a pointer the outline turns red, and pressed it fills red with one beat: that is ui-heart-button, and its own toggle event stops at the card.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `489824619f7ff1a1d2f067fd45a31ae56fc9449d9321dd05a3a47cbd9a5512a0`,
			'index.css': `9bbb95ccc1dd826672e2004f59069a2d37c540ea81c745ee9c94f9cd516279ac`,
			'index.js': `e588c6877a252792a0d9b225a6eba82b9fac47b08a927b244f40e34f3002672a`,
			'manifest.js': `74f0c361300bb6077975bd004fe778bb72ed800d7b5f944a2c5e670a9b352589`,
		},
	},
};
export default manifest;
