/*
	DESCRIPTION: The pixel font of ui-pixel-text and the layout that sets a
	text in it. Every glyph is seven squares tall and as wide as its shape, so
	words keep their rhythm; the digits share one width, so a changing number
	keeps its place. Lowercase is drawn in capitals, an accented letter as its
	base letter, and a character the font lacks as a hollow box.
	layoutPixelText lays the lines out in squares: it breaks at '\n', wraps at
	spaces to a width when given one, justifies each line in the block, and
	draws each font pixel as scale × scale squares. Spacing is in font pixels,
	so it scales with the glyphs.
	── USAGE ────────────────────────────────────────────────────────────
	  const layout = layoutPixelText('Now\nstreaming', { scale: 2, justify: 'center' });
	  // layout.columns, layout.rows, layout.cells: [{ column, row }, …]
	─────────────────────────────────────────────────────────────────────
*/
const FONT_HEIGHT = 7;
/*
 * One glyph per line: seven rows, top to bottom, separated by spaces.
 * # is a lit square and . an empty one. Every row of a glyph has its width.
 * The keys are every character the font draws.
 */
export const GLYPH_ROWS = Object.freeze({
	' ': '... ... ... ... ... ... ...',
	'!': '# # # # # . #',
	'"': '#.# #.# ... ... ... ... ...',
	'#': '.#.#. .#.#. ##### .#.#. ##### .#.#. .#.#.',
	$: '..#.. .#### #.#.. .###. ..#.# ####. ..#..',
	'%': '##..# ##..# ...#. ..#.. .#... #..## #..##',
	'&': '.##.. #..#. #.#.. .#... #.#.# #..#. .##.#',
	'\'': '# # . . . . .',
	'(': '..# .#. #.. #.. #.. .#. ..#',
	')': '#.. .#. ..# ..# ..# .#. #..',
	'*': '..... ..#.. #.#.# .###. #.#.# ..#.. .....',
	'+': '..... ..#.. ..#.. ##### ..#.. ..#.. .....',
	',': '.. .. .. .. .# .# #.',
	'-': '.... .... .... #### .... .... ....',
	'.': '. . . . . . #',
	'/': '....# ....# ...#. ..#.. .#... #.... #....',
	0: '.###. #...# #..## #.#.# ##..# #...# .###.',
	1: '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
	2: '.###. #...# ....# ...#. ..#.. .#... #####',
	3: '##### ...#. ..#.. ...#. ....# #...# .###.',
	4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.',
	5: '##### #.... ####. ....# ....# #...# .###.',
	6: '..##. .#... #.... ####. #...# #...# .###.',
	7: '##### ....# ...#. ..#.. .#... .#... .#...',
	8: '.###. #...# #...# .###. #...# #...# .###.',
	9: '.###. #...# #...# .#### ....# ...#. .##..',
	':': '. . # . # . .',
	';': '.. .. .# .. .# .# #.',
	'<': '...# ..#. .#.. #... .#.. ..#. ...#',
	'=': '.... .... #### .... #### .... ....',
	'>': '#... .#.. ..#. ...# ..#. .#.. #...',
	'?': '.###. #...# ....# ...#. ..#.. ..... ..#..',
	'@': '.###. #...# ....# .##.# #.#.# #.#.# .###.',
	A: '.###. #...# #...# ##### #...# #...# #...#',
	B: '####. #...# #...# ####. #...# #...# ####.',
	C: '.###. #...# #.... #.... #.... #...# .###.',
	D: '####. #...# #...# #...# #...# #...# ####.',
	E: '##### #.... #.... ####. #.... #.... #####',
	F: '##### #.... #.... ####. #.... #.... #....',
	G: '.###. #...# #.... #.### #...# #...# .####',
	H: '#...# #...# #...# ##### #...# #...# #...#',
	I: '### .#. .#. .#. .#. .#. ###',
	J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
	K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#',
	L: '#.... #.... #.... #.... #.... #.... #####',
	M: '#...# ##.## #.#.# #.#.# #...# #...# #...#',
	N: '#...# #...# ##..# #.#.# #..## #...# #...#',
	O: '.###. #...# #...# #...# #...# #...# .###.',
	P: '####. #...# #...# ####. #.... #.... #....',
	Q: '.###. #...# #...# #...# #.#.# #..#. .##.#',
	R: '####. #...# #...# ####. #.#.. #..#. #...#',
	S: '.#### #.... #.... .###. ....# ....# ####.',
	T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
	U: '#...# #...# #...# #...# #...# #...# .###.',
	V: '#...# #...# #...# #...# #...# .#.#. ..#..',
	W: '#...# #...# #...# #.#.# #.#.# #.#.# .#.#.',
	X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
	Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..',
	Z: '##### ....# ...#. ..#.. .#... #.... #####',
	'[': '### #.. #.. #.. #.. #.. ###',
	'\\': '#.... #.... .#... ..#.. ...#. ....# ....#',
	']': '### ..# ..# ..# ..# ..# ###',
	'^': '..#.. .#.#. #...# ..... ..... ..... .....',
	_: '..... ..... ..... ..... ..... ..... #####',
	'`': '#. .# .. .. .. .. ..',
	'{': '..# .#. .#. #.. .#. .#. ..#',
	'|': '# # # # # # #',
	'}': '#.. .#. .#. ..# .#. .#. #..',
	'~': '..... ..... .#... #.#.# ...#. ..... .....',
	'·': '. . . # . . .',
	'←': '..... ..#.. .#... ##### .#... ..#.. .....',
	'↑': '..#.. .###. #.#.# ..#.. ..#.. ..#.. ..#..',
	'→': '..... ..#.. ...#. ##### ...#. ..#.. .....',
	'↓': '..#.. ..#.. ..#.. ..#.. #.#.# .###. ..#..',
	'♥': '..... .#.#. ##### ##### .###. ..#.. .....',
});
const MISSING_ROWS = '##### #...# #...# #...# #...# #...# #####';
const LINE_BREAKS = /\r\n?/g;
const MARKS = /\p{M}/gu;
function parseGlyph(rowText) {
	const rows = rowText.split(' ');
	const width = rows[0].length;
	const cells = [];
	for (let row = 0; row < FONT_HEIGHT; row += 1) {
		const line = rows[row] ?? '';
		for (let column = 0; column < width; column += 1) {
			if (line[column] === '#') {
				cells.push({
					column,
					row,
				});
			}
		}
	}
	return {
		width,
		cells,
	};
}
function parseGlyphs() {
	const glyphs = new Map();
	const characters = Object.keys(GLYPH_ROWS);
	const count = characters.length;
	for (let index = 0; index < count; index += 1) {
		glyphs.set(characters[index], parseGlyph(GLYPH_ROWS[characters[index]]));
	}
	return glyphs;
}
const GLYPHS = parseGlyphs();
const MISSING_GLYPH = parseGlyph(MISSING_ROWS);
/**
 * The glyph for one character of normalized text.
 * @param {string} character - One code point, already in capitals.
 * @returns {{width: number, cells: Array<{column: number, row: number}>}} Its width and lit squares; a hollow box when the font lacks it.
 */
export function glyphFor(character) {
	return GLYPHS.get(character) ?? MISSING_GLYPH;
}
/**
 * The text as the font draws it: one line break, tabs as spaces, accents dropped, capitals.
 * @param {*} text - Any value; a number is written out.
 * @returns {string} The normalized text.
 */
export function normalizePixelText(text) {
	return String(text ?? '').replace(LINE_BREAKS, '\n').replaceAll('\t', ' ')
		.normalize('NFD')
		.replace(MARKS, '')
		.toUpperCase();
}
/**
 * A whole number no lower than minimum, or fallback when value is not a number.
 * @param {*} value - The option as given.
 * @param {number} fallback - Used when value does not read as a number.
 * @param {number} minimum - The smallest value returned.
 * @returns {number} The whole number.
 */
export function wholeNumber(value, fallback, minimum) {
	const number = Math.floor(Number(value));
	if (Number.isFinite(number)) {
		return Math.max(minimum, number);
	}
	return fallback;
}
/**
 * Where a run starts in the room around it. start and end keep inset clear
 * when the room allows; a run larger than the room overflows at the end
 * (start), the start (end), or both sides (center).
 * @param {string} place - start, center or end. Anything else is center.
 * @param {number} room - The free squares: the space less the run, negative when the run is larger.
 * @param {number} [inset] - Squares to keep clear at the edge.
 * @returns {number} The offset of the run.
 */
export function placeOffset(place, room, inset) {
	const margin = Math.max(0, Math.min(inset ?? 0, Math.floor(room / 2)));
	switch (place) {
		case 'start': {
			return margin;
		}
		case 'end': {
			return room - margin;
		}
		default: {
			return Math.floor(room / 2);
		}
	}
}
function lineWidth(characters, letterSpacing) {
	const count = characters.length;
	if (count === 0) {
		return 0;
	}
	let width = letterSpacing * (count - 1);
	for (let index = 0; index < count; index += 1) {
		width += glyphFor(characters[index]).width;
	}
	return width;
}
/*
 * Greedy wrap at spaces. A word wider than the limit keeps a line of its own,
 * and the space a line breaks at is dropped.
 */
function wrapParagraph(paragraph, maxWidth, letterSpacing) {
	const characters = Array.from(paragraph);
	if (maxWidth <= 0 || lineWidth(characters, letterSpacing) <= maxWidth) {
		return [characters];
	}
	const words = paragraph.split(' ');
	const wordCount = words.length;
	const lines = [];
	let line = [];
	for (let index = 0; index < wordCount; index += 1) {
		const word = Array.from(words[index]);
		if (line.length === 0) {
			line = word;
			continue;
		}
		const joined = [
			...line,
			' ',
			...word,
		];
		if (lineWidth(joined, letterSpacing) <= maxWidth) {
			line = joined;
			continue;
		}
		lines.push(line);
		line = word;
	}
	lines.push(line);
	return lines;
}
function placeGlyph(cells, glyph, left, lineTop, scale) {
	const glyphCells = glyph.cells;
	const count = glyphCells.length;
	for (let index = 0; index < count; index += 1) {
		const column = (left + glyphCells[index].column) * scale;
		const row = (lineTop + glyphCells[index].row) * scale;
		for (let rowStep = 0; rowStep < scale; rowStep += 1) {
			for (let columnStep = 0; columnStep < scale; columnStep += 1) {
				cells.push({
					column: column + columnStep,
					row: row + rowStep,
				});
			}
		}
	}
}
/**
 * Lay a text out in squares.
 * @param {*} text - The text; '\n' breaks a line.
 * @param {object} [options] - Layout options.
 * @param {number} [options.scale] - Squares per font pixel on each side, 1 or more. Default 1.
 * @param {number} [options.letterSpacing] - Font pixels between glyphs. Default 1.
 * @param {number} [options.lineSpacing] - Font pixels between lines. Default 2.
 * @param {string} [options.justify] - start, center or end: each line in the block. Default center.
 * @param {number} [options.maxColumns] - Wrap at spaces to this many squares; 0 never wraps. Default 0.
 * @returns {{columns: number, rows: number, cells: Array<{column: number, row: number}>}} The block's size and its lit squares, in squares.
 */
export function layoutPixelText(text, options) {
	const normalized = normalizePixelText(text);
	if (normalized === '') {
		return {
			columns: 0,
			rows: 0,
			cells: [],
		};
	}
	const scale = wholeNumber(options?.scale, 1, 1);
	const letterSpacing = wholeNumber(options?.letterSpacing, 1, 0);
	const lineSpacing = wholeNumber(options?.lineSpacing, 2, 0);
	const maxWidth = Math.floor(wholeNumber(options?.maxColumns, 0, 0) / scale);
	const paragraphs = normalized.split('\n');
	const paragraphCount = paragraphs.length;
	const lines = [];
	let blockWidth = 0;
	for (let index = 0; index < paragraphCount; index += 1) {
		const wrapped = wrapParagraph(paragraphs[index], maxWidth, letterSpacing);
		const wrappedCount = wrapped.length;
		for (let lineIndex = 0; lineIndex < wrappedCount; lineIndex += 1) {
			const width = lineWidth(wrapped[lineIndex], letterSpacing);
			blockWidth = Math.max(blockWidth, width);
			lines.push({
				characters: wrapped[lineIndex],
				width,
			});
		}
	}
	const cells = [];
	const lineCount = lines.length;
	for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
		const line = lines[lineIndex];
		const lineTop = lineIndex * (FONT_HEIGHT + lineSpacing);
		const characterCount = line.characters.length;
		let left = placeOffset(options?.justify, blockWidth - line.width);
		for (let index = 0; index < characterCount; index += 1) {
			const glyph = glyphFor(line.characters[index]);
			placeGlyph(cells, glyph, left, lineTop, scale);
			left += glyph.width + letterSpacing;
		}
	}
	return {
		columns: blockWidth * scale,
		rows: ((lineCount * FONT_HEIGHT) + ((lineCount - 1) * lineSpacing)) * scale,
		cells,
	};
}
