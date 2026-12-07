/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `pixel-text`,
	tag: `ui-pixel-text`,
	className: `UIPixelText`,
	dirName: `pixel-text`,
	version: `1.3.3`,
	description: `ui-pixel-text — Text spelled in lit squares, like a dot-matrix sign, with no background so it sits over any image. It is drawn in SVG with only the text coloured, so it sits over any hero, and a dullColor draws the rest of the board as a grid of dull squares. The board hugs the text, takes a given square count, or fills its box with squares of a given size; it wraps to a narrow host, and variant picks one of nine looks.`,
	category: `base>art`,
	tags: [
		`pixel`,
		`dot matrix`,
		`led`,
		`sign`,
		`text`,
		`art`,
		`grid`,
		`squares`,
		`display`,
		`banner`,
		`hero`,
	],
	examples: [
		{
			title: `A sign`,
			html: `<ui-pixel-text .state.text=\${'Now streaming'} .state.glow=\${'sm'}></ui-pixel-text>`,
			js: ``,
		},
		{
			title: `A counted board`,
			html: `<ui-pixel-text .state.text=\${'On air'} .state.sizing=\${'count'} .state.columns=\${40} .state.rows=\${11}
  .state.tone=\${'danger'} .state.animation=\${'pulse'}></ui-pixel-text>`,
			js: ``,
		},
		{
			title: `A layer over a picture`,
			html: `<div data-grid data-columns="1">
  <img data-row-start="1" data-column-start="1" src="/images/skyline.jpg" alt="">
  <ui-pixel-text data-row-start="1" data-column-start="1" .state.text=\${'Season 2'} .state.sizing=\${'fill'}
    .state.squareSize=\${'0.375rem'} .state.scale=\${3} .state.decorative=\${true}></ui-pixel-text>
</div>`,
			js: ``,
		},
		{
			title: `A ramp that twinkles in`,
			html: `<ui-pixel-text .state.text=\${this.state.title} .state.ramp=\${'heat'} .state.animation=\${'twinkle'}
  .state.intro=\${'fade-in-up'}></ui-pixel-text>`,
			js: `static state = {
  title: 'Premiere',
};`,
		},
		{
			title: `A scoreboard`,
			html: `<ui-pixel-text .state.text=\${'Home 3 · 1 Away'} .state.variant=\${'scoreboard'} .state.tone=\${'warning'}></ui-pixel-text>`,
			js: ``,
		},
		{
			title: `A logo that fits a phone`,
			html: `<ui-pixel-text .state.text=\${'Universal Web Components'} .state.compactText=\${'UWC'} .state.wrap=\${false}
  .state.squareSize=\${'0.15rem'} .state.padding=\${0} .state.animation=\${'twinkle'}></ui-pixel-text>`,
			js: ``,
		},
		{
			title: `A lamp board`,
			html: `<ui-pixel-text .state.text=\${'Open'} .state.tone=\${'warning'}
  .state.dullColor=\${'color-mix(in oklab, currentColor 12%, transparent)'}></ui-pixel-text>`,
			js: ``,
		},
		{
			title: `Words cut out of a plate`,
			html: `<div data-grid data-columns="1">
  <img data-row-start="1" data-column-start="1" src="/images/dawn.jpg" alt="A pale sun rising over a dark sea">
  <ui-pixel-text data-row-start="1" data-column-start="1" .state.text=\${'Dawn'} .state.sizing=\${'fill'} .state.scale=\${2}
    .state.knockout=\${true} .state.litColor=\${'transparent'} .state.dullColor=\${'oklch(16% 0.02 260 / 0.88)'}
    .state.decorative=\${true}></ui-pixel-text>
</div>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `The words. A line break starts a line. Lowercase is drawn in capitals and an accented letter as its base letter; a character the font lacks is a hollow box. A number is written out.`,
			sample: `Tiles`,
		},
		{
			name: `sizing`,
			type: `string`,
			default: `'text'`,
			description: `How the board takes its size. text: it hugs the text and its padding. count: columns by rows squares. fill: as many squares as fit the host's box. Any other value is text.`,
			values: [
				`text`,
				`count`,
				`fill`,
			],
		},
		{
			name: `columns`,
			type: `number`,
			default: `0`,
			description: `count only: the squares across. 0 hugs the text across.`,
		},
		{
			name: `rows`,
			type: `number`,
			default: `0`,
			description: `count only: the squares down. 0 hugs the text down.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'tiles'`,
			description: `The look. tiles: rounded squares. pixels: squares that touch, a solid bitmap letter. dots: round lamps. mosaic: chunky rounded tiles. outline: hollow squares. scoreboard: square cells on a grid of unlit ones. lcd: fine segments on a faint grid. bulbs: round bulbs that glow over unlit ones. neon: round lamps with a wide glow. It gives radius, gap and glow when the page leaves them unset, and the grid looks colour the dull squares from the lit colour. Any other value is tiles.`,
			values: [
				`tiles`,
				`pixels`,
				`dots`,
				`mosaic`,
				`outline`,
				`scoreboard`,
				`lcd`,
				`bulbs`,
				`neon`,
			],
		},
		{
			name: `squareSize`,
			type: `string`,
			default: `'0.5rem'`,
			description: `One square's side, any CSS length. text and count draw the board at this size and narrow it to a narrower host; fill counts the squares that fit at this size.`,
		},
		{
			name: `gap`,
			type: `number`,
			default: `null`,
			description: `The space between squares as a share of a square, 0 to 1. Unset takes the variant's: 0.25 for tiles.`,
		},
		{
			name: `radius`,
			type: `number`,
			default: `null`,
			description: `The corner as a share of a square: 0 square, 0.5 a circle. Unset takes the variant's: 0.15 for tiles.`,
		},
		{
			name: `scale`,
			type: `number`,
			default: `1`,
			description: `Squares per font pixel on each side: 3 draws each pixel of a letter as nine squares, a large word on a fine grid.`,
		},
		{
			name: `padding`,
			type: `number`,
			default: `1`,
			description: `Squares kept clear around the text: the margin of a text board, and the inset of start and end on a larger one.`,
		},
		{
			name: `letterSpacing`,
			type: `number`,
			default: `1`,
			description: `Font pixels between letters. It grows with scale.`,
		},
		{
			name: `lineSpacing`,
			type: `number`,
			default: `2`,
			description: `Font pixels between lines. It grows with scale.`,
		},
		{
			name: `wrap`,
			type: `boolean`,
			default: `true`,
			description: `Wrap at spaces to the board's width, less its padding: the host's width in text and fill, the columns in count. A text board wraps on a narrow screen and comes back to one line when there is room. Off, a line wider than a counted board is cut at its edges.`,
		},
		{
			name: `compactText`,
			type: `string`,
			default: `''`,
			description: `A shorter text drawn instead of the text when the text, wrapped or not, is wider than the board's room at squareSize: a logo's initials on a phone. The board still asks its host for the full line, so the text comes back when there is room, and assistive technology reads the text.`,
		},
		{
			name: `justify`,
			type: `string`,
			default: `'center'`,
			description: `start, center or end: each line in the text, the text across the board, and a board narrower than its host in the host. Any other word is center.`,
			values: [
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `align`,
			type: `string`,
			default: `'center'`,
			description: `start, center or end: the text down the board, and a board shorter than its host in the host. Any other word is center.`,
			values: [
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `The lit colour from the tone map: accent, success, warning, danger, info or neutral. Any other word leaves the board without a named tone.`,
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
			name: `ramp`,
			type: `string`,
			default: `''`,
			description: `heat runs the heat ramp across the text, its first column at level 0 and its last at 1. It wins over tone and litColor.`,
		},
		{
			name: `litColor`,
			type: `string`,
			default: `''`,
			description: `Any CSS colour for the lit squares. It wins over tone. A translucent colour shows what is under it: what is behind the board, or the dull square when dullColor colours the board and knockout is off.`,
		},
		{
			name: `dullColor`,
			type: `string`,
			default: `''`,
			description: `Any CSS colour for the dull squares, every square of the board the text does not light. Empty leaves them clear, at 0 alpha, so only the text is coloured.`,
		},
		{
			name: `showDull`,
			type: `boolean`,
			default: `true`,
			description: `false clears the dull squares even when dullColor colours them, so the lit squares are drawn alone.`,
		},
		{
			name: `knockout`,
			type: `boolean`,
			default: `false`,
			description: `The dull field leaves out the text's squares, so the lit colour sits on whatever is behind the board instead of on a dull square. It shows once dullColor colours the board: with a transparent litColor the words are clear, the page or picture shows through them, and dullColor is the plate around them.`,
		},
		{
			name: `glow`,
			type: `string`,
			default: `''`,
			description: `sm, md or lg: a halo of each lit square's own colour, half, one or two squares wide. Unset takes the variant's: none for tiles, sm for bulbs, lg for neon. Any other word, including none, is no halo.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `animation`,
			type: `string`,
			default: `'none'`,
			description: `A loop. twinkle: three scattered groups pulse out of step. pulse: the text pulses as one. wave: the text rises and brightens from its start to its end. Anything else, including none, plays no loop.`,
			values: [
				`twinkle`,
				`pulse`,
				`wave`,
			],
		},
		{
			name: `intro`,
			type: `string`,
			default: `''`,
			description: `An intro played across the text from its start, a strip every 60ms. Any other word plays none. Empty plays none.`,
			values: [
				`fade-in`,
				`fade-in-up`,
				`fade-in-down`,
				`fade-in-left`,
				`fade-in-right`,
				`zoom-in`,
				`pop-in`,
				`spring-in`,
			],
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `What assistive technology reads. Empty reads the text, its lines joined by spaces.`,
		},
		{
			name: `decorative`,
			type: `boolean`,
			default: `false`,
			description: `An art layer beside a real heading: the board is hidden from assistive technology, and the pointer passes through it to what it covers. data-decorative on the host.`,
		},
		{
			name: `boxColumns`,
			type: `number`,
			default: `0`,
			description: `Written by the component in fill: the squares the host's box fits across. A page does not bind it.`,
			derived: true,
		},
		{
			name: `boxRows`,
			type: `number`,
			default: `0`,
			description: `Written by the component in fill: the squares the host's box fits down. A page does not bind it.`,
			derived: true,
		},
		{
			name: `viewBox`,
			type: `string`,
			default: `'0 0 1 1'`,
			description: `Written by the component: the board in squares, the last gap cut from each edge. A page does not bind it.`,
			derived: true,
		},
		{
			name: `viewWidth`,
			type: `string`,
			default: `'1'`,
			description: `Written by the component: the board's width in squares, for its natural size. A page does not bind it.`,
			derived: true,
		},
		{
			name: `lineWidth`,
			type: `string`,
			default: `'1'`,
			description: `Written by the component: the text on one line in squares, the width a text board asks of its host while it draws a wrapped or compact text. A page does not bind it.`,
			derived: true,
		},
		{
			name: `minHeight`,
			type: `string`,
			default: `'1'`,
			description: `Written by the component: the text's height and padding in squares, the least height in fill. A page does not bind it.`,
			derived: true,
		},
		{
			name: `dullPath`,
			type: `string`,
			default: `''`,
			description: `Written by the component: every square of the board as one path. A page does not bind it.`,
			derived: true,
		},
		{
			name: `layers`,
			type: `Array<object>`,
			default: `[]`,
			description: `Written by the component: the lit squares grouped into layers, one path each. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `key`,
					type: `string`,
					description: `Layer key, the band and the phase.`,
				},
				{
					name: `d`,
					type: `string`,
					description: `SVG path of the lit squares.`,
				},
				{
					name: `viewBox`,
					type: `string`,
					description: `SVG view box.`,
				},
				{
					name: `layerClass`,
					type: `string`,
					description: `Class on the layer.`,
				},
				{
					name: `artClass`,
					type: `string`,
					description: `Class on the svg.`,
				},
				{
					name: `loop`,
					type: `string`,
					description: `Loop token on the layer.`,
				},
				{
					name: `ramp`,
					type: `string`,
					description: `Ramp token on the layer.`,
				},
				{
					name: `style`,
					type: `string`,
					description: `Band, phase, and ramp level as custom properties.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--pixel-text-lit`,
			default: `the tone's fill`,
			description: `The lit colour. litColor writes it; a page sheet can set it on the host instead.`,
		},
		{
			name: `--pixel-text-dull`,
			default: `transparent`,
			description: `The dull colour. dullColor writes it; a page sheet can set it on the host instead. Clear by default, so only the lit squares are coloured. color-mix(in oklab, currentColor 12%, transparent) is a grid that follows the surrounding text colour.`,
		},
		{
			name: `--pixel-text-grid-mix`,
			default: `14%`,
			description: `How much of the lit colour a grid look (scoreboard, lcd, bulbs) puts in its dull squares: 9% for lcd and 18% for bulbs.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Sizing`,
			body: `text draws the board around the text and its padding, at squareSize, and narrows it to a narrower host. count draws exactly columns by rows squares: the text is placed by justify and align, wraps at spaces to the board's width, and anything past an edge is cut. fill counts the squares of squareSize that fit the host's box and draws that many, the text placed on them. The host's box comes from the page: a block-size, a stretched grid or flex item, a layer the page positions. With no height the board keeps the text's. A word wider than the box widens the board, and the squares shrink to fit. The count follows the box in the frame after it changes size.`,
		},
		{
			title: `Narrow screens`,
			body: `A text board measures its host as fill does and wraps at spaces to the host's width, so on a phone a long line takes more lines at the same squareSize instead of shrinking its squares; with room again it comes back to one line. compactText goes further: when the text, wrapped or not, still does not fit, the board draws the shorter text instead, a logo's initials in a phone's top bar. The board always asks its host for the text on one line, so a host sized by its content (a button, a flex item) widens again when the window does. Only a word wider than the host shrinks the squares.`,
		},
		{
			title: `Looks`,
			body: `variant picks a look in one word, and tone, ramp and animation stay free beside it. tiles, pixels, dots, mosaic and outline shape the lit squares; scoreboard, lcd and bulbs also draw the board as a grid of unlit squares in the lit colour at a low mix; bulbs and neon glow. A look gives radius, gap and glow only where the page leaves them unset, and dullColor, a --pixel-text-dull from a page sheet and showDull false still decide the grid.`,
		},
		{
			title: `Colour`,
			body: `The lit squares take the tone's fill, or litColor. ramp heat runs the heat ramp across the text; its stops and colours (--ramp-stop-0 to 4, --ramp-color-0 to 4) set on the pixel text retune it. Only the lit squares are coloured: the rest of the board is clear, so the text sits on a page, a hero or a picture alike. dullColor colours the rest as a grid of dull squares, a lamp board behind the text. glow draws a halo of each lit square's own colour, ramp included.`,
		},
		{
			title: `Clear squares`,
			body: `A square is lit, dull or clear, and a clear square shows what is behind the board. Every square the text does not cover is clear until dullColor colours it, so only the words are drawn over the page or picture; showDull false clears a coloured grid again. knockout clears the text's squares out of the dull field instead: with a transparent litColor the words are windows in a plate of dullColor and the picture shows through them, and a translucent litColor tints what is behind. Under knockout a dimming square fades to what is behind the board, not to a dull square. ramp wins over litColor, so a heat ramp is never clear, and the glow of a clear colour draws nothing.`,
		},
		{
			title: `Motion`,
			body: `The loops are the framework's own classes. twinkle is animation-pulse on three scattered groups a third of a beat apart; pulse is animation-pulse on the whole text; wave is animation-wave on each strip of the text, start to end, once a beat. intro plays an intro class on each strip of the text, 60ms apart from the start, and a loop can run after it. Both stop under reduced motion. A lit square that dims shows what is behind the board, or the dull square under it when dullColor colours the board and knockout is off.`,
		},
		{
			title: `The font`,
			body: `Seven squares tall and as wide as each glyph, so a word keeps its rhythm; the digits share one width, so a changing number keeps its place. It draws capitals, digits, the ASCII punctuation, a middle dot, four arrows and a heart. Lowercase is drawn in capitals and an accented letter as its base letter. scale draws every font pixel as a block of squares, and letterSpacing and lineSpacing are in font pixels, so they grow with it.`,
		},
		{
			title: `Drawing`,
			body: `One SVG holds every square of the board, dull, as one path, clear until dullColor colours it; knockout leaves the text's squares out of it. The lit squares are drawn over it in their own SVGs on the same grid, one path per layer: one layer, or a strip of the text for a ramp, a wave or an intro, split in three for twinkle. The paths are built when the text, the board or the motion changes, never per frame. The parts are frame, board, dull and lit.`,
		},
		{
			title: `Accessibility`,
			body: `The board is an image named by label, or by the text. decorative hides it, for pixel text drawn beside a heading that already says the words, and lets the pointer through, so a layer over a hero or a picture never takes the clicks meant for what it covers. A pixel text that is not decorative takes the pointer like any element, so it can sit inside a link.`,
		},
	],
	related: [
		`ui-heatmap`,
		`ui-hero-section`,
		`ui-text`,
		`ui-typewriter`,
		`ui-grid`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6feb0528299c13bc20e1195d60aa65d5ae3f54b8275bcbfacc403045b4fd5610`,
			'index.css': `0d100d85f0c62bf309db2ec899d1e5546de3bc1c6c505ca9b22ed8face1b9bb9`,
			'index.js': `f4d9bf69fe8883ec917f90b38fc1954f735451939bcf3a3e73c8ca3829cc2dde`,
			'manifest.js': `7a63c4f4acca9d5ba28b6079b7d9de0abbf98637da1862372f4cd9192e9b093a`,
		},
	},
};
export default manifest;
