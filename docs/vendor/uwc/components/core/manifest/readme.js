/*
	NAME: renderReadme
	Author: TM-UWC-i0
	Date: 2026-09-07
	DESCRIPTION: Pure markdown renderer for a UWC component identity manifest.
	No fs, no node:*, no bare specifiers — core is self-contained. The Node
	generator and the runtime getREADME() path both call this; neither owns
	markdown.
	── USAGE ────────────────────────────────────────────────────────────
	  renderReadme(manifest) → markdown string
	─────────────────────────────────────────────────────────────────────
*/
import {
	isArray,
	isEmpty,
	isPlainObject,
	isString,
	noValue,
} from '../utilities.js';
import { rowValues, valueSource } from './values.js';
/**
 * Coerce a value to a string. Non-strings become ''.
 * @param {unknown} value - candidate
 * @returns {string} string or empty
 */
function asText(value) {
	if (isString(value)) {
		return value;
	}
	return '';
}
/**
 * Escape a markdown table cell (pipes and newlines).
 * @param {unknown} value - cell contents
 * @returns {string} escaped cell text
 */
function cellText(value) {
	return asText(value).replaceAll('|', '\\|').replaceAll('\n', ' ');
}
/**
 * Format a structured default for a table cell.
 * @param {unknown} value - attribute or css default
 * @returns {string} cell markdown
 */
function renderDefault(value) {
	if (noValue(value)) {
		return '';
	}
	if (isString(value)) {
		return `\`${cellText(value)}\``;
	}
	return `\`${cellText(JSON.stringify(value))}\``;
}
/**
 * Render a GitHub-flavored markdown table. Empty rows yield ''.
 * @param {string[]} headers - column titles
 * @param {string[][]} rows - already-formatted cells
 * @returns {string} table markdown, or empty
 */
function renderTable(headers, rows) {
	if (!isArray(rows) || rows.length === 0) {
		return '';
	}
	const headerCount = headers.length;
	const headerLine = `| ${headers.join(' | ')} |`;
	const ruleParts = [];
	for (let headerIndex = 0; headerIndex < headerCount; headerIndex++) {
		ruleParts.push('---');
	}
	const lines = [
		headerLine,
		`| ${ruleParts.join(' | ')} |`,
	];
	const rowCount = rows.length;
	for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
		lines.push(`| ${rows[rowIndex].join(' | ')} |`);
	}
	return lines.join('\n');
}
/**
 * Fenced code block. Body is emitted verbatim.
 * @param {string} lang - fence language
 * @param {string} body - source
 * @returns {string} fenced block
 */
function renderFenced(lang, body) {
	return `\`\`\`${lang}\n${body}\n\`\`\``;
}
/**
 * One example: optional ### title plus html/js fences.
 * @param {object} example - { title, html, js }
 * @returns {string} markdown, or empty
 */
function renderExample(example) {
	if (!isPlainObject(example)) {
		return '';
	}
	const blocks = [];
	const title = asText(example.title);
	if (!isEmpty(title)) {
		blocks.push(`### ${title}`);
	}
	const html = asText(example.html);
	if (!isEmpty(html)) {
		blocks.push(renderFenced('html', html));
	}
	const jsSource = asText(example.js);
	if (!isEmpty(jsSource)) {
		blocks.push(renderFenced('js', jsSource));
	}
	return blocks.join('\n\n');
}
/**
 * Installation / Usage from examples[0].
 * @param {object} example - first example
 * @returns {string} section markdown
 */
function renderUsage(example) {
	const blocks = ['## Installation / Usage'];
	const body = renderExample(example);
	if (!isEmpty(body)) {
		blocks.push(body);
	}
	return blocks.join('\n\n');
}
/**
 * Remaining examples (index 1..).
 * @param {object[]} examples - full examples array
 * @returns {string} section markdown
 */
function renderExtraExamples(examples) {
	const blocks = ['## Examples'];
	const exampleCount = examples.length;
	for (let exampleIndex = 1; exampleIndex < exampleCount; exampleIndex++) {
		const body = renderExample(examples[exampleIndex]);
		if (!isEmpty(body)) {
			blocks.push(body);
		}
	}
	if (blocks.length === 1) {
		return '';
	}
	return blocks.join('\n\n');
}
/**
 * Event payload keys as `key: type` list.
 * @param {unknown} data - event.data bag
 * @returns {string} cell markdown
 */
function renderEventsData(data) {
	if (!isPlainObject(data) || isEmpty(data)) {
		return '';
	}
	const keys = Object.keys(data);
	const keyCount = keys.length;
	const parts = [];
	for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
		const key = keys[keyIndex];
		const typeName = asText(data[key]);
		if (isEmpty(typeName)) {
			parts.push(`${key}: boolean`);
			continue;
		}
		parts.push(`${key}: ${typeName}`);
	}
	return `\`${parts.join(', ')}\``;
}
/**
 * Attributes table.
 * @param {unknown} attributes - manifest.attributes
 * @returns {string} section markdown, or empty
 */
function renderAttributes(attributes) {
	if (!isArray(attributes) || attributes.length === 0) {
		return '';
	}
	const rows = [];
	const attrCount = attributes.length;
	for (let attrIndex = 0; attrIndex < attrCount; attrIndex++) {
		const attr = attributes[attrIndex];
		if (!isPlainObject(attr)) {
			continue;
		}
		rows.push([
			isEmpty(asText(attr.name)) ? '' : `\`${cellText(attr.name)}\``,
			cellText(attr.type),
			renderDefault(attr.default),
			attributeDescription(attr),
		]);
	}
	const table = renderTable([
		'Name',
		'Type',
		'Default',
		'Description',
	], rows);
	if (isEmpty(table)) {
		return '';
	}
	return `## Attributes\n\n${table}`;
}
/**
 * Slots table.
 * @param {unknown} slots - manifest.slots
 * @returns {string} section markdown, or empty
 */
function renderSlots(slots) {
	if (!isArray(slots) || slots.length === 0) {
		return '';
	}
	const rows = [];
	const slotCount = slots.length;
	for (let slotIndex = 0; slotIndex < slotCount; slotIndex++) {
		const slot = slots[slotIndex];
		if (!isPlainObject(slot)) {
			continue;
		}
		rows.push([
			isEmpty(asText(slot.name)) ? '' : `\`${cellText(slot.name)}\``,
			cellText(slot.description),
		]);
	}
	const table = renderTable([
		'Name',
		'Description',
	], rows);
	if (isEmpty(table)) {
		return '';
	}
	return `## Slots\n\n${table}`;
}
/**
 * Events table.
 * @param {unknown} events - manifest.events
 * @returns {string} section markdown, or empty
 */
function renderEvents(events) {
	if (!isArray(events) || events.length === 0) {
		return '';
	}
	const rows = [];
	const eventCount = events.length;
	for (let eventIndex = 0; eventIndex < eventCount; eventIndex++) {
		const eventItem = events[eventIndex];
		if (!isPlainObject(eventItem)) {
			continue;
		}
		rows.push([
			isEmpty(asText(eventItem.name)) ? '' : `\`${cellText(eventItem.name)}\``,
			renderEventsData(eventItem.data),
		]);
	}
	const table = renderTable([
		'Name',
		'Data',
	], rows);
	if (isEmpty(table)) {
		return '';
	}
	return `## Events\n\n${table}`;
}
/**
 * One parameter as it appears inside a signature. Optional parameters end in `?`.
 * @param {unknown} param - parameter row
 * @returns {string} `name` or `name?`, or empty
 */
function methodParamLabel(param) {
	if (!isPlainObject(param)) {
		return '';
	}
	const paramName = asText(param.name).trim();
	if (isEmpty(paramName)) {
		return '';
	}
	if (param.optional === true) {
		return `${paramName}?`;
	}
	return paramName;
}
/**
 * `name(a, b?)`. Empty when the row has no name.
 * @param {unknown} method - method row
 * @returns {string} signature, or empty
 */
function methodSignature(method) {
	if (!isPlainObject(method)) {
		return '';
	}
	const methodName = asText(method.name).trim();
	if (isEmpty(methodName)) {
		return '';
	}
	const params = isArray(method.params) ? method.params : [];
	const parts = [];
	const paramCount = params.length;
	for (let paramIndex = 0; paramIndex < paramCount; paramIndex++) {
		const label = methodParamLabel(params[paramIndex]);
		if (isEmpty(label)) {
			continue;
		}
		parts.push(label);
	}
	return `${methodName}(${parts.join(', ')})`;
}
/**
 * One line per row that has a name and a description: `` `name` type — text ``.
 * An optional row is `` `name?` ``, the same mark a signature uses.
 * A row with no description stays out, the same as a method parameter.
 * A row that lists values adds that list on the next line, the same
 * `Values: ` text an attribute row uses. A row with none stays the one line.
 * @param {unknown} rows - parameter or field rows
 * @returns {string[]} markdown lines
 */
function rowFieldLines(rows) {
	const lines = [];
	if (!isArray(rows)) {
		return lines;
	}
	const rowCount = rows.length;
	for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
		const row = rows[rowIndex];
		if (!isPlainObject(row)) {
			continue;
		}
		const detail = asText(row.description).trim();
		const label = methodParamLabel(row);
		if (isEmpty(detail) || isEmpty(label)) {
			continue;
		}
		const rowType = asText(row.type).trim();
		const typed = isEmpty(rowType) ? '' : ` ${cellText(rowType)}`;
		let line = `\`${cellText(label)}\`${typed} — ${cellText(detail)}`;
		const values = valuesPart(row);
		if (values !== '') {
			line = `${line}<br>${values}`;
		}
		lines.push(line);
	}
	return lines;
}
/**
 * `Values: `, then each listed value as a backticked source. '' when the row
 * lists none, so a row without values keeps the description it had.
 * @param {object} attr - attribute row
 * @returns {string} cell part, or ''
 */
function valuesPart(attr) {
	const values = rowValues(attr);
	const valueCount = values.length;
	if (valueCount === 0) {
		return '';
	}
	const cells = [];
	for (let valueIndex = 0; valueIndex < valueCount; valueIndex++) {
		cells.push(`\`${cellText(valueSource(values[valueIndex]))}\``);
	}
	return `Values: ${cells.join(', ')}`;
}
/**
 * The attribute description, then each field description under it, then the
 * values line. A row with no fields and no values stays the description alone.
 * @param {object} attr - attribute row
 * @returns {string} cell markdown
 */
function attributeDescription(attr) {
	const lines = rowFieldLines(attr.fields);
	const values = valuesPart(attr);
	if (lines.length === 0 && values === '') {
		return cellText(attr.description);
	}
	const parts = [];
	const description = asText(attr.description).trim();
	if (!isEmpty(description)) {
		parts.push(cellText(description));
	}
	const lineCount = lines.length;
	for (let lineIndex = 0; lineIndex < lineCount; lineIndex++) {
		parts.push(lines[lineIndex]);
	}
	if (values !== '') {
		parts.push(values);
	}
	return parts.join('<br>');
}
/**
 * The description, then each parameter description under it.
 * @param {object} method - method row
 * @returns {string} cell markdown
 */
function methodDetail(method) {
	const parts = [];
	const description = asText(method.description).trim();
	if (!isEmpty(description)) {
		parts.push(cellText(description));
	}
	const lines = rowFieldLines(method.params);
	const lineCount = lines.length;
	for (let lineIndex = 0; lineIndex < lineCount; lineIndex++) {
		parts.push(lines[lineIndex]);
	}
	return parts.join('<br>');
}
/**
 * Returns cell. Empty when the row names no return.
 * @param {object} method - method row
 * @returns {string} cell markdown
 */
function methodReturns(method) {
	const text = asText(method.returns).trim();
	if (isEmpty(text)) {
		return '';
	}
	return `\`${cellText(text)}\``;
}
/**
 * Methods table. Sits after Events.
 * @param {unknown} methods - manifest.methods
 * @returns {string} section markdown, or empty
 */
function renderMethods(methods) {
	if (!isArray(methods) || methods.length === 0) {
		return '';
	}
	const rows = [];
	const methodCount = methods.length;
	for (let methodIndex = 0; methodIndex < methodCount; methodIndex++) {
		const method = methods[methodIndex];
		const signature = methodSignature(method);
		if (isEmpty(signature)) {
			continue;
		}
		rows.push([
			`\`${cellText(signature)}\``,
			methodReturns(method),
			methodDetail(method),
		]);
	}
	const table = renderTable([
		'Method',
		'Returns',
		'Description',
	], rows);
	if (isEmpty(table)) {
		return '';
	}
	return `## Methods\n\n${table}`;
}
/**
 * CSS custom properties table.
 * @param {unknown} cssVars - manifest.cssVars
 * @returns {string} section markdown, or empty
 */
function renderCssVars(cssVars) {
	if (!isArray(cssVars) || cssVars.length === 0) {
		return '';
	}
	const rows = [];
	const varCount = cssVars.length;
	for (let varIndex = 0; varIndex < varCount; varIndex++) {
		const cssVar = cssVars[varIndex];
		if (!isPlainObject(cssVar)) {
			continue;
		}
		rows.push([
			isEmpty(asText(cssVar.name)) ? '' : `\`${cellText(cssVar.name)}\``,
			renderDefault(cssVar.default),
			cellText(cssVar.description),
		]);
	}
	const table = renderTable([
		'Name',
		'Default',
		'Description',
	], rows);
	if (isEmpty(table)) {
		return '';
	}
	return `## CSS Custom Properties\n\n${table}`;
}
/**
 * Free-form sections, verbatim. Title becomes a heading; body is raw markdown.
 * @param {unknown} sections - manifest.sections
 * @returns {string} markdown, or empty
 */
function renderSections(sections) {
	if (!isArray(sections) || sections.length === 0) {
		return '';
	}
	const blocks = [];
	const sectionCount = sections.length;
	for (let sectionIndex = 0; sectionIndex < sectionCount; sectionIndex++) {
		const section = sections[sectionIndex];
		if (!isPlainObject(section)) {
			continue;
		}
		const title = asText(section.title);
		const body = asText(section.body);
		if (isEmpty(title) && isEmpty(body)) {
			continue;
		}
		if (isEmpty(title)) {
			blocks.push(body);
			continue;
		}
		if (isEmpty(body)) {
			blocks.push(`## ${title}`);
			continue;
		}
		blocks.push(`## ${title}\n\n${body}`);
	}
	return blocks.join('\n\n');
}
/**
 * Tag list for `related`. Non-arrays become `[]`. Blank strings are dropped.
 * The digest and the readme both call this so one of them cannot accept a tag
 * the other rejects.
 * @param {unknown} value - candidate list
 * @returns {string[]} trimmed tags
 */
function relatedTags(value) {
	if (!isArray(value)) {
		return [];
	}
	const tags = [];
	const itemCount = value.length;
	for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
		const item = value[itemIndex];
		if (!isString(item)) {
			continue;
		}
		const tag = item.trim();
		if (isEmpty(tag)) {
			continue;
		}
		tags.push(tag);
	}
	return tags;
}
/**
 * Related component tags. Empty and blank entries omit the heading.
 * @param {unknown} related - manifest.related
 * @returns {string} markdown, or empty
 */
function renderRelated(related) {
	const tags = relatedTags(related);
	if (tags.length === 0) {
		return '';
	}
	const lines = [];
	const tagCount = tags.length;
	for (let tagIndex = 0; tagIndex < tagCount; tagIndex++) {
		lines.push(`- \`${tags[tagIndex]}\``);
	}
	return `## Related\n\n${lines.join('\n')}`;
}
/**
 * Meta details block. Sits directly under the H1 rather than in a footer, so
 * identity is the first thing a reader (or an agent that only fetched the head
 * of the file) sees — the same reason an engram atom leads with frontmatter.
 * Rows with no value are omitted rather than printed empty. A manifest whose
 * `base` is the string `true` adds a Kind row: the class is extended, and its
 * tag is never registered.
 * @param {object} manifest - identity object
 * @returns {string} table markdown, or empty
 */
function renderMeta(manifest) {
	const rows = [];
	const fields = [
		[
			'Tag', manifest.tag, true,
		],
		[
			'Class', manifest.className, true,
		],
		[
			'Kind', manifest.base === 'true' ? 'Base class: extend it. The tag is never registered.' : '', false,
		],
		[
			'Version', manifest.version, false,
		],
		[
			'Author', manifest.author, false,
		],
		[
			'Date', manifest.date, false,
		],
	];
	const fieldCount = fields.length;
	for (let fieldIndex = 0; fieldIndex < fieldCount; fieldIndex++) {
		const [
			label,
			value,
			code,
		] = fields[fieldIndex];
		const text = asText(value);
		if (isEmpty(text)) {
			continue;
		}
		rows.push([`**${label}**`, code ? `\`${cellText(text)}\`` : cellText(text)]);
	}
	return renderTable(['Field', 'Value'], rows);
}
/**
 * Render a component README from a canonical manifest object.
 * Empty optional arrays omit their headings. Description is not wrapped.
 * @param {object} manifest - canonical identity object
 * @returns {string} markdown, trailing newline; '' on a missing object
 */
function renderReadme(manifest) {
	if (!isPlainObject(manifest)) {
		return '';
	}
	const parts = [];
	const componentName = asText(manifest.name);
	const tag = asText(manifest.tag);
	if (isEmpty(tag)) {
		parts.push(`# ${componentName}`);
	} else {
		parts.push(`# ${componentName} — \`${tag}\``);
	}
	const meta = renderMeta(manifest);
	if (!isEmpty(meta)) {
		parts.push(meta);
	}
	const description = asText(manifest.description);
	if (!isEmpty(description)) {
		parts.push(description);
	}
	const examples = isArray(manifest.examples) ? manifest.examples : [];
	if (examples.length > 0) {
		parts.push(renderUsage(examples[0]));
	}
	if (examples.length > 1) {
		const extra = renderExtraExamples(examples);
		if (!isEmpty(extra)) {
			parts.push(extra);
		}
	}
	const attributes = renderAttributes(manifest.attributes);
	if (!isEmpty(attributes)) {
		parts.push(attributes);
	}
	const slots = renderSlots(manifest.slots);
	if (!isEmpty(slots)) {
		parts.push(slots);
	}
	const events = renderEvents(manifest.events);
	if (!isEmpty(events)) {
		parts.push(events);
	}
	const methods = renderMethods(manifest.methods);
	if (!isEmpty(methods)) {
		parts.push(methods);
	}
	const cssVars = renderCssVars(manifest.cssVars);
	if (!isEmpty(cssVars)) {
		parts.push(cssVars);
	}
	const sections = renderSections(manifest.sections);
	if (!isEmpty(sections)) {
		parts.push(sections);
	}
	const related = renderRelated(manifest.related);
	if (!isEmpty(related)) {
		parts.push(related);
	}
	return `${parts.join('\n\n')}\n`;
}
export {
	methodSignature,
	relatedTags,
	renderReadme,
};
