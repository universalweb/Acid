/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `command-preview`,
	tag: `ui-command-preview`,
	className: `UICommandPreview`,
	dirName: `command-preview`,
	version: `1.0.0`,
	description: `The preview of one command palette row: a picture or a block of text, a title and detail rows. It sits in the palette's pane and in its Quick Look sheet, and it paints what the row gives and nothing else.`,
	category: `base>overlays>dialogs`,
	tags: [
		`preview`,
		`palette`,
		`command`,
		`detail`,
		`sheet`,
	],
	examples: [
		{
			title: `Basic`,
			html: `  <ui-command-preview .state.item=\${this.state.row} .state.variant=\${'pane'}></ui-command-preview>`,
			js: `  // The row is a palette item. A row with no preview shows its icon, label and description.
  static state = {
    row: {
      id: 'pump',
      label: 'Pump station',
      icon: 'gauge',
      preview: {
        image: '/images/robot-frien.jpg',
        alt: 'The pump station',
        description: 'Three pumps feed the north loop.',
        meta: [
          { label: 'Zone', value: 'North' },
          { label: 'Pumps', value: '3' },
        ],
      },
    },
  };`,
		},
	],
	attributes: [
		{
			name: `item`,
			type: `object`,
			default: `null`,
			description: `The palette row to preview: { id, label, icon, description, preview }, or null for none. preview is { kind?, image?, alt?, title?, description?, meta? }: kind is image when it has a picture and text otherwise, title falls back to the row's label, alt to the title, and meta is a list of { label, value } detail rows. A row with no preview shows its icon, label and its own description. A change of row plays a short swap.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The row's id.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The row's name. It is the title when the preview has none.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph beside the title.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `The row's own line, shown only while the row has no preview.`,
				},
				{
					name: `preview`,
					type: `object`,
					optional: true,
					description: `The preview: { kind?, image?, alt?, title?, description?, meta? }.`,
				},
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'pane'`,
			values: [`pane`, `sheet`],
			description: `pane is compact, for beside the list or above the field. sheet is roomier, for a modal, and holds its picture to a 3 / 2 ratio. Any other word is pane.`,
		},
		{
			name: `showTitle`,
			type: `boolean`,
			default: `true`,
			description: `False leaves the title, and the icon beside it, to the container, such as a modal whose heading already names the row.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Kinds`,
			body: `previewKind(preview) is the kind of a preview: its own kind, else image when it has a picture, else text. The module exports it, and the palette uses it to pick between a lightbox and a sheet for Quick Look. The host carries the variant and the kind as data-variant and data-kind. Everything is a binding: the text and the picture address are never read as markup.`,
		},
	],
	related: [
		`ui-command-palette`,
		`ui-command-item`,
		`ui-search-palette`,
		`ui-image`,
		`ui-detail-list`,
	],
	author: `Universal Web`,
	date: `2026-11-24`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b9fe6d9d959a25f0dd869e1a57d75b35332506873b77ba409c390fec55fe4b71`,
			'index.css': `cc65ae51c00e133a15b0fdb38da81f3b5f68321e47d5148b5113d7562a22d457`,
			'index.js': `6d5309314eacb56d9b7cf9afb456aa69ab2d2fd4340c7b44f55964c725f28fe4`,
			'manifest.js': `7968f81275939564a8f3af8cf91732c84952957dff4440200153e5feb4197fa4`,
		},
	},
};
export default manifest;
