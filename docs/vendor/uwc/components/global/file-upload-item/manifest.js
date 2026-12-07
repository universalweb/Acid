/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `file-upload-item`,
	tag: `ui-file-upload-item`,
	className: `UIFileUploadItem`,
	dirName: `file-upload-item`,
	version: `1.0.6`,
	description: `ui-file-upload-item — one selected-file row. Thumbnail (object URL for image/video, type-icon glyph otherwise) plus a type icon, name, size, and close. Emits file-upload-item:remove { id }.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-file-upload
  .state.multiple=\${true}
  @file-upload:select=\${this.handleFiles}
  @file-upload:remove=\${this.handleFiles}></ui-file-upload>`,
			js: `// ui-file-upload draws one ui-file-upload-item per chosen file. A page does not place the row.
// file-upload:select detail.data is files.
// file-upload:remove detail.data is file, files.
// file-upload-item:remove detail.data is id. The upload handles that event.
static state = {
  files: [],
};
handleFiles(domEvent) {
  this.state.files = domEvent.detail.data.files;
}`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `name:size:lastModified. The remove event carries it.`,
			sample: `notes.txt:1280:1`,
		},
		{
			name: `file`,
			type: `object|null`,
			default: `null`,
			description: `The chosen file. The upload writes it.`,
			sample: {
				name: `notes.txt`,
				type: `text/plain`,
				size: 1280,
			},
			fields: [
				{
					name: `name`,
					type: `string`,
					description: `The file name. The row shows it, and the remove control names it.`,
				},
				{
					name: `type`,
					type: `string`,
					description: `The media type. An image or a video gets a preview.`,
				},
				{
					name: `size`,
					type: `number`,
					description: `The size in bytes. The row shows it.`,
				},
			],
		},
		{
			name: `hasMedia`,
			type: `boolean`,
			default: `false`,
			description: `An image or video preview is showing. The row writes it from the file.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `file-upload-item:remove`,
			data: {
				id: `string`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d9690ac6be4ef134ea4b506e43569f027486c6c4b10eaa0299989dab3307a40f`,
			'index.css': `5ece29c3a1ced2f0a6371754a0ce010ffee486aa176c4b75a5b06ca9de4bee39`,
			'index.js': `c88eb370e1e086b6c4bcae9290d7e219b59f8b6dca6bf27e40e6bf242f806a97`,
			'manifest.js': `12e6a1a2a8b743dbf2bdd5331e5728bc031b2b0ba8008f91fa197d22249b126d`,
		},
	},
};
export default manifest;
