/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `attachment`,
	tag: `ui-attachment`,
	className: `UIAttachment`,
	dirName: `attachment`,
	version: `1.0.4`,
	description: `A file already sent or received. It shows the name, the size, and a type icon. It can be a link, or removable.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-attachment
  .state.name=\${'quote.pdf'}
  .state.size=\${248000}
  .state.mime=\${'application/pdf'}></ui-attachment>`,
			js: ``,
		},
		{
			title: `Removable`,
			html: `<ui-attachment
  .state.id=\${'quote'}
  .state.name=\${'quote.pdf'}
  .state.size=\${248000}
  .state.removable=\${true}
  @attachment:remove=\${this.handleRemove}></ui-attachment>`,
			js: `// attachment:remove detail.data is id, name.
// The row stays until the parent drops it.
static state = {
  removed: '',
};
handleRemove(domEvent) {
  this.state.removed = domEvent.detail.data.id;
}`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The record id. Remove and open carry it.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `The file name. The extension picks the icon when mime is empty.`,
			sample: `quote.pdf`,
		},
		{
			name: `size`,
			type: `number`,
			default: `0`,
			description: `Size in bytes. 0 and a blank hide the size line.`,
		},
		{
			name: `mime`,
			type: `string`,
			default: `''`,
			description: `The media type. Empty uses the extension. A thumbnail is drawn only for an image.`,
		},
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `Preview image for an image kind. A path the app serves. A failed image falls back to the type icon.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A caption under the name. Empty hides it.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `When set, the row is a link and attachment:open does not fire. Empty emits attachment:open on a press.`,
		},
		{
			name: `removable`,
			type: `boolean`,
			default: `false`,
			description: `Shows the remove control. The press emits attachment:remove and does not drop the row.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Ignores remove and open. A link press is cancelled.`,
		},
		{
			name: `size_`,
			type: `string`,
			default: `'md'`,
			description: `sm, md, or lg. The row's own size. size stays the byte count. Any other word is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `failedSrc`,
			type: `string`,
			default: `''`,
			description: `Written to the src that failed to load. A page does not bind it.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--attachment-figure-size`,
			default: `2rem`,
			description: `Side of the type icon or thumbnail. sm sets 1.5rem and lg sets 2.75rem.`,
		},
	],
	events: [
		{
			name: `attachment:remove`,
			data: {
				id: `string`,
				name: `string`,
			},
		},
		{
			name: `attachment:open`,
			data: {
				id: `string`,
				name: `string`,
				href: `string`,
			},
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `NOT a picker. ui-file-upload owns choosing files, and its row (ui-file-upload-item) is bound to a live \`File\` object with an object-URL preview it must revoke. An attachment is the settled counterpart: it takes plain values — a name, a byte count, a URL — because by the time it renders there is no File in hand, only a record of one. Both answer "what kind of file is this" through the shared ../file-kind.js, so they cannot disagree.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `643882f5376acfc3c9cbe1d48cef9933cda3fa7fd9daa2c7e47f9c932ab921ef`,
			'index.css': `d4982e46dec20dd236f4c86abd68fa637a6728956f240b07d7f3e9ed7bf46597`,
			'index.js': `beabb1449139f00b8011c007d44e065949f174a72915992dd847b7958aa3d2a5`,
			'manifest.js': `d545bcbc1be1554a929764e2167545fab2f12901b19f9b995a118bfaa1708191`,
		},
	},
};
export default manifest;
