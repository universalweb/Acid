/*
 * flatTree.js — walks over the flat tree, the tree that shadow roots and
 * slots render: a slotted node's parent is its slot, and a shadow root's
 * parent is its host. Node.contains stops at a shadow root.
 * Author: Universal Web
 * Date: 2026-10-06
 */
import { isElement } from '../utilities.js';
const ELEMENT_NODE = 1;
const TEXT_NODE = 3;
/**
 * Flat-tree parent. A slotted node's parent is its slot; a shadow root's
 * parent is its host. `parentNode` wins over `host` so a child of a shadow
 * root stops at that root.
 * @param {Node} node - The node whose flat parent is wanted.
 * @returns {Node|null} The flat parent, or null at the top.
 */
export function flatParent(node) {
	return node.assignedSlot || node.parentNode || node.host || null;
}
/**
 * Nodes rendered directly inside `node`. A shadow host yields its shadow
 * root's children. A slot yields its assigned nodes, or its own children
 * when nothing is assigned (fallback content).
 * @param {Node} node - The node to read.
 * @returns {Node[]} A snapshot of the rendered children.
 */
export function flatChildren(node) {
	let listed = node.childNodes;
	if (isElement(node) && node.shadowRoot) {
		listed = node.shadowRoot.childNodes;
	} else if (isElement(node) && node.localName === 'slot') {
		const assigned = node.assignedNodes({
			flatten: true,
		});
		if (assigned.length > 0) {
			listed = assigned;
		}
	}
	const count = listed.length;
	const copy = new Array(count);
	for (let index = 0; index < count; index++) {
		copy[index] = listed[index];
	}
	return copy;
}
function isWalkedNode(node) {
	return node.nodeType === ELEMENT_NODE || node.nodeType === TEXT_NODE;
}
function walkFlatFrom(node, visit) {
	const children = flatChildren(node);
	const count = children.length;
	for (let index = 0; index < count; index++) {
		const child = children[index];
		if (!isWalkedNode(child)) {
			continue;
		}
		const descend = visit(child);
		if (descend === false) {
			continue;
		}
		walkFlatFrom(child, visit);
	}
}
/**
 * Pre-order walk of the flat tree under `root`. `root` itself is not visited.
 * Element and text nodes are visited; `visit` returning false skips that
 * node's subtree.
 * @param {Node} root - The node to walk under.
 * @param {Function} visit - Called with each node. Return false to skip its subtree.
 */
export function walkFlat(root, visit) {
	walkFlatFrom(root, visit);
}
function findFlatFrom(node, predicate, skip) {
	const children = flatChildren(node);
	const count = children.length;
	for (let index = 0; index < count; index++) {
		const child = children[index];
		if (!isWalkedNode(child)) {
			continue;
		}
		if (skip && skip(child) === true) {
			continue;
		}
		if (predicate(child)) {
			return child;
		}
		const found = findFlatFrom(child, predicate, skip);
		if (found) {
			return found;
		}
	}
	return null;
}
/**
 * First element or text node under `root`, in flat-tree order, for which
 * `predicate` returns true. `root` itself is not tested. A node for which
 * `skip` returns true is not tested and its subtree is not entered.
 * @param {Node} root - The node to search under.
 * @param {Function} predicate - Match test.
 * @param {Function} [skip] - When it returns true, the node and its subtree are left out.
 * @returns {Node|null} The match, or null.
 */
export function findFlat(root, predicate, skip) {
	return findFlatFrom(root, predicate, skip);
}
/**
 * First ancestor, through `flatParent`, for which `predicate` returns true.
 * `node` itself is not tested.
 * @param {Node} node - The node whose ancestors are searched.
 * @param {Function} predicate - Match test.
 * @returns {Node|null} The ancestor, or null.
 */
export function closestFlat(node, predicate) {
	let current = node ? flatParent(node) : null;
	while (current) {
		if (predicate(current)) {
			return current;
		}
		current = flatParent(current);
	}
	return null;
}
/**
 * Flat-tree containment. Node.contains stops at a shadow root, and slotted
 * content never meets its slot's tree through parentNode.
 * @param {Node} ancestor - Candidate container.
 * @param {Node} node - The node to look for.
 * @returns {boolean} Whether ancestor is node or contains it.
 */
export function containsDeep(ancestor, node) {
	if (!node) {
		return false;
	}
	if (node === ancestor) {
		return true;
	}
	return closestFlat(node, (current) => {
		return current === ancestor;
	}) !== null;
}
