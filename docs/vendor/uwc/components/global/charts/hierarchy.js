/*
	DESCRIPTION: Nested chart data → one normalized tree. The treemap and the
	layered pie read the same input shape:
	  { id?, label, value?, delta?, color?, children? }
	A parent's value is the sum of its children, so a caller sizes leaves only.
	A parent's delta is the value-weighted mean of its children (a sector's move
	is its cap-weighted move). Top-level nodes take palette colours in order;
	deeper nodes inherit their parent's colour unless they carry their own.
*/
import { finiteOrNull } from 'uwc/core/utilities.js';
import {
	seriesColor,
	toNumber,
} from './chartMath.js';
function nodeId(raw, index, parentId) {
	if (raw.id !== null && raw.id !== undefined && raw.id !== '') {
		return String(raw.id);
	}
	const label = String(raw.label ?? index);
	return parentId ? `${parentId}/${label}` : label;
}
function weightedDelta(children) {
	let weight = 0;
	let sum = 0;
	const childCount = children.length;
	for (let index = 0; index < childCount; index += 1) {
		const child = children[index];
		if (child.delta === null || child.value <= 0) {
			continue;
		}
		weight += child.value;
		sum += child.delta * child.value;
	}
	return weight > 0 ? sum / weight : null;
}
function buildNode(raw, index, owner) {
	const depth = owner.depth + 1;
	const id = nodeId(raw, index, owner.depth === 0 ? '' : owner.id);
	let color = raw.color || owner.color;
	if (depth === 1) {
		color = raw.color || seriesColor(index);
	}
	const node = {
		id,
		label: String(raw.label ?? raw.id ?? index + 1),
		value: 0,
		delta: finiteOrNull(raw.delta),
		color,
		depth,
		parentId: owner.id,
		index,
		children: [],
		source: raw,
	};
	const rawChildren = Array.isArray(raw.children) ? raw.children : [];
	const childCount = rawChildren.length;
	for (let childIndex = 0; childIndex < childCount; childIndex += 1) {
		const child = rawChildren[childIndex];
		if (child && typeof child === 'object') {
			node.children.push(buildNode(child, childIndex, node));
		}
	}
	if (node.children.length > 0) {
		let sum = 0;
		const builtCount = node.children.length;
		for (let childIndex = 0; childIndex < builtCount; childIndex += 1) {
			sum += node.children[childIndex].value;
		}
		node.value = sum;
		if (node.delta === null) {
			node.delta = weightedDelta(node.children);
		}
	} else {
		node.value = Math.max(0, toNumber(raw.value, 0));
	}
	return node;
}
/**
 * Normalize nested items under a synthetic root (depth 0).
 * @param {object[]} items - Top-level items; each may carry `children`.
 * @returns {object} Root node: { id:'root', value, children, depth:0 }.
 */
export function normalizeHierarchy(items) {
	const root = {
		id: 'root',
		label: '',
		value: 0,
		delta: null,
		color: '',
		depth: 0,
		parentId: '',
		index: 0,
		children: [],
		source: null,
	};
	const list = Array.isArray(items) ? items : [];
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const raw = list[index];
		if (raw && typeof raw === 'object') {
			root.children.push(buildNode(raw, index, root));
		}
	}
	let sum = 0;
	const childCount = root.children.length;
	for (let index = 0; index < childCount; index += 1) {
		sum += root.children[index].value;
	}
	root.value = sum;
	root.delta = weightedDelta(root.children);
	return root;
}
function collectLeaves(node, out) {
	const childCount = node.children.length;
	if (childCount === 0) {
		out.push(node);
		return;
	}
	for (let index = 0; index < childCount; index += 1) {
		collectLeaves(node.children[index], out);
	}
}
/**
 * Every leaf under the root, in input order.
 * @param {object} root - normalizeHierarchy() root.
 * @returns {object[]} Leaf nodes.
 */
export function hierarchyLeaves(root) {
	const out = [];
	const childCount = root.children.length;
	for (let index = 0; index < childCount; index += 1) {
		collectLeaves(root.children[index], out);
	}
	return out;
}
/**
 * Deepest level under a node (1 for a flat list under the root).
 * @param {object} node - Any hierarchy node.
 * @returns {number} Depth of the deepest descendant.
 */
export function hierarchyDepth(node) {
	let deepest = node.depth;
	const childCount = node.children.length;
	for (let index = 0; index < childCount; index += 1) {
		deepest = Math.max(deepest, hierarchyDepth(node.children[index]));
	}
	return deepest;
}
