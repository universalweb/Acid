/*
 * Line index for ui-code-block. Plugins hand back issues and spans. This
 * module merges them into the only structure the template paints. It does
 * not touch the DOM and it does not import a linter, speller, or styler.
 */
import {
	clamp,
	isArray,
	isNumber,
	isPlainObject,
	isString,
} from 'uwc/core/utilities.js';
const KIND_META = Object.freeze({
	comment: Object.freeze({
		place: 'before',
		icon: 'message-square',
		squiggle: false,
	}),
	error: Object.freeze({
		place: 'after',
		icon: 'circle-alert',
		squiggle: true,
	}),
	info: Object.freeze({
		place: 'after',
		icon: 'info',
		squiggle: false,
	}),
	recommendation: Object.freeze({
		place: 'after',
		icon: 'lightbulb',
		squiggle: false,
	}),
	/* A squiggle and its tooltip. Not a note above the line. */
	spelling: Object.freeze({
		place: '',
		icon: 'spell-check',
		squiggle: true,
	}),
	warning: Object.freeze({
		place: 'after',
		icon: 'triangle-alert',
		squiggle: true,
	}),
});
const SEVERITY = Object.freeze({
	error: 0,
	warning: 1,
	recommendation: 2,
	spelling: 3,
	info: 4,
	comment: 5,
});
const CHIP_ORDER = Object.freeze([
	'error',
	'warning',
	'recommendation',
	'info',
	'comment',
]);
const SAFE_HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const SAFE_VAR = /^var\(--[A-Za-z0-9-]+\)$/;
const SAFE_CALL = /^(?:oklch|oklab|rgb|rgba|hsl|hsla|color)\(/;
/**
 * Keep a styler color only when it cannot escape into markup.
 * @param {string} value - Candidate color.
 * @returns {string} The color, or empty when it is not a safe color.
 */
export function safeColor(value) {
	if (!isString(value)) {
		return '';
	}
	const color = value.trim();
	if (SAFE_HEX.test(color) || SAFE_VAR.test(color)) {
		return color;
	}
	if (!SAFE_CALL.test(color) || !color.endsWith(')')) {
		return '';
	}
	if (color.includes(';') || color.includes('{') || color.includes('}') || color.includes('<') || color.includes('>')) {
		return '';
	}
	return color;
}
/**
 * @param {string} text - One source line.
 * @param {{ start: number, end: number, role?: string, color?: string, italic?: boolean, bold?: boolean }[]} spans - Styler spans.
 * @param {{ start: number, end: number, kind: string, tooltip: string }[]} marks - Squiggles and tooltips.
 * @returns {object[]} Atomic slices.
 */
export function sweepLine(text, spans, marks) {
	const textLength = text.length;
	if (textLength === 0) {
		return [
			{
				text: '',
				role: '',
				mark: '',
				tooltip: '',
				style: null,
				key: '0',
			},
		];
	}
	const bounds = [0, textLength];
	pushBounds(bounds, spans, textLength);
	pushBounds(bounds, marks, textLength);
	bounds.sort(compareNumber);
	const points = [];
	let last = -1;
	for (let index = 0; index < bounds.length; index += 1) {
		const point = bounds[index];
		if (point !== last) {
			points.push(point);
			last = point;
		}
	}
	const slices = [];
	for (let index = 0; index < points.length - 1; index += 1) {
		const start = points[index];
		const end = points[index + 1];
		if (end <= start) {
			continue;
		}
		const span = coveringSpan(spans, start);
		const mark = coveringMark(marks, start);
		slices.push({
			text: text.slice(start, end),
			role: span && isString(span.role) ? span.role : '',
			mark: mark ? mark.kind : '',
			tooltip: mark && mark.tooltip ? mark.tooltip : '',
			style: paintStyle(span),
			key: String(start),
		});
	}
	return slices;
}
/**
 * Build the paint index. `style` may be Shiki `{ tokens }`, `{ lines: [{ spans }] }`,
 * or `{ codeTokens }` from the in-house tokenizer. Issues are already in merge
 * order: lint first, then spelling.
 * @param {object} options - Frozen source plus plugin results.
 * @returns {object} Lines, gutter width, and summary counts.
 */
export function buildIndex(options) {
	const source = isString(options.source) ? options.source : '';
	const paint = styleColors(options.style);
	const forcedPlace = options.annotationPlace === 'before' || options.annotationPlace === 'after';
	const placeMode = forcedPlace ? options.annotationPlace : 'mix';
	const rawLines = source === '' ? [] : source.split('\n');
	const lineCount = rawLines.length;
	const spansByLine = spansFor(rawLines, options.style);
	const issues = normalizeIssues(options.issues, lineCount, rawLines);
	const grouped = groupIssues(issues, placeMode);
	const counts = {
		error: 0,
		warning: 0,
		recommendation: 0,
		spelling: 0,
		info: 0,
		comment: 0,
	};
	for (let index = 0; index < issues.length; index += 1) {
		const kind = issues[index].kind;
		counts[kind] += 1;
	}
	const lines = new Array(lineCount);
	for (let index = 0; index < lineCount; index += 1) {
		const number = index + 1;
		const text = rawLines[index];
		const group = grouped[number];
		const spans = spansByLine[index] || [];
		lines[index] = {
			number,
			text,
			slices: sweepLine(text, spans, group ? group.marks : []),
			before: group ? collapseNotes(group.before) : null,
			after: group ? collapseNotes(group.after) : null,
			tint: group ? group.tint : '',
		};
	}
	let code = 0;
	for (let index = 0; index < CHIP_ORDER.length; index += 1) {
		code += counts[CHIP_ORDER[index]];
	}
	const chips = [];
	for (let index = 0; index < CHIP_ORDER.length; index += 1) {
		const kind = CHIP_ORDER[index];
		if (counts[kind] > 0) {
			chips.push({
				id: kind,
				icon: KIND_META[kind].icon,
				count: counts[kind],
			});
		}
	}
	const digits = lineCount === 0 ? 1 : String(lineCount).length;
	return {
		source,
		fg: paint.fg,
		bg: paint.bg,
		gutterDigits: Math.max(2, digits),
		lines,
		summary: {
			code,
			spelling: counts.spelling,
			lines: lineCount,
			byKind: counts,
			chips,
		},
	};
}
function compareNumber(left, right) {
	return left - right;
}
function pushBounds(bounds, items, textLength) {
	if (!isArray(items)) {
		return;
	}
	for (let index = 0; index < items.length; index += 1) {
		const item = items[index];
		if (!item) {
			continue;
		}
		const start = clamp(item.start, 0, textLength);
		const end = clamp(item.end, 0, textLength);
		if (end <= start) {
			continue;
		}
		bounds.push(start);
		bounds.push(end);
	}
}
function coveringSpan(spans, start) {
	if (!isArray(spans)) {
		return null;
	}
	let found = null;
	for (let index = 0; index < spans.length; index += 1) {
		const span = spans[index];
		if (span && span.start <= start && start < span.end) {
			found = span;
		}
	}
	return found;
}
function coveringMark(marks, start) {
	let found = null;
	let rank = 99;
	for (let index = 0; index < marks.length; index += 1) {
		const mark = marks[index];
		if (mark.start <= start && start < mark.end) {
			const next = SEVERITY[mark.kind];
			if (found === null || next < rank) {
				found = mark;
				rank = next;
			}
		}
	}
	return found;
}
function paintStyle(span) {
	if (!span) {
		return null;
	}
	const style = {};
	let used = false;
	const color = safeColor(span.color);
	if (color !== '') {
		style.color = color;
		used = true;
	}
	if (span.italic === true) {
		style.fontStyle = 'italic';
		used = true;
	}
	if (span.bold === true) {
		style.fontWeight = '700';
		used = true;
	}
	if (!used) {
		return null;
	}
	return style;
}
function spansFor(rawLines, style) {
	const lineCount = rawLines.length;
	const empty = new Array(lineCount);
	for (let index = 0; index < lineCount; index += 1) {
		empty[index] = [];
	}
	if (!isPlainObject(style)) {
		return empty;
	}
	if (isArray(style.tokens)) {
		return spansFromShiki(style.tokens, lineCount);
	}
	if (isArray(style.lines)) {
		return spansFromLines(style.lines, lineCount);
	}
	if (isArray(style.codeTokens)) {
		return spansFromCodeTokens(style.codeTokens, lineCount);
	}
	return empty;
}
function spansFromLines(lines, lineCount) {
	const spans = new Array(lineCount);
	for (let index = 0; index < lineCount; index += 1) {
		const row = lines[index];
		spans[index] = row && isArray(row.spans) ? row.spans : [];
	}
	return spans;
}
function spansFromShiki(tokens, lineCount) {
	const spans = new Array(lineCount);
	const count = Math.min(tokens.length, lineCount);
	for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
		spans[lineIndex] = [];
	}
	for (let lineIndex = 0; lineIndex < count; lineIndex += 1) {
		const row = tokens[lineIndex];
		if (!isArray(row)) {
			continue;
		}
		let column = 0;
		for (let tokenIndex = 0; tokenIndex < row.length; tokenIndex += 1) {
			const token = row[tokenIndex];
			if (!isPlainObject(token)) {
				continue;
			}
			const content = isString(token.content) ? token.content : '';
			const start = isNumber(token.offset) ? token.offset : column;
			const fontStyle = isNumber(token.fontStyle) ? token.fontStyle : 0;
			if (content.length > 0) {
				spans[lineIndex].push({
					start,
					end: start + content.length,
					role: '',
					color: isString(token.color) ? token.color : '',
					italic: (fontStyle & 1) === 1,
					bold: (fontStyle & 2) === 2,
				});
			}
			column = start + content.length;
		}
	}
	return spans;
}
function spansFromCodeTokens(tokens, lineCount) {
	const spans = [];
	for (let index = 0; index < lineCount; index += 1) {
		spans.push([]);
	}
	if (lineCount === 0) {
		return spans;
	}
	let lineIndex = 0;
	let column = 0;
	for (let index = 0; index < tokens.length; index += 1) {
		const token = tokens[index];
		if (!isPlainObject(token) || !isString(token.text)) {
			continue;
		}
		const text = token.text;
		let cursor = 0;
		while (cursor < text.length) {
			const newline = text.indexOf('\n', cursor);
			if (newline === -1) {
				const rest = text.slice(cursor);
				pushTokenSpan(spans, lineIndex, column, rest, token.kind);
				column += rest.length;
				break;
			}
			const part = text.slice(cursor, newline);
			pushTokenSpan(spans, lineIndex, column, part, token.kind);
			lineIndex += 1;
			column = 0;
			cursor = newline + 1;
			if (lineIndex >= lineCount) {
				return spans;
			}
		}
	}
	return spans;
}
function pushTokenSpan(spans, lineIndex, column, part, kind) {
	if (part.length === 0 || lineIndex >= spans.length) {
		return;
	}
	spans[lineIndex].push({
		start: column,
		end: column + part.length,
		role: isString(kind) ? kind : '',
		color: '',
	});
}
function normalizeIssues(rawIssues, lineCount, rawLines) {
	if (!isArray(rawIssues) || lineCount === 0) {
		return [];
	}
	const issues = [];
	for (let index = 0; index < rawIssues.length; index += 1) {
		const issue = normalizeIssue(rawIssues[index], rawLines);
		if (issue) {
			issues.push(issue);
		}
	}
	return issues;
}
function normalizeIssue(raw, rawLines) {
	if (!isPlainObject(raw) || !KIND_META[raw.kind]) {
		return null;
	}
	const line = isNumber(raw.line) ? raw.line : 0;
	if (line < 1 || line > rawLines.length) {
		return null;
	}
	const meta = KIND_META[raw.kind];
	const lineLength = rawLines[line - 1].length;
	const column = isNumber(raw.column) && raw.column > 0 ? raw.column : 1;
	const start = clamp(column - 1, 0, lineLength);
	const endColumn = isNumber(raw.endColumn) && raw.endColumn > column ? raw.endColumn : column + 1;
	const end = clamp(endColumn - 1, start, lineLength);
	const endLine = boundedEndLine(raw.endLine, line, rawLines.length);
	const place = raw.place === 'before' || raw.place === 'after' ? raw.place : '';
	let squiggle = meta.squiggle;
	if (raw.squiggle === false) {
		squiggle = false;
	} else if (raw.squiggle === true) {
		squiggle = true;
	}
	const typeName = isString(raw.typeName) && raw.typeName !== '' ? raw.typeName : raw.kind;
	const message = isString(raw.message) ? raw.message : '';
	const suggestion = isString(raw.suggestion) ? raw.suggestion : '';
	const icon = isString(raw.icon) && raw.icon !== '' ? raw.icon : meta.icon;
	return {
		line,
		start,
		end,
		kind: raw.kind,
		typeName,
		message,
		suggestion,
		icon,
		place,
		squiggle,
		fallbackPlace: meta.place,
		marks: endLine === line ? singleMark(line, start, end) : spreadMarks(rawLines, line, start, endLine, raw.endColumn),
	};
}
function boundedEndLine(endLine, line, lineCount) {
	if (!isNumber(endLine) || endLine <= line) {
		return line;
	}
	if (endLine > lineCount) {
		return lineCount;
	}
	return endLine;
}
function singleMark(line, start, end) {
	if (end <= start) {
		return [];
	}
	return [
		{
			line,
			start,
			end,
		},
	];
}
function spreadMarks(rawLines, line, start, endLine, endColumn) {
	const marks = [];
	const firstLength = rawLines[line - 1].length;
	if (firstLength > start) {
		marks.push({
			line,
			start,
			end: firstLength,
		});
	}
	for (let cursor = line + 1; cursor < endLine; cursor += 1) {
		const lineLength = rawLines[cursor - 1].length;
		if (lineLength > 0) {
			marks.push({
				line: cursor,
				start: 0,
				end: lineLength,
			});
		}
	}
	const lastLength = rawLines[endLine - 1].length;
	const end = isNumber(endColumn) && endColumn > 0 ? clamp(endColumn - 1, 0, lastLength) : lastLength;
	if (end > 0) {
		marks.push({
			line: endLine,
			start: 0,
			end,
		});
	}
	return marks;
}
function groupIssues(issues, placeMode) {
	const grouped = [];
	for (let index = 0; index < issues.length; index += 1) {
		const issue = issues[index];
		const bucket = noteBucket(grouped, issue.line);
		paintTint(bucket, issue.kind);
		pushIssueMarks(grouped, issue);
		if (issue.kind === 'spelling') {
			continue;
		}
		const place = placeMode === 'mix' ? (issue.place || issue.fallbackPlace) : placeMode;
		const note = {
			kind: issue.kind,
			typeName: issue.typeName,
			message: issue.message,
			icon: issue.icon,
			place,
		};
		if (place === 'before') {
			bucket.before.push(note);
		} else {
			bucket.after.push(note);
		}
	}
	return grouped;
}
function noteBucket(grouped, lineNumber) {
	const existing = grouped[lineNumber];
	if (existing) {
		return existing;
	}
	const bucket = {
		before: [],
		after: [],
		marks: [],
		tint: '',
		rank: 99,
	};
	grouped[lineNumber] = bucket;
	return bucket;
}
function paintTint(bucket, kind) {
	const rank = SEVERITY[kind];
	if (rank < bucket.rank) {
		bucket.rank = rank;
		bucket.tint = kind;
	}
}
function pushIssueMarks(grouped, issue) {
	const marks = issue.marks;
	if (isArray(marks)) {
		const tooltip = issue.suggestion === '' ? issue.message : issue.suggestion;
		for (let index = 0; index < marks.length; index += 1) {
			const mark = marks[index];
			const bucket = noteBucket(grouped, mark.line);
			paintTint(bucket, issue.kind);
			if (issue.squiggle === true && mark.end > mark.start) {
				bucket.marks.push({
					start: mark.start,
					end: mark.end,
					kind: issue.kind,
					tooltip,
				});
			}
		}
	}
}
function styleColors(style) {
	if (!isPlainObject(style)) {
		return {
			fg: '',
			bg: '',
		};
	}
	return {
		fg: safeColor(style.fg),
		bg: safeColor(style.bg),
	};
}
function collapseNotes(notes) {
	if (!notes || notes.length === 0) {
		return null;
	}
	if (notes.length === 1) {
		const note = notes[0];
		return {
			kind: note.kind,
			icon: note.icon,
			text: note.message,
			tooltip: '',
			multiple: false,
			beam: note.kind,
			place: note.place,
		};
	}
	const names = [];
	const seen = new Set();
	let best = notes[0];
	let bestRank = SEVERITY[best.kind];
	for (let index = 0; index < notes.length; index += 1) {
		const note = notes[index];
		if (!seen.has(note.typeName)) {
			seen.add(note.typeName);
			names.push(note.typeName);
		}
		const rank = SEVERITY[note.kind];
		if (rank < bestRank) {
			best = note;
			bestRank = rank;
		}
	}
	return {
		kind: best.kind,
		icon: 'layers',
		text: notes[0].message,
		tooltip: names.join(', '),
		multiple: true,
		beam: best.kind,
		place: notes[0].place,
	};
}
