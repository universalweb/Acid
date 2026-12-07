/*
 * Shared FILE VOCABULARY — what kind of file this is, which icon stands for it,
 * and how to say its size.
 *
 * These lived inside ui-file-upload-item, which is the row of a *picker*. But
 * "what kind of file is this" is not a property of picking one: ui-attachment
 * shows a file the user has ALREADY sent or received, with no input element in
 * sight, and it needs exactly the same three answers. Extracting rather than
 * copying is what stops the two drifting on what counts as an image, or on
 * whether 1024 bytes reads as "1.0 KB".
 *
 * Deliberately dependency-free — no framework import — so it can be tested
 * directly and consumed from anywhere, the same shape as notice-stack.js.
 */
const KIND_BY_EXT = Object.freeze({
	'7z': 'archive',
	aac: 'audio',
	avi: 'video',
	avif: 'image',
	bmp: 'image',
	c: 'code',
	cjs: 'code',
	cpp: 'code',
	css: 'code',
	csv: 'spreadsheet',
	doc: 'text',
	docx: 'text',
	flac: 'audio',
	gif: 'image',
	go: 'code',
	gz: 'archive',
	h: 'code',
	html: 'code',
	ico: 'image',
	java: 'code',
	jpeg: 'image',
	jpg: 'image',
	js: 'code',
	json: 'json',
	jsx: 'code',
	m4a: 'audio',
	md: 'text',
	mjs: 'code',
	mkv: 'video',
	mov: 'video',
	mp3: 'audio',
	mp4: 'video',
	ogg: 'audio',
	ogv: 'video',
	pdf: 'text',
	png: 'image',
	py: 'code',
	rar: 'archive',
	rs: 'code',
	rtf: 'text',
	svg: 'image',
	tar: 'archive',
	tgz: 'archive',
	ts: 'code',
	tsv: 'spreadsheet',
	tsx: 'code',
	txt: 'text',
	wav: 'audio',
	webm: 'video',
	webp: 'image',
	xls: 'spreadsheet',
	xlsx: 'spreadsheet',
	zip: 'archive',
});
/*
 * The language or tool a file is written in, as a brand glyph (icon/brands.js),
 * the way an editor's file icons show it. The brand- prefix keeps a slug from
 * ever resolving to a Lucide glyph of the same name.
 */
const LANGUAGE_BY_EXT = Object.freeze({
	bash: 'brand-gnubash',
	c: 'brand-c',
	cc: 'brand-cplusplus',
	cjs: 'brand-javascript',
	cpp: 'brand-cplusplus',
	css: 'brand-css3',
	cts: 'brand-typescript',
	cxx: 'brand-cplusplus',
	dart: 'brand-dart',
	go: 'brand-go',
	gql: 'brand-graphql',
	graphql: 'brand-graphql',
	h: 'brand-c',
	hpp: 'brand-cplusplus',
	htm: 'brand-html5',
	html: 'brand-html5',
	java: 'brand-openjdk',
	js: 'brand-javascript',
	json: 'brand-json',
	jsx: 'brand-react',
	kt: 'brand-kotlin',
	kts: 'brand-kotlin',
	less: 'brand-less',
	lua: 'brand-lua',
	md: 'brand-markdown',
	mjs: 'brand-javascript',
	mts: 'brand-typescript',
	php: 'brand-php',
	py: 'brand-python',
	rb: 'brand-ruby',
	rs: 'brand-rust',
	sass: 'brand-sass',
	scss: 'brand-sass',
	sh: 'brand-gnubash',
	svelte: 'brand-svelte',
	swift: 'brand-swift',
	toml: 'brand-toml',
	ts: 'brand-typescript',
	tsx: 'brand-react',
	vue: 'brand-vuedotjs',
	yaml: 'brand-yaml',
	yml: 'brand-yaml',
	zsh: 'brand-gnubash',
});
// Files a tool names in full, whatever their extension says.
const LANGUAGE_BY_NAME = Object.freeze({
	'.env': 'brand-dotenv',
	'.gitattributes': 'brand-git',
	'.gitignore': 'brand-git',
	'.gitmodules': 'brand-git',
	'docker-compose.yml': 'brand-docker',
	dockerfile: 'brand-docker',
	'package.json': 'brand-npm',
});
const PATH_SEPARATOR = /[\\/]/;
const KIND_ICON = Object.freeze({
	archive: 'file-archive',
	audio: 'file-audio',
	code: 'file-code',
	file: 'file',
	image: 'file-image',
	json: 'file-json',
	spreadsheet: 'file-spreadsheet',
	text: 'file-text',
	video: 'file-video',
});
/**
 * File extension without the leading dot.
 * @param {string} fileName - Original file name.
 * @returns {string} Lowercase extension, or empty.
 */
export function extensionOf(fileName) {
	const text = String(fileName || '').toLowerCase();
	const dot = text.lastIndexOf('.');
	if (dot < 0 || dot === text.length - 1) {
		return '';
	}
	return text.slice(dot + 1);
}
/**
 * Coarse kind used for the type icon and for whether a media thumb is possible.
 * MIME wins when it is meaningful; the extension is the fallback, because a
 * file dragged from some sources arrives with an empty or generic type.
 * @param {string} mime - File MIME (`File.type`).
 * @param {string} fileName - Original file name.
 * @returns {string} Kind token.
 */
export function fileKind(mime, fileName) {
	const mimeText = String(mime || '').toLowerCase();
	if (mimeText.startsWith('image/')) {
		return 'image';
	}
	if (mimeText.startsWith('video/')) {
		return 'video';
	}
	if (mimeText.startsWith('audio/')) {
		return 'audio';
	}
	if (mimeText === 'application/json' || mimeText.endsWith('+json')) {
		return 'json';
	}
	if (
		mimeText === 'text/javascript' ||
		mimeText === 'application/javascript' ||
		mimeText === 'application/typescript'
	) {
		return 'code';
	}
	if (
		mimeText === 'text/csv' ||
		mimeText.includes('spreadsheet') ||
		mimeText.includes('excel')
	) {
		return 'spreadsheet';
	}
	if (
		mimeText.includes('zip') ||
		mimeText.includes('tar') ||
		mimeText.includes('compressed') ||
		mimeText.includes('gzip')
	) {
		return 'archive';
	}
	if (mimeText.startsWith('text/')) {
		return 'text';
	}
	if (
		mimeText === 'application/pdf' ||
		mimeText.includes('word') ||
		mimeText.includes('document')
	) {
		return 'text';
	}
	return KIND_BY_EXT[extensionOf(fileName)] || 'file';
}
/**
 * Lucide icon name for a file kind.
 * @param {string} kind - Kind token from `fileKind`.
 * @returns {string} Sprite id.
 */
export function fileTypeIcon(kind) {
	return KIND_ICON[kind] || KIND_ICON.file;
}
/**
 * The file's own name: the last part of a path, after either slash.
 * @param {string} filePath - A file name or a path to one.
 * @returns {string} The name as written, or '' for a path that ends in a slash.
 */
export function fileBaseName(filePath) {
	return String(filePath || '').split(PATH_SEPARATOR).pop();
}
/**
 * Icon for one file: the glyph of the language or tool it is written in when
 * one is known (index.css a CSS logo, Dockerfile the Docker whale), else the
 * Lucide icon for its kind.
 * @param {string} mime - File MIME, or empty.
 * @param {string} filePath - A file name or a path to one.
 * @returns {string} A ui-icon name.
 */
export function fileIcon(mime, filePath) {
	const baseName = fileBaseName(filePath).toLowerCase();
	return LANGUAGE_BY_NAME[baseName] || LANGUAGE_BY_EXT[extensionOf(baseName)] || fileTypeIcon(fileKind(mime, baseName));
}
const LANGUAGE_ALIAS = Object.freeze({
	bash: 'sh',
	javascript: 'js',
	markdown: 'md',
	python: 'py',
	shell: 'sh',
	typescript: 'ts',
});
/* Brand colours editors already use for these glyphs. Keyed by icon so aliases share one. */
const LANGUAGE_COLOR = Object.freeze({
	'brand-c': '#a8b9cc',
	'brand-cplusplus': '#00599c',
	'brand-css3': '#264de4',
	'brand-dart': '#0175c2',
	'brand-docker': '#2496ed',
	'brand-dotenv': '#ecd53f',
	'brand-git': '#f05032',
	'brand-gnubash': '#4eaa25',
	'brand-go': '#00add8',
	'brand-graphql': '#e10098',
	'brand-html5': '#e34f26',
	'brand-javascript': '#f7df1e',
	'brand-json': '#f5c518',
	'brand-kotlin': '#7f52ff',
	'brand-less': '#1d365d',
	'brand-lua': '#000080',
	'brand-markdown': '#519aba',
	'brand-npm': '#cb3837',
	'brand-openjdk': '#ea2d2e',
	'brand-php': '#777bb4',
	'brand-python': '#3776ab',
	'brand-react': '#61dafb',
	'brand-ruby': '#cc342d',
	'brand-rust': '#dea584',
	'brand-sass': '#cf649a',
	'brand-svelte': '#ff3e00',
	'brand-swift': '#f05138',
	'brand-toml': '#9c4221',
	'brand-typescript': '#3178c6',
	'brand-vuedotjs': '#41b883',
	'brand-yaml': '#cb171e',
});
/**
 * Brand glyph for a code-block language label. Aliases fold onto the same
 * extension table `fileIcon` uses, so `js` and `javascript` share one mark.
 * @param {string} language - Language token. Empty uses the code-file glyph.
 * @returns {string} A ui-icon name.
 */
export function languageIcon(language) {
	const token = String(language || '').trim().toLowerCase();
	if (token === '') {
		return fileTypeIcon('code');
	}
	const extension = LANGUAGE_ALIAS[token] || token;
	return LANGUAGE_BY_EXT[extension] || fileTypeIcon('code');
}
/**
 * Usual brand colour for a language glyph. Empty when the glyph has none.
 * @param {string} language - Language token.
 * @returns {string} A hex colour, or empty.
 */
export function languageColor(language) {
	return LANGUAGE_COLOR[languageIcon(language)] || '';
}
// A file's size in words: core formatBytes, under the name the file rows read.
export { formatBytes as formatFileSize } from 'uwc/core/format/number.js';
