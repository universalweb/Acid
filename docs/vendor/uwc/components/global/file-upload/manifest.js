/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `file-upload`,
	tag: `ui-file-upload`,
	className: `UIFileUpload`,
	dirName: `file-upload`,
	version: `1.3.1`,
	description: `ui-file-upload — choose + drag/drop file list. el.files is the picked File list, as on a native file input, and el.value is the same list. \`fileItems\` is the reactive render buffer of \`{ id, file }\` (File by reference). Rows are \`ui-file-upload-item\`. Emits file-upload:select {files}, file-upload:remove {file,files}, file-upload:clear {files}.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-file-upload
  .state.multiple=\${true}
  .state.accept=\${'image/*'}
  @file-upload:select=\${this.handleFiles}
  @file-upload:remove=\${this.handleFiles}></ui-file-upload>`,
			js: `// file-upload:select detail.data is files.
// file-upload:remove detail.data is file, files.
// The chosen files live on the control. The event hands the parent the list.
static state = {
  files: [],
};
handleFiles(domEvent) {
  this.state.files = domEvent.detail.data.files;
}`,
		},
		{
			title: `One file`,
			html: `<ui-file-upload
  .state.accept=\${'.pdf'}
  @file-upload:select=\${this.handleFiles}
  @file-upload:clear=\${this.handleClear}></ui-file-upload>`,
			js: `// file-upload:select detail.data is files.
// file-upload:clear detail.data is files.
static state = {
  files: [],
};
handleFiles(domEvent) {
  this.state.files = domEvent.detail.data.files;
}
handleClear() {
  this.state.files = [];
}`,
		},
	],
	attributes: [
		{
			name: `accept`,
			type: `string`,
			default: `''`,
			description: `The native accept filter. Empty allows every file. Any other accept filter works.`,
			values: [
				``,
				`image/*`,
				`.pdf`,
				`audio/*`,
			],
		},
		{
			name: `multiple`,
			type: `boolean`,
			default: `false`,
			description: `Off keeps one file. On keeps every accepted file.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Drops, Choose, Clear and the file input are ignored. A disabled fieldset does the same.`,
		},
		{
			name: `chooseLabel`,
			type: `string`,
			default: `'Choose'`,
			description: `The button words.`,
		},
		{
			name: `dropLabel`,
			type: `string`,
			default: `'Drop files here or click to browse'`,
			description: `The words in the drop zone.`,
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'No files selected.'`,
			description: `The line when nothing is chosen.`,
		},
		{
			name: `over`,
			type: `boolean`,
			default: `false`,
			description: `A drag is over the zone. The control writes it.`,
		},
		{
			name: `fileItems`,
			type: `array`,
			default: `[]`,
			description: `The rows, { id, file }. Written from the chosen files. A page does not seed it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The file identity: name, size, and lastModified. The upload writes it.`,
				},
				{
					name: `file`,
					type: `object`,
					description: `The browser File. The upload writes it.`,
				},
			],
		},
		{
			name: `uploadIcon`,
			type: `object`,
			default: `{ name: 'upload', size: 'lg' }`,
			description: `Glyph in the drop zone.`,
			fields: [
				{
					name: `name`,
					type: `string`,
					optional: true,
					description: `The glyph. The default is upload.`,
				},
				{
					name: `size`,
					type: `string`,
					optional: true,
					description: `The icon size. The default is lg.`,
					values: [
						`xs`,
						`sm`,
						`md`,
						`lg`,
						`xl`,
					],
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `file-upload:select`,
			data: {
				files: `array`,
			},
		},
		{
			name: `file-upload:remove`,
			data: {
				file: `object`,
				files: `array`,
			},
		},
		{
			name: `file-upload:clear`,
			data: {
				files: `array`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `The upload is a form control. name submits one entry per file, and each entry is the file itself. No files send nothing. required fails when nothing is chosen, with Please select a file, and the check focuses Choose. disabled blocks Choose, the drop, the file input and Clear, and a disabled fieldset does the same. el.files is the picked File list, as on a native file input, and el.value is the same list. A write takes one file, a list or a file list, drops anything that is not a file, keeps one of each, and keeps the first unless multiple is on. It does not apply the accept filter, and it sends no event. Reset puts back the files from when the element connected, which start empty. The hidden file input is out of the tab order, so Choose is the one keyboard stop.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b5af577d7a4c0162507c6bd7cec41c0acdd3133565a8a8085bcb37fa3456bc72`,
			'index.css': `b17bcf9f800e1d915eddc446968bbc83b22b05f5eeb2d67853f732d39916dfb7`,
			'index.js': `e1cfe92f95dfa9b0aa04b1494a406a1bc933862ac53afa9c0ff9099020bf666b`,
			'manifest.js': `f609ae1b334206c62b4982b5bbbaeaf7d9ed893a711c299f68b06baf1b08a9f2`,
		},
	},
};
export default manifest;
