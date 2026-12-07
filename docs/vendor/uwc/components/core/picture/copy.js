/*
 * copy.js — the copy a picture draws: the flat tree a person sees, shadow
 * roots and slotted content in place, written into a detached document so no
 * component in it upgrades, renders or runs. Each element carries its
 * computed style inline. The pseudo-elements a page draws with (::before,
 * ::after, ::placeholder, ::marker, ::picker-icon) become rules on generated classes. What
 * must load (images, sprite glyphs, url() values, canvas and video frames,
 * web fonts) is held as a numbered source and swapped for data once the copy
 * is written.
 * Author: Universal Web
 * Date: 2026-11-24
 */
import { flatChildren, flatParent } from '../dom/flatTree.js';
import { fontFaceRules, FontUses } from '../styles/fontFaces.js';
import { isElement } from '../utilities.js';
import { frameDataUrl, loadDataUrl, useTarget } from './inline.js';
const SVG_NS = 'http://www.w3.org/2000/svg';
const ELEMENT_NODE = 1;
const TEXT_NODE = 3;
// A source's place in the markup until its data is in. The closing colon keeps source 1 from matching source 10.
const SOURCE_TOKEN = 'uwc-picture-source:';
// A transparent pixel stands in for a source that did not load, so the box keeps its size.
const BLANK_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const URL_IN_CSS = /url\(\s*(['"]?)(.*?)\1\s*\)/g;
const ATTRIBUTE_IN_CONTENT = /attr\(\s*([\w-]+)\s*\)/g;
// Characters XML does not allow; a text that holds one would stop the image from decoding.
const NOT_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;
// Elements that draw nothing a picture keeps.
const SKIPPED_TAGS = new Set([
	'base',
	'head',
	'link',
	'meta',
	'noscript',
	'script',
	'style',
	'template',
	'title',
]);
/*
 * Tags the copy keeps, because the browser draws them itself or their
 * attributes shape the layout. Their style is written in full, since the
 * picture's own defaults for the tag would show through any value left out.
 * Every other element becomes a span, which has no defaults of its own.
 */
const KEPT_TAGS = new Set([
	'caption',
	'col',
	'colgroup',
	'input',
	'meter',
	'progress',
	'select',
	'table',
	'tbody',
	'td',
	'textarea',
	'tfoot',
	'th',
	'thead',
	'tr',
]);
const BARE_TAGS = new Set([
	'br',
	'wbr',
]);
const OPTION_TAGS = new Set([
	'optgroup',
	'option',
]);
const KEPT_ATTRIBUTES = [
	'cols',
	'colspan',
	'dir',
	'high',
	'lang',
	'low',
	'max',
	'min',
	'multiple',
	'optimum',
	'placeholder',
	'rows',
	'rowspan',
	'size',
	'span',
	'step',
	'type',
];
// What a still never needs: motion, and what only a live page reads.
const SKIPPED_PROPERTY = /^(?:--|animation|transition|view-transition|cursor$|pointer-events$|user-select$|-webkit-user-select$|-webkit-user-drag$|touch-action$|will-change$|scroll-|overscroll-|content-visibility$|interactivity$)/;
// What an element inside an SVG draws with: its paint and its geometry.
const SVG_PROPERTIES = [
	'clip-path',
	'color',
	'cx',
	'cy',
	'd',
	'display',
	'dominant-baseline',
	'fill',
	'fill-opacity',
	'fill-rule',
	'filter',
	'font-family',
	'font-size',
	'font-style',
	'font-weight',
	'letter-spacing',
	'mask',
	'mix-blend-mode',
	'opacity',
	'paint-order',
	'r',
	'rx',
	'ry',
	'shape-rendering',
	'stop-color',
	'stop-opacity',
	'stroke',
	'stroke-dasharray',
	'stroke-dashoffset',
	'stroke-linecap',
	'stroke-linejoin',
	'stroke-miterlimit',
	'stroke-opacity',
	'stroke-width',
	'text-anchor',
	'transform',
	'transform-box',
	'transform-origin',
	'vector-effect',
	'visibility',
	'x',
	'y',
];
const PSEUDO_FRAMES = [
	'::before',
	'::after',
];
const SYMBOL_OWN_ATTRIBUTES = new Set([
	'class',
	'id',
	'preserveAspectRatio',
	'style',
	'viewBox',
]);
// The copy's root sits at the picture's corner, untransformed, whatever placed it on the page.
const ROOT_RESET = 'margin:0;float:none;position:relative;inset:auto;transform:none;translate:none;rotate:none;scale:none;';
const FIXED_RESET = 'position:absolute;right:auto;bottom:auto;margin:0;transform:none;translate:none;rotate:none;scale:none;';
// Every property's initial value, read once from a probe. A value equal to it and to the parent's is left out.
let initialValues = null;
function initialStyle() {
	if (initialValues) {
		return initialValues;
	}
	const documentRef = globalThis.document;
	const probe = documentRef.createElement('span');
	probe.style.setProperty('all', 'initial');
	documentRef.documentElement.append(probe);
	const computed = getComputedStyle(probe);
	const values = new Map();
	const count = computed.length;
	for (let index = 0; index < count; index += 1) {
		const propertyName = computed[index];
		values.set(propertyName, computed.getPropertyValue(propertyName));
	}
	probe.remove();
	initialValues = values;
	return values;
}
/**
 * Whether an element is drawn: not display none, and not inside content the
 * page keeps out of view (a closed details, content-visibility hidden). An
 * element with no box of its own (display contents) passes, its children
 * decide.
 * @param {Element} element - The element.
 * @param {CSSStyleDeclaration} computed - Its computed style.
 * @returns {boolean} Whether to copy it.
 */
function isDrawn(element, computed) {
	const display = computed.getPropertyValue('display');
	if (display === 'none') {
		return false;
	}
	if (display === 'contents') {
		return true;
	}
	return element.checkVisibility?.() !== false;
}
function isSameDocumentFragment(url) {
	if (url.startsWith('#')) {
		return true;
	}
	const hashIndex = url.indexOf('#');
	if (hashIndex < 0) {
		return false;
	}
	return url.slice(0, hashIndex) === globalThis.location.href.split('#')[0];
}
function quotedCss(text) {
	return `"${String(text).replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`;
}
function copyAttribute(source, clone, attributeName, fallback) {
	const value = source.getAttribute(attributeName) ?? fallback;
	if (value !== undefined && value !== null) {
		clone.setAttribute(attributeName, value);
	}
}
/**
 * The copy of one element tree for a picture. `write()` builds it once;
 * `markup()` gives it as XHTML with every source in place.
 */
export class PictureCopy {
	/**
	 * A copy of the target, not yet written.
	 * @param {Element} target - The element the picture is of.
	 */
	constructor(target) {
		this.target = target;
		this.document = globalThis.document.implementation.createHTMLDocument('picture');
		this.initial = initialStyle();
		this.rules = [];
		this.ruleCount = 0;
		this.sources = [];
		this.sourceIndexes = new Map();
		this.uses = [];
		// Each family the copy draws with, and the weights and styles it draws it at.
		this.fonts = new FontUses();
		// The code points the copy draws, so a font split into subsets brings only the ones it needs.
		this.characters = new Set();
		this.skipped = [];
	}
	/**
	 * The copy's markup: a frame of the picture's size, the generated rules,
	 * then the copy, every source swapped for its data.
	 * @param {number} width - The picture's width in CSS pixels.
	 * @param {number} height - The picture's height in CSS pixels.
	 * @param {number} padding - Room around the element, in CSS pixels.
	 * @returns {Promise<string>} XHTML for an SVG foreignObject.
	 */
	async markup(width, height, padding) {
		const root = this.copyElement(this.target, null, true);
		await this.placeSymbols();
		const frame = this.document.createElement('div');
		frame.setAttribute('style', `box-sizing:border-box;width:${width}px;height:${height}px;padding:${padding}px;overflow:hidden;`);
		const sheetText = await this.sheetText();
		if (sheetText !== '') {
			const sheet = this.document.createElement('style');
			sheet.textContent = sheetText;
			frame.append(sheet);
		}
		if (root) {
			frame.append(root);
		}
		return this.withSources(new XMLSerializer().serializeToString(frame));
	}
	async sheetText() {
		const fontRules = await fontFaceRules(this.fonts.families, this.characters);
		const fontCount = fontRules.length;
		const parts = [];
		for (let index = 0; index < fontCount; index += 1) {
			parts.push(this.tokenizeUrls(fontRules[index]));
		}
		return parts.concat(this.rules).join('');
	}
	async withSources(text) {
		const sourceCount = this.sources.length;
		const pending = new Array(sourceCount);
		for (let index = 0; index < sourceCount; index += 1) {
			pending[index] = this.sources[index].pending;
		}
		const loaded = await Promise.all(pending);
		let markup = text;
		for (let index = 0; index < sourceCount; index += 1) {
			const data = loaded[index];
			if (data === null) {
				this.skipped.push(this.sources[index].label);
			}
			markup = markup.split(`${SOURCE_TOKEN}${index}:`).join(data ?? BLANK_PIXEL);
		}
		return markup;
	}
	sourceToken(url) {
		let index = this.sourceIndexes.get(url);
		if (index === undefined) {
			index = this.sources.length;
			this.sources.push({
				label: url,
				pending: loadDataUrl(url),
			});
			this.sourceIndexes.set(url, index);
		}
		return `${SOURCE_TOKEN}${index}:`;
	}
	frameToken(element) {
		const index = this.sources.length;
		this.sources.push({
			label: element.localName,
			pending: frameDataUrl(element),
		});
		return `${SOURCE_TOKEN}${index}:`;
	}
	urlTarget(url) {
		if (url.startsWith('data:')) {
			return url;
		}
		if (isSameDocumentFragment(url)) {
			return `#${url.slice(url.indexOf('#') + 1)}`;
		}
		return this.sourceToken(url);
	}
	tokenizeUrls(value) {
		const matches = Array.from(value.matchAll(URL_IN_CSS));
		const matchCount = matches.length;
		let text = '';
		let cursor = 0;
		for (let index = 0; index < matchCount; index += 1) {
			const match = matches[index];
			text += `${value.slice(cursor, match.index)}url("${this.urlTarget(match[2])}")`;
			cursor = match.index + match[0].length;
		}
		return text + value.slice(cursor);
	}
	readStyle(computed) {
		const values = new Map();
		const count = computed.length;
		for (let index = 0; index < count; index += 1) {
			const propertyName = computed[index];
			if (!SKIPPED_PROPERTY.test(propertyName)) {
				const value = computed.getPropertyValue(propertyName);
				values.set(propertyName, value.includes('url(') ? this.tokenizeUrls(value) : value);
			}
		}
		return values;
	}
	readSvgStyle(computed) {
		const values = new Map();
		const count = SVG_PROPERTIES.length;
		for (let index = 0; index < count; index += 1) {
			const propertyName = SVG_PROPERTIES[index];
			const value = computed.getPropertyValue(propertyName);
			values.set(propertyName, value.includes('url(') ? this.tokenizeUrls(value) : value);
		}
		return values;
	}
	/**
	 * Declarations for one element. A value equal to the property's initial
	 * value and to the parent's is left out: the copy computes the same one
	 * whether the property inherits or not. `full` writes every value.
	 * @param {Map<string, string>} values - The element's values.
	 * @param {Map<string, string>|null} parentValues - Its flat parent's, or null at the root.
	 * @param {boolean} full - Write every value.
	 * @returns {string} The declarations.
	 */
	styleText(values, parentValues, full) {
		let text = '';
		for (const [
			propertyName,
			value,
		] of values) {
			const initialValue = this.initial.get(propertyName);
			const parentValue = parentValues ? parentValues.get(propertyName) : initialValue;
			if (full || value !== initialValue || value !== parentValue) {
				text += `${propertyName}:${value};`;
			}
		}
		return text;
	}
	noteCharacters(text) {
		for (const character of text) {
			this.characters.add(character.codePointAt(0));
		}
	}
	nextClass() {
		this.ruleCount += 1;
		return `uwc-picture-${this.ruleCount}`;
	}
	pseudoRule(className, pseudoName, element, values) {
		const pseudoValues = this.readStyle(getComputedStyle(element, pseudoName));
		const content = pseudoValues.get('content');
		if (content?.includes('attr(')) {
			pseudoValues.set('content', content.replace(ATTRIBUTE_IN_CONTENT, (match, attributeName) => {
				return quotedCss(element.getAttribute(attributeName) ?? '');
			}));
		}
		this.noteCharacters(pseudoValues.get('content') ?? '');
		if (pseudoName === '::placeholder') {
			this.noteCharacters(element.placeholder);
		}
		return `.${className}${pseudoName}{${this.styleText(pseudoValues, values, false)}}`;
	}
	/**
	 * The rules an element's pseudo-elements need, on a class made for it.
	 * @param {Element} element - The element.
	 * @param {Map<string, string>} values - Its values.
	 * @returns {string} The class, or '' when it has none to draw.
	 */
	copyPseudo(element, values) {
		let className = '';
		const frameCount = PSEUDO_FRAMES.length;
		for (let index = 0; index < frameCount; index += 1) {
			const pseudoName = PSEUDO_FRAMES[index];
			const content = getComputedStyle(element, pseudoName).getPropertyValue('content');
			if (content !== 'none' && content !== 'normal') {
				className ||= this.nextClass();
				this.rules.push(this.pseudoRule(className, pseudoName, element, values));
			}
		}
		const tag = element.localName;
		if ((tag === 'input' || tag === 'textarea') && element.placeholder && element.value === '') {
			className ||= this.nextClass();
			this.rules.push(this.pseudoRule(className, '::placeholder', element, values));
		}
		if (values.get('display') === 'list-item') {
			className ||= this.nextClass();
			this.rules.push(this.pseudoRule(className, '::marker', element, values));
		}
		// A customizable select draws its arrow on ::picker-icon.
		if (tag === 'select' && values.get('appearance') === 'base-select') {
			className ||= this.nextClass();
			this.rules.push(this.pseudoRule(className, '::picker-icon', element, values));
		}
		return className;
	}
	/**
	 * Where a fixed element sits in the copy: absolute, at the place it shows,
	 * from the nearest positioned ancestor inside the picture.
	 * @param {Element} element - A fixed element.
	 * @returns {string} The declarations.
	 */
	fixedText(element) {
		let holder = flatParent(element);
		while (holder && holder !== this.target && !(isElement(holder) && getComputedStyle(holder).position !== 'static')) {
			holder = flatParent(holder);
		}
		if (!isElement(holder)) {
			holder = this.target;
		}
		const rect = element.getBoundingClientRect();
		const holderRect = holder.getBoundingClientRect();
		const holderStyle = getComputedStyle(holder);
		const topOffset = rect.top - holderRect.top - parseFloat(holderStyle.borderTopWidth);
		const leftOffset = rect.left - holderRect.left - parseFloat(holderStyle.borderLeftWidth);
		return `${FIXED_RESET}top:${topOffset}px;left:${leftOffset}px;width:${rect.width}px;height:${rect.height}px;`;
	}
	copyNode(node, parentValues) {
		if (node.nodeType === TEXT_NODE) {
			this.noteCharacters(node.data);
			return this.document.createTextNode(node.data.replace(NOT_XML, ''));
		}
		if (node.nodeType !== ELEMENT_NODE) {
			return null;
		}
		return this.copyElement(node, parentValues, false);
	}
	copyChildren(element, clone, values) {
		const children = flatChildren(element);
		const childCount = children.length;
		for (let index = 0; index < childCount; index += 1) {
			const copied = this.copyNode(children[index], values);
			if (copied) {
				clone.append(copied);
			}
		}
	}
	/**
	 * The copy of one element and what it draws, or null when it draws nothing.
	 * @param {Element} element - The element.
	 * @param {Map<string, string>|null} parentValues - Its flat parent's values, or null at the root.
	 * @param {boolean} isRoot - Whether it is the picture's element.
	 * @returns {Element|null} The copy.
	 */
	copyElement(element, parentValues, isRoot) {
		const tag = element.localName;
		if (SKIPPED_TAGS.has(tag)) {
			return null;
		}
		if (BARE_TAGS.has(tag)) {
			return this.document.createElement(tag);
		}
		if (OPTION_TAGS.has(tag)) {
			return this.copyOption(element);
		}
		const computed = getComputedStyle(element);
		if (!isRoot && !isDrawn(element, computed)) {
			return null;
		}
		if (element.namespaceURI === SVG_NS) {
			return this.copySvg(element, computed, parentValues, isRoot);
		}
		const values = this.readStyle(computed);
		this.fonts.note(values);
		const clone = this.cloneShell(element, tag);
		const replaced = clone.localName === 'img';
		let styleText = this.styleText(values, parentValues, replaced || KEPT_TAGS.has(tag));
		if (isRoot) {
			styleText += ROOT_RESET;
		} else if (values.get('position') === 'fixed') {
			styleText += this.fixedText(element);
		}
		clone.setAttribute('style', styleText);
		const pseudoClass = this.copyPseudo(element, values);
		if (pseudoClass !== '') {
			clone.setAttribute('class', pseudoClass);
		}
		if (tag === 'textarea') {
			this.noteCharacters(element.value);
			clone.textContent = element.value.replace(NOT_XML, '');
		} else if (!replaced) {
			this.copyChildren(element, clone, values);
		}
		return clone;
	}
	/**
	 * The element the copy draws in a source element's place: an image for a
	 * picture, a canvas or a video frame; the tag itself for a kept tag, with
	 * its live value; a span for every other element.
	 * @param {Element} element - The source element.
	 * @param {string} tag - Its local name.
	 * @returns {Element} The copy's element, without style or children.
	 */
	cloneShell(element, tag) {
		const documentRef = this.document;
		if (tag === 'img') {
			const image = documentRef.createElement('img');
			const source = element.currentSrc || element.src;
			image.setAttribute('src', source ? this.sourceToken(source) : BLANK_PIXEL);
			image.setAttribute('alt', '');
			return image;
		}
		if (tag === 'canvas' || tag === 'video') {
			const frame = documentRef.createElement('img');
			const waiting = tag === 'video' && element.readyState < 2 && element.poster;
			frame.setAttribute('src', waiting ? this.sourceToken(element.poster) : this.frameToken(element));
			frame.setAttribute('alt', '');
			return frame;
		}
		if (!KEPT_TAGS.has(tag)) {
			return documentRef.createElement('span');
		}
		const clone = documentRef.createElement(tag);
		const attributeCount = KEPT_ATTRIBUTES.length;
		for (let index = 0; index < attributeCount; index += 1) {
			copyAttribute(element, clone, KEPT_ATTRIBUTES[index]);
		}
		this.copyLiveValue(element, clone, tag);
		return clone;
	}
	// A control shows its live value, not the one its markup started with. A password shows as many dots, never its text.
	copyLiveValue(element, clone, tag) {
		if (tag === 'input') {
			const inputType = element.type;
			if (inputType === 'checkbox' || inputType === 'radio') {
				clone.toggleAttribute('checked', element.checked === true);
				return;
			}
			const value = inputType === 'password' ? '•'.repeat(element.value.length) : element.value;
			this.noteCharacters(value);
			clone.setAttribute('value', value.replace(NOT_XML, ''));
			return;
		}
		if (tag === 'progress' || tag === 'meter') {
			clone.setAttribute('value', String(element.value));
		}
	}
	copyOption(element) {
		const clone = this.document.createElement(element.localName);
		if (element.localName === 'optgroup') {
			copyAttribute(element, clone, 'label');
			this.copyChildren(element, clone, null);
			return clone;
		}
		clone.toggleAttribute('selected', element.selected === true);
		this.noteCharacters(element.text);
		clone.textContent = element.text.replace(NOT_XML, '');
		return clone;
	}
	/**
	 * An SVG, whole: the outer svg is a box in the page and keeps its whole
	 * style; inside it, each element keeps its paint and geometry. A <use> is
	 * drawn out after the copy is written, from its own tree or its sprite.
	 * @param {Element} element - The svg (or another SVG element at the root).
	 * @param {CSSStyleDeclaration} computed - Its computed style.
	 * @param {Map<string, string>|null} parentValues - Its flat parent's values.
	 * @param {boolean} isRoot - Whether it is the picture's element.
	 * @returns {Element} The copy.
	 */
	copySvg(element, computed, parentValues, isRoot) {
		const clone = this.document.importNode(element, true);
		const values = this.readStyle(computed);
		this.fonts.note(values);
		this.noteCharacters(element.textContent);
		let styleText = this.styleText(values, parentValues, true);
		if (isRoot) {
			styleText += ROOT_RESET;
		}
		clone.setAttribute('style', styleText);
		this.paintSvg(element, clone, this.readSvgStyle(computed));
		if (element.localName === 'use') {
			this.uses.push({
				source: element,
				clone,
			});
		}
		return clone;
	}
	paintSvg(source, clone, parentValues) {
		const sourceChildren = source.children;
		const cloneChildren = clone.children;
		const childCount = sourceChildren.length;
		for (let index = 0; index < childCount; index += 1) {
			const sourceChild = sourceChildren[index];
			const cloneChild = cloneChildren[index];
			const values = this.readSvgStyle(getComputedStyle(sourceChild));
			cloneChild.setAttribute('style', this.styleText(values, parentValues, false));
			if (sourceChild.localName === 'use') {
				this.uses.push({
					source: sourceChild,
					clone: cloneChild,
				});
			}
			this.paintSvg(sourceChild, cloneChild, values);
		}
	}
	async placeSymbols() {
		const useCount = this.uses.length;
		const pending = new Array(useCount);
		for (let index = 0; index < useCount; index += 1) {
			pending[index] = useTarget(this.uses[index].source);
		}
		const targets = await Promise.all(pending);
		for (let index = 0; index < useCount; index += 1) {
			this.placeSymbol(this.uses[index], targets[index]);
		}
	}
	/**
	 * Draw a <use> out: a nested svg at the use's place, with the symbol's
	 * viewBox and the use's style, holding a group with the symbol's own
	 * attributes (which win over what the use passes down, as on the page)
	 * and a copy of its children.
	 * @param {{source: Element, clone: Element}} use - The live use and its copy.
	 * @param {Element|null} symbol - What it draws, or null when it was not found.
	 * @returns {void}
	 */
	placeSymbol(use, symbol) {
		const clone = use.clone;
		if (!symbol) {
			this.skipped.push(use.source.getAttribute('href') || 'use');
			clone.remove();
			return;
		}
		const documentRef = this.document;
		const nested = documentRef.createElementNS(SVG_NS, 'svg');
		copyAttribute(use.source, nested, 'x');
		copyAttribute(use.source, nested, 'y');
		copyAttribute(use.source, nested, 'width', '100%');
		copyAttribute(use.source, nested, 'height', '100%');
		copyAttribute(symbol, nested, 'viewBox');
		copyAttribute(symbol, nested, 'preserveAspectRatio');
		nested.setAttribute('overflow', 'visible');
		nested.setAttribute('style', clone.getAttribute('style') ?? '');
		const group = documentRef.createElementNS(SVG_NS, 'g');
		const attributes = symbol.attributes;
		const attributeCount = attributes.length;
		for (let index = 0; index < attributeCount; index += 1) {
			const attribute = attributes[index];
			if (!SYMBOL_OWN_ATTRIBUTES.has(attribute.name)) {
				group.setAttribute(attribute.name, attribute.value);
			}
		}
		const children = symbol.localName === 'symbol' ? symbol.childNodes : [symbol];
		const childCount = children.length;
		for (let index = 0; index < childCount; index += 1) {
			group.append(documentRef.importNode(children[index], true));
		}
		nested.append(group);
		clone.replaceWith(nested);
	}
}
