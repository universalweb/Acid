/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `tile-cell`,
	tag: `ui-tile-cell`,
	className: `UITileCell`,
	dirName: `tile-cell`,
	version: `1.3.1`,
	description: `One tile of a grid: a picture or an icon over a title that can link, and a line under it. The picture is what reaches the media slot, and an eyebrow and a snippet can join the title and the line. The text look drops the picture for a larger title, marks under it and room inside, and cta adds a foot row. A tile draws no frame and no list of its own: the grid it sits in draws them. ui-tiles forwards media-<id>, demo-<id>, badges-<id> and actions-<id> into it. ui-collection layout tiles uses it as the default row.`,
	category: `base>layout>structure`,
	tags: [
		`tile`,
		`card`,
		`grid`,
		`collection`,
		`link`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-grid role="list" aria-label="Features" .state.rules=\${true}>
  <ui-tile-cell .state.heading=\${this.state.heading} .state.description=\${this.state.description}></ui-tile-cell>
</ui-grid>`,
			js: `static state = {
  heading: 'Reactive state',
  description: 'A write patches only the spots that read it.',
};`,
		},
		{
			title: `Text tile`,
			html: `<ui-grid role="list" aria-label="Solutions" .state.rules=\${true}>
  <ui-tile-cell .state.variant=\${'text'} .state.heading=\${this.state.heading}
    .state.description=\${this.state.description} .state.href=\${'/charts/'} .state.cta=\${'Explore charts'}>
    <ui-text slot="badges" leadicon="hexagon" weight="semibold">Northwind</ui-text>
  </ui-tile-cell>
</ui-grid>`,
			js: `static state = {
  heading: 'Dashboards',
  description: 'Charts, tables and live rows that repaint only what changed.',
};`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The tile's id. tile-cell:open and the demo events carry it, and demoShown is matched against it.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The title. When it is empty, label is the title.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The title when heading is empty.`,
		},
		{
			name: `eyebrow`,
			type: `string`,
			default: `''`,
			description: `A short overline over the title, in the accent tone. On a solid accent or ink tile it takes the ink. Empty draws none.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `The line under the title. When it is empty, note is that line.`,
		},
		{
			name: `note`,
			type: `string`,
			default: `''`,
			description: `The line under the title when description is empty.`,
		},
		{
			name: `code`,
			type: `string`,
			default: `''`,
			description: `A snippet under the line, in mono type. Empty draws none.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `The title links here, and the link covers the cell. Empty leaves the title as text.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `An icon on the stage when the cell has neither a component nor a picture. A picture or a component takes its place.`,
		},
		{
			name: `image`,
			type: `string`,
			default: `''`,
			description: `A picture passed to the card as its cover. It fills the stage at its own shape and crops from the centre. A component takes the stage instead.`,
		},
		{
			name: `imageAlt`,
			type: `string`,
			default: `''`,
			description: `Passed to the card as the cover's name. Empty marks the picture decorative.`,
		},
		{
			name: `media`,
			type: `Function|null`,
			default: `null`,
			description: `A component class for the stage. It mounts with mediaState, and the tile adds its own id. It wins over image, and image wins over icon. variant text shows none of them.`,
		},
		{
			name: `mediaState`,
			type: `Record<string, unknown>|null`,
			default: `null`,
			description: `The state the media class mounts with, passed on to it unchanged. The tile adds its id.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `''`,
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
			description: `The tile's surface tone. Empty is transparent, so the frame behind shows through. accent with fill solid, and ink, are full-strength fills, and the tile's words take the ink that reads on them.`,
		},
		{
			name: `fill`,
			type: `string`,
			default: `''`,
			values: [`wash`, `solid`],
			description: `How the tone paints the tile. Empty is wash, and solid is the tone at full strength.`,
		},
		{
			name: `color`,
			type: `string`,
			default: `''`,
			description: `The tile's own accent, a #rrggbb. It becomes --cyan on this tile alone, which a solid accent fill and the hover tint read, and it paints the title while the tile is not a full-strength fill. Any other value is ignored.`,
		},
		{
			name: `fullWidth`,
			type: `string|Array<string>|null`,
			default: `null`,
			description: `The sections that run edge to edge: media, header, body, or an array of them. A full stage has no padding and no wash, and what reaches the media slot fills it. A full header or body keeps its block padding and drops its inline padding.`,
		},
		{
			name: `headingLevel`,
			type: `number`,
			default: `3`,
			description: `The title's heading level, written as its aria-level.`,
		},
		{
			name: `expandable`,
			type: `boolean`,
			default: `false`,
			description: `The title is a button and emits tile-cell:open. The link stays hidden.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `''`,
			values: [`text`],
			description: `'' is the picture tile. text shows none of the stage: no component, no picture and no icon. It takes a larger title (h3) with a larger arrow, the line under it, and more room inside (--tiles-text-room). Any other value is the picture tile.`,
		},
		{
			name: `cta`,
			type: `string`,
			default: `''`,
			description: `The words of the foot row: a hairline, the words and an arrow, pinned to the tile's foot so the rows of one grid row line up. The arrow is the title's, maximize-2 when expandable. The row is not a second link: a press anywhere follows the title, and the title's hover or keyboard focus tints the row and steps its arrow. '' draws no row.`,
		},
		{
			name: `demo`,
			type: `string`,
			default: `''`,
			description: `A component tag for a live example. The title row then shows an eye button that emits tile-cell:demo. ui-tiles sets it.`,
		},
		{
			name: `demoShown`,
			type: `string`,
			default: `''`,
			description: `The id of the tile whose example is showing. While it is this tile's id, the demo slot replaces the title. ui-tiles sets it.`,
		},
	],
	slots: [
		{
			name: `media`,
			description: `A slotted node fills the stage too. An img or video covers the stage at its own shape. ui-tiles forwards the page slot media-<id> here.`,
		},
		{
			name: `demo`,
			description: `A live example that replaces the title while demoShown is this cell's id.`,
		},
		{
			name: `badges`,
			description: `Marks under the title, in a wrapping row: partner logos, or ui-text with a leadicon. The row takes no room while nothing is slotted. ui-tiles forwards the page slot badges-<id> here.`,
		},
		{
			name: `actions`,
			description: `Controls at the foot. Each keeps its own press.`,
		},
	],
	cssVars: [
		{
			name: `--tiles-stage-size`,
			default: `8.5rem`,
			description: `The block size of the media stage.`,
		},
		{
			name: `--tiles-hover-tint`,
			default: `var(--cyan, var(--teal))`,
			description: `The wash, the title colour and the foot row's colour while the pointer or the keys are on the title. On a solid accent or ink tile the surface's ink is the tint.`,
		},
		{
			name: `--tiles-text-room`,
			default: `var(--space-6)`,
			description: `The room inside a text tile: its inline padding, the space over the title and the body's block padding.`,
		},
	],
	events: [
		{
			name: `tile-cell:open`,
			data: {
				id: `string`,
				trigger: `Element`,
			},
		},
		{
			name: `tile-cell:demo`,
			data: {
				id: `string`,
				tag: `string`,
				titleRect: `DOMRect|null`,
			},
		},
		{
			name: `tile-cell:demo-close`,
			data: {
				id: `string`,
			},
		},
	],
	methods: [
		{
			name: `demoStageElement`,
			returns: `Element|null`,
			description: `The stage a demo grows out of. Null before the cell has drawn it.`,
		},
	],
	sections: [
		{
			title: `The stage`,
			body: `media, a component class, mounts one instance in the stage with mediaState, and the tile adds its id. image and imageAlt are the card's cover when no component takes the stage. icon shows when neither is set. A slotted node fills the stage too, and a slotted img or video covers it at its own shape. variant text shows none of them.`,
		},
		{
			title: `The text tile`,
			body: `variant text is a tile of words: the title and its arrow, an optional row of marks, the line under them, and with cta a hairline and the foot row. With no picture the title leads, so it takes h3 and the room inside grows to --tiles-text-room. The foot row sits on the tile's foot, so in a grid row the hairlines and the words line up whatever the copy above them. On a solid accent or ink tile the hairline mixes from the ink that reads on the fill. Design: Thomas Marchi.`,
		},
	],
	related: [
		`ui-tiles`,
		`ui-collection`,
		`ui-card`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `04ef536b9d8fefb13fafef77d25d2a26a927f81441cc51f31009f5178537ac66`,
			'index.css': `e109240f13acf8a1b330ad3994318d8e8c033926a7df980070698066d45c59a3`,
			'index.js': `0d170f8f722d63e08d94cc633dec811900ec4b5600d0fb2a48c00bfb315622b7`,
			'manifest.js': `cf515a06e423e8909054cbeeb9aa5af19fa58fd1c0347d1870f4752397842648`,
		},
	},
};
export default manifest;
