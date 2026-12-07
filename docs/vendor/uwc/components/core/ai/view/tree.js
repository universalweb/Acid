/*
 * tree.js — one meaningful tree over the flat tree.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { flatChildren } from '../../dom/flatTree.js';
import { isArray } from '../../utilities.js';
import { hasOwnTools } from '../registry.js';
import { componentWord, usableId } from './naming.js';
import {
	ariaNameOf,
	clipText,
	firstInnerControl,
	flagsOf,
	headingWord,
	isContentEditable,
	isNativeControl,
	isPruned,
	kindOf,
	nameAsideControls,
	nameOf,
	roleOf,
} from './semantics.js';
const TEXT_CAP = 300;
const TITLE_CAP = 60;
const SHAPE_LIMIT = 64;
const UNWRAPPABLE = new Set([
	'article',
	'aside',
	'cell',
	'footer',
	'group',
	'header',
	'list',
	'listitem',
	'region',
	'row',
]);
const LOCKED = new Set([
	'alertdialog',
	'dialog',
	'form',
	'grid',
	'listbox',
	'main',
	'menu',
	'menubar',
	'nav',
	'radiogroup',
	'search',
	'table',
	'tablist',
	'toolbar',
	'tree',
]);
const FLAG_ORDER = [
	'disabled',
	'checked',
	'mixed',
	'selected',
	'pressed',
	'expanded',
	'collapsed',
	'current',
	'required',
	'readonly',
	'invalid',
	'busy',
];
/**
 * Word printed for an element. `details` says `collapsible`; the role stays `group`.
 * @param {Element} element - Element the node stands for.
 * @param {string} role - Role token from `roleOf`.
 * @param {string} accessibleName - Name from `nameOf`.
 * @returns {string} Heading level, component word, `group`, or the role.
 */
export function roleWord(element, role, accessibleName) {
	if (element.localName === 'iframe') {
		return 'iframe';
	}
	if (element.localName === 'details') {
		return 'collapsible';
	}
	if (role === 'heading') {
		return headingWord(element);
	}
	if (element.isWebComponent === true && role === 'generic') {
		return componentWord(element);
	}
	if (role === 'generic' && accessibleName) {
		return 'group';
	}
	return role || 'generic';
}
function makeText(raw) {
	const text = clipText(raw, TEXT_CAP);
	if (!text) {
		return null;
	}
	return {
		element: null,
		kind: 'text',
		role: '',
		word: 'text',
		name: '',
		titled: false,
		flags: [],
		children: [],
		text,
		folded: null,
		hostId: '',
	};
}
function makeLeaf(element, role, kind) {
	const accessibleName = nameOf(element, role);
	return {
		element,
		kind,
		role,
		word: roleWord(element, role, accessibleName),
		name: accessibleName,
		titled: false,
		flags: flagsOf(element, role),
		children: [],
		text: '',
		folded: null,
		hostId: '',
	};
}
function makeIframe(element) {
	const accessibleName = nameOf(element, 'generic');
	return {
		element,
		kind: 'container',
		role: 'generic',
		word: 'iframe',
		name: accessibleName,
		titled: false,
		flags: flagsOf(element, 'generic'),
		children: [],
		text: '',
		folded: null,
		hostId: '',
	};
}
function makeContainer(element, role, inner) {
	const accessibleName = nameOf(element, role);
	return {
		element,
		kind: 'container',
		role,
		word: roleWord(element, role, accessibleName),
		name: accessibleName,
		titled: false,
		flags: flagsOf(element, role),
		children: inner,
		text: '',
		folded: null,
		hostId: '',
	};
}
/*
 * Elements this row stands for besides its own element.
 */
function fold(node, element, more) {
	if (element) {
		if (node.folded === null) {
			node.folded = [];
		}
		node.folded.push(element);
	}
	if (!isArray(more)) {
		return;
	}
	const count = more.length;
	for (let index = 0; index < count; index++) {
		if (node.folded === null) {
			node.folded = [];
		}
		node.folded.push(more[index]);
	}
}
/**
 * True when this row is `element`, or the view folded `element` into it.
 * @param {object} node - View node.
 * @param {*} element - Candidate element.
 * @returns {boolean} Whether the row stands for `element`.
 */
export function standsFor(node, element) {
	if (node.element === element) {
		return true;
	}
	if (!isArray(node.folded)) {
		return false;
	}
	return node.folded.includes(element);
}
function hasTools(node) {
	const element = node.element;
	if (!element) {
		return false;
	}
	return hasOwnTools(element);
}
function isUnwrappable(node) {
	if (LOCKED.has(node.word)) {
		return false;
	}
	if (UNWRAPPABLE.has(node.word)) {
		return true;
	}
	const element = node.element;
	return element !== null && element !== undefined && element.isWebComponent === true && node.role === 'generic';
}
function disclosureOf(node) {
	const flags = node.flags;
	const count = flags.length;
	for (let index = 0; index < count; index++) {
		if (flags[index] === 'expanded' || flags[index] === 'collapsed') {
			return flags[index];
		}
	}
	return '';
}
function addFlag(node, flag) {
	const flags = node.flags;
	const count = flags.length;
	for (let index = 0; index < count; index++) {
		if (flags[index] === flag) {
			return;
		}
	}
	const flagAt = FLAG_ORDER.indexOf(flag);
	const next = [];
	let placed = false;
	for (let index = 0; index < count; index++) {
		if (!placed && FLAG_ORDER.indexOf(flags[index]) > flagAt) {
			next.push(flag);
			placed = true;
		}
		next.push(flags[index]);
	}
	if (!placed) {
		next.push(flag);
	}
	node.flags = next;
}
function applyTitle(node) {
	if (node.name) {
		return;
	}
	const first = node.children[0];
	if (!first) {
		return;
	}
	let title = '';
	let carried = '';
	/*
	 * Only a button disclosure is a title. An expanded tree item, tab,
	 * option, menu item or combobox stays a row of its container.
	 */
	if (first.kind === 'heading' && first.name) {
		title = first.name;
	} else if (first.kind === 'text' && first.text && first.text.length <= TITLE_CAP) {
		title = first.text;
	} else if (first.kind === 'control' && first.role === 'button') {
		carried = disclosureOf(first);
		if (carried && first.name) {
			title = first.name;
		}
	}
	if (!title) {
		return;
	}
	if (first.element) {
		fold(node, first.element, first.folded);
	}
	node.name = title;
	node.titled = true;
	node.children = node.children.slice(1);
	if (carried) {
		addFlag(node, carried);
	}
}
/*
 * A generic element titled by its heading. A component is not one: the host
 * keeps that title, along with its word and its tools.
 */
function isHeadedWrap(node) {
	if (node.kind !== 'container' || node.titled !== true) {
		return false;
	}
	if (node.role !== 'generic' || hasTools(node)) {
		return false;
	}
	const element = node.element;
	if (element && element.isWebComponent === true) {
		return false;
	}
	return true;
}
function shapeContainer(node, isRoot) {
	applyTitle(node);
	if (node.element) {
		node.word = roleWord(node.element, node.role, node.name);
	}
	const empty = node.children.length === 0 && !node.name && !hasTools(node);
	if (!isRoot && empty && node.word !== 'iframe') {
		return null;
	}
	let guard = 0;
	while (node.children.length === 1 && guard < SHAPE_LIMIT) {
		guard += 1;
		const only = node.children[0];
		const absorb = only.kind === 'container' && !only.name && !hasTools(only) && isUnwrappable(only);
		if (absorb) {
			fold(node, only.element, only.folded);
			node.children = only.children;
			continue;
		}
		if (!node.name && isHeadedWrap(only)) {
			fold(node, only.element, only.folded);
			node.name = only.name;
			node.titled = true;
			const carried = disclosureOf(only);
			if (carried) {
				addFlag(node, carried);
			}
			node.children = only.children;
			if (node.element) {
				node.word = roleWord(node.element, node.role, node.name);
			}
			continue;
		}
		if (!isRoot && !node.name && !hasTools(node) && isUnwrappable(node)) {
			/*
			 * A text row stands for no element.
			 */
			if (only.kind !== 'text') {
				fold(only, node.element, node.folded);
			}
			takeHostId(only, node.element);
			return only;
		}
		break;
	}
	return node;
}
/*
 * The component wrapped around this row keys it when the row has no id of its own.
 * An outer component replaces an inner one. A text row takes none.
 */
function takeHostId(row, wrapper) {
	if (row.kind === 'text') {
		return;
	}
	if (wrapper?.isWebComponent !== true) {
		return;
	}
	const id = usableId(wrapper);
	if (!id) {
		return;
	}
	row.hostId = id;
}
function labelHidesText(element) {
	if (element.localName !== 'label') {
		return false;
	}
	const control = element.control;
	if (!control) {
		return false;
	}
	return isPruned(control) === false;
}
function flushText(pending, built, suppressText) {
	if (!suppressText) {
		const textNode = makeText(pending);
		if (textNode) {
			built.push(textNode);
		}
	}
	return '';
}
function joinText(nodes) {
	let combined = '';
	const count = nodes.length;
	for (let index = 0; index < count; index++) {
		const chunk = nodes[index].text;
		if (!chunk) {
			continue;
		}
		combined = combined ? `${combined} ${chunk}` : chunk;
	}
	return combined;
}
function inlineDisplay(element) {
	const display = getComputedStyle(element).display || '';
	if (display === 'contents') {
		return true;
	}
	return display.startsWith('inline');
}
function canInline(element, role, inner) {
	if (role !== 'generic' || ariaNameOf(element) || nameOf(element, role)) {
		return false;
	}
	const count = inner.length;
	for (let index = 0; index < count; index++) {
		if (inner[index].kind !== 'text') {
			return false;
		}
	}
	return inlineDisplay(element);
}
/*
 * Rules (a)–(e) beat inline merge. Tools on any element count. Two or more
 * children count for a component, and for anything that opens with a named
 * heading. A component whose only child is a headed section is shaped too,
 * so the host keeps the title. A display:contents host stays a node when it
 * composes several things.
 */
function isPriority(element, role, inner) {
	if (role !== 'generic') {
		return true;
	}
	if (ariaNameOf(element)) {
		return true;
	}
	if (hasOwnTools(element)) {
		return true;
	}
	if (element.isWebComponent === true && inner.length >= 2) {
		return true;
	}
	if (inner.length >= 2 && inner[0].kind === 'heading' && inner[0].name !== '') {
		return true;
	}
	return element.isWebComponent === true && inner.length === 1 && isHeadedWrap(inner[0]);
}
function isCompositeControl(element) {
	if (isNativeControl(element) || isContentEditable(element)) {
		return false;
	}
	if (kindOf(roleOf(element)) !== 'control') {
		return false;
	}
	return firstInnerControl(element) !== null;
}
function makeComposite(element, role, inner) {
	const node = makeContainer(element, role, inner);
	node.name = nameAsideControls(element);
	return node;
}
function placeShaped(built, node) {
	const shaped = shapeContainer(node, false);
	if (!shaped) {
		return;
	}
	built.push(shaped);
}
function classify(element, role, inner) {
	if (isPriority(element, role, inner)) {
		const node = makeContainer(element, role, inner);
		const shaped = shapeContainer(node, false);
		if (!shaped) {
			return {
				mode: 'splice',
				nodes: [],
			};
		}
		if (shaped !== node) {
			return {
				mode: 'splice',
				nodes: [shaped],
			};
		}
		return {
			mode: 'container',
			node: shaped,
		};
	}
	if (canInline(element, role, inner)) {
		return {
			mode: 'text',
			text: joinText(inner),
		};
	}
	if (inner.length === 1 && inner[0].kind !== 'text') {
		fold(inner[0], element, null);
		takeHostId(inner[0], element);
	}
	return {
		mode: 'splice',
		nodes: inner,
	};
}
function assemble(element, suppressText) {
	const listed = flatChildren(element);
	const count = listed.length;
	const built = [];
	let pending = '';
	for (let index = 0; index < count; index++) {
		const child = listed[index];
		if (child.nodeType === 3) {
			if (!suppressText) {
				pending = `${pending}${child.data}`;
			}
			continue;
		}
		if (child.nodeType !== 1 || isPruned(child)) {
			continue;
		}
		if (child.localName === 'br') {
			if (!suppressText) {
				pending = `${pending} `;
			}
			continue;
		}
		if (child.localName === 'iframe') {
			pending = flushText(pending, built, suppressText);
			built.push(makeIframe(child));
			continue;
		}
		const role = roleOf(child);
		const kind = child.localName === 'select' ? 'control' : kindOf(role);
		if (role === 'heading' && firstInnerControl(child)) {
			const headingInner = assemble(child, suppressText);
			pending = flushText(pending, built, suppressText);
			if (headingInner.length === 1 && headingInner[0].kind !== 'text') {
				fold(headingInner[0], child, null);
			}
			const headingCount = headingInner.length;
			for (let headingIndex = 0; headingIndex < headingCount; headingIndex++) {
				built.push(headingInner[headingIndex]);
			}
			continue;
		}
		if (isCompositeControl(child)) {
			pending = flushText(pending, built, suppressText);
			placeShaped(built, makeComposite(child, role, assemble(child, true)));
			continue;
		}
		if (kind === 'control' || kind === 'heading' || kind === 'image') {
			pending = flushText(pending, built, suppressText);
			built.push(makeLeaf(child, role, kind));
			continue;
		}
		const inner = assemble(child, suppressText || labelHidesText(child));
		const produced = classify(child, role, inner);
		if (produced.mode === 'text') {
			if (!suppressText && produced.text) {
				pending = pending ? `${pending} ${produced.text}` : produced.text;
			}
			continue;
		}
		pending = flushText(pending, built, suppressText);
		if (produced.mode === 'container') {
			built.push(produced.node);
			continue;
		}
		const extras = produced.nodes;
		const extraCount = extras.length;
		for (let extra = 0; extra < extraCount; extra++) {
			built.push(extras[extra]);
		}
	}
	flushText(pending, built, suppressText);
	return built;
}
/**
 * Build the view rooted at `rootElement`.
 * An iframe is an iframe node. A composite control, and a heading that holds a control, are that element's shaped container.
 * A control, heading or image is a leaf.
 * `document.body` is its own shaped container.
 * Any other element is the row a parent would keep: its own container, or the one non-text node it folds into.
 * Text, several nodes or no node fall back to its own shaped container.
 * @param {Element} rootElement - Connected element to read.
 * @returns {object} Root node `{ element, kind, role, word, name, titled, flags, children, text, folded, hostId }`.
 */
export function buildView(rootElement) {
	if (rootElement.localName === 'iframe') {
		return makeIframe(rootElement);
	}
	const role = roleOf(rootElement);
	if (isCompositeControl(rootElement)) {
		return shapeContainer(makeComposite(rootElement, role, assemble(rootElement, true)), true);
	}
	const kind = rootElement.localName === 'select' ? 'control' : kindOf(role);
	if (role === 'heading' && firstInnerControl(rootElement)) {
		return shapeContainer(makeContainer(rootElement, role, assemble(rootElement, false)), true);
	}
	if (kind === 'control' || kind === 'heading' || kind === 'image') {
		return makeLeaf(rootElement, role, kind);
	}
	const inner = assemble(rootElement, labelHidesText(rootElement));
	if (rootElement === rootElement.ownerDocument.body) {
		return shapeContainer(makeContainer(rootElement, role, inner), true);
	}
	const produced = classify(rootElement, role, inner);
	if (produced.mode === 'container') {
		return produced.node;
	}
	const spliced = produced.mode === 'splice' ? produced.nodes : null;
	if (spliced && spliced.length === 1 && spliced[0].kind !== 'text') {
		return spliced[0];
	}
	return shapeContainer(makeContainer(rootElement, role, inner), true);
}
