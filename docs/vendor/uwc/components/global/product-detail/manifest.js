/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `product-detail`,
	tag: `ui-product-detail`,
	className: `UIProductDetail`,
	dirName: `product-detail`,
	version: `1.0.8`,
	description: `ui-product-detail — A full product page: a media stage, a buy column with price, options and quantity, and tabs with the specifications. The stage has a screenshot rail, the buy column also holds a rating, edition / size / colour options and purchase, and an optional key-art backdrop is an image or a muted video loop.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-product-detail>
    <img slot="media" src="/cover.jpg" alt="Hunt">
  </ui-product-detail>`,
			js: `  import { UIProductDetail } from './index.js';
  const host = new UIProductDetail();
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `The overview copy. Hidden while empty, and while tabs are set and the open tab is not overview.`,
			sample: `A short description of the product.`,
		},
		{
			name: `ratingVariant`,
			type: `string`,
			default: `'stars'`,
			description: `Passed to ui-rating. stars draws the row of stars and the number. medallion draws the number alone in a disc. Anything else is stars.`,
			values: [`stars`, `medallion`],
		},
		{
			name: `showThumbs`,
			type: `boolean`,
			default: `true`,
			description: `The screenshot rail on the stage. Off, and a stage with fewer than two shots, leaves the rail out.`,
		},
		{
			name: `covers`,
			type: `array`,
			default: `[]`,
			description: `Edition choices, a wrapping strip of ui-gallery-thumb ahead of sizes and swatches. Empty leaves the strip out. A press sets coverIndex and emits product-detail:cover. It does not change the stage.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The edition key. The press and the key fall back to src, then the index.`,
				},
				{
					name: `src`,
					type: `string`,
					description: `The thumb image.`,
				},
				{
					name: `alt`,
					type: `string`,
					optional: true,
					description: `The thumb's accessible name.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `Words on the thumb.`,
				},
			],
		},
		{
			name: `coverIndex`,
			type: `number`,
			default: `0`,
			description: `The selected edition. The thumb draws its ring and aria-current.`,
		},
		{
			name: `coversLabel`,
			type: `string`,
			default: `''`,
			description: `The title of the edition strip, and the group's accessible name. Empty leaves the title out.`,
		},
		{
			name: `backgroundImage`,
			type: `string`,
			default: `''`,
			description: `Key art behind the hero. With a video it is the poster and the reduced-motion stand-in.`,
		},
		{
			name: `backgroundVideo`,
			type: `string`,
			default: `''`,
			description: `A looping muted video behind the hero. Pair it with backgroundImage.`,
		},
		{
			name: `tabs`,
			type: `array`,
			default: `[]`,
			description: `Passed to ui-tabs as its items, content remote. Empty leaves the strip out and shows the overview and the specifications in the column.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The tab id. tab stores it. overview and specifications are the two panes this page draws.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words on the tab.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `Glyph name.`,
				},
				{
					name: `badge`,
					type: `number|boolean|string`,
					optional: true,
					description: `A count above zero, true for a dot, or a word. 0, false and empty show none.`,
				},
				{
					name: `badgeTone`,
					type: `string`,
					optional: true,
					description: `The badge tone. Empty is accent.`,
				},
				{
					name: `badgeLabel`,
					type: `string`,
					optional: true,
					description: `What the tab's name says for the badge. Empty says the badge's own words.`,
				},
			],
		},
		{
			name: `tab`,
			type: `string`,
			default: `''`,
			description: `The open tab's id. Empty becomes the first tab's id once tabs has rows.`,
		},
		{
			name: `tabVariant`,
			type: `string`,
			default: `'pill'`,
			description: `Passed to ui-tabs.`,
			values: [
				`pill`,
				`generic`,
				`line`,
				`blocks`,
			],
		},
		{
			name: `specifications`,
			type: `array`,
			default: `[]`,
			description: `Rows of a definition list. Hidden while empty, and while tabs are set and the open tab is not specifications.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The term.`,
				},
				{
					name: `value`,
					type: `string`,
					description: `The detail.`,
				},
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The row key. Empty uses the label, then the index.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Layout`,
			body: `Column stacks and action rows use the global util-layout contract (data-direction / data-gap / data-align / data-justify / data-wrap). The hero and specification rows stay display:grid with authored tracks — two-column templates are not a flex token. Padding, overflow rails, and the 48rem stack breakpoint stay authored.

The stage never sizes to the current image. ui-product-gallery's cover stage takes the box its column gives it, falling back to \`--media-stage-aspect\` (4 / 3), so switching between a square shot and a 16:10 one leaves the hero, the rail and the buy column where they were. Below 48rem, slotted art gets a 4:3 box of its own.`,
		},
		{
			title: `Editions`,
			body: `\`covers\` is the edition chooser: a wrapping strip of ui-gallery-thumb in the buy column's options block, ahead of sizes and swatches, because an edition is a purchase choice like size or colour. \`coversLabel\` titles it and labels the group (\`role="group"\`, \`aria-labelledby\`). \`coverIndex\` marks the selection with the thumb's inset ring and \`aria-current\`; a click sets it and emits \`product-detail:cover\` \`{ index, item }\`. Choosing an edition does not change the stage — covers are not media.`,
		},
		{
			title: `Backdrop`,
			body: `\`backgroundImage\` and / or \`backgroundVideo\` put key art behind the hero, following product-card's overlay recipe: absolute media, a scrim that is dark in every theme (\`oklch(0 0 0 / 0.62)\` to \`0.82\`), and light text tokens on the copy the hero owns (heading, price row, editions, rail captions). Controls keep their theme surfaces. The video is \`autoplay muted loop playsinline\` with the image as its poster. Its \`<source>\` carries \`media="(prefers-reduced-motion: no-preference)"\`, so a reduced-motion user loads no video and keeps the still; a CSS rule hides the video where \`<source media>\` is unsupported. Pair a video with an image.`,
		},
		{
			title: `Key art`,
			body: `The backdrop layer and its scrim are core/media/keyArt.js and core/media/key-art.css, the painter ui-hero-section also uses. The class names are key-art, key-art-image and key-art-video. This sheet only flips the text tokens on the copy the hero owns.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `230ce12180111a3ddc59d26cf99dfe4366b1ae93976614e89004472f8a3be283`,
			'index.css': `d11982ff541a382ac2a8c0ba40ee40148e8afd845f748b1118bad3df94b1c9a5`,
			'index.js': `a1a4b885dc6235386a994b0c3f5931108d15497065379a4d4b73f0edad148470`,
			'manifest.js': `807b7658227ded80caabbf01e7f7024e4e9cb8c347d0110558901859f40c0246`,
		},
	},
};
export default manifest;
