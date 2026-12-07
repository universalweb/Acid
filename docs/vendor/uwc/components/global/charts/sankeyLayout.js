/*
	DESCRIPTION: Sankey layout — flows between nodes drawn as ribbons whose
	thickness is the flow. A node's column is its longest path from a source and
	sinks justify to the last column. Inside a column, each node relaxes toward
	the top that lets its ribbons run level from where they leave (or enter) the
	neighbour, weighted by flow, for a few sweeps; collisions are then pushed
	apart. Aiming at the ribbon's own attachment point rather than the
	neighbour's centre keeps sibling flows in order, so ribbons cross less
	without an expensive optimal ordering.
	A cycle is not a valid sankey: its back edge stops raising columns once the
	pass count reaches the node count, so the layout still terminates. That
	pass is rankNodes in core/layout/graph.js. Sinks still justify here.
*/
import { rankNodes } from 'uwc/core/layout/graph.js';
import {
	seriesColor,
	toNumber,
} from './chartMath.js';
function linkKey(source, target) {
	return `${source}->${target}`;
}
function ensureNode(nodes, order, id, label, color) {
	let node = nodes.get(id);
	if (!node) {
		node = {
			id,
			label: label || id,
			color: color || '',
			index: order.length,
			sourceLinks: [],
			targetLinks: [],
			value: 0,
			column: 0,
		};
		nodes.set(id, node);
		order.push(node);
	}
	return node;
}
/**
 * Normalize `nodes` (optional) and `links` into one graph. Links to unknown
 * ids create their nodes; zero, negative and self links are dropped; repeated
 * source→target pairs sum.
 * @param {object[]} nodesIn - [{ id, label?, color? }].
 * @param {object[]} linksIn - [{ source, target, value }].
 * @returns {{nodes:object[],links:object[]}} Graph.
 */
export function normalizeSankey(nodesIn, linksIn) {
	const nodes = new Map();
	const order = [];
	const nodeList = Array.isArray(nodesIn) ? nodesIn : [];
	const nodeCount = nodeList.length;
	for (let index = 0; index < nodeCount; index += 1) {
		const raw = nodeList[index];
		if (raw && raw.id !== undefined && raw.id !== null) {
			ensureNode(nodes, order, String(raw.id), String(raw.label ?? raw.id), raw.color);
		}
	}
	const links = [];
	const byKey = new Map();
	const linkList = Array.isArray(linksIn) ? linksIn : [];
	const linkCount = linkList.length;
	for (let index = 0; index < linkCount; index += 1) {
		const raw = linkList[index];
		const value = toNumber(raw?.value, 0);
		if (!raw || value <= 0 || raw.source === undefined || raw.target === undefined) {
			continue;
		}
		const sourceId = String(raw.source);
		const targetId = String(raw.target);
		if (sourceId === targetId) {
			continue;
		}
		ensureNode(nodes, order, sourceId, sourceId, '');
		ensureNode(nodes, order, targetId, targetId, '');
		const key = linkKey(sourceId, targetId);
		const existing = byKey.get(key);
		if (existing) {
			existing.value += value;
			continue;
		}
		const link = {
			id: key,
			source: sourceId,
			target: targetId,
			value,
		};
		byKey.set(key, link);
		links.push(link);
	}
	const orderCount = order.length;
	for (let index = 0; index < orderCount; index += 1) {
		order[index].color ||= seriesColor(index);
	}
	return {
		nodes: order,
		links,
	};
}
/*
 * Columns are the shared longest-path rank. A node with flow in and none
 * out still moves to the last column after that rank is known.
 */
function assignColumns(nodes, links) {
	const nodeCount = nodes.length;
	const linkCount = links.length;
	const edges = new Array(linkCount);
	for (let index = 0; index < linkCount; index += 1) {
		const link = links[index];
		edges[index] = {
			id: link.id,
			from: link.source,
			to: link.target,
		};
	}
	const ranks = rankNodes({
		nodes,
		edges,
	}, null);
	for (let index = 0; index < nodeCount; index += 1) {
		const rank = ranks.get(nodes[index].id);
		if (rank !== undefined) {
			nodes[index].column = rank;
		}
	}
	let lastColumn = 0;
	for (let index = 0; index < nodeCount; index += 1) {
		lastColumn = Math.max(lastColumn, nodes[index].column);
	}
	for (let index = 0; index < nodeCount; index += 1) {
		if (nodes[index].sourceLinks.length === 0 && nodes[index].targetLinks.length > 0) {
			nodes[index].column = lastColumn;
		}
	}
	return lastColumn;
}
function sumLinkValues(links) {
	let sum = 0;
	const count = links.length;
	for (let index = 0; index < count; index += 1) {
		sum += links[index].value;
	}
	return sum;
}
function shiftNode(node, delta) {
	node.y0 += delta;
	node.y1 += delta;
}
function byTop(first, second) {
	return first.y0 - second.y0;
}
function resolveCollisions(column, height, padding) {
	column.sort(byTop);
	const count = column.length;
	let cursor = 0;
	for (let index = 0; index < count; index += 1) {
		const node = column[index];
		const overlap = cursor - node.y0;
		if (overlap > 0) {
			shiftNode(node, overlap);
		}
		cursor = node.y1 + padding;
	}
	const overflow = cursor - padding - height;
	if (overflow <= 0 || count === 0) {
		return;
	}
	shiftNode(column[count - 1], -overflow);
	for (let index = count - 2; index >= 0; index -= 1) {
		const node = column[index];
		const limit = column[index + 1].y0 - padding;
		const excess = node.y1 - limit;
		if (excess > 0) {
			shiftNode(node, -excess);
		}
	}
}
function compareBySourceTop(first, second) {
	return first.sourceNode.y0 - second.sourceNode.y0;
}
function compareByTargetTop(first, second) {
	return first.targetNode.y0 - second.targetNode.y0;
}
/* Width of the links stacked above `link` in `links` (a node's sorted list). */
function widthAbove(links, link) {
	let sum = 0;
	const count = links.length;
	for (let index = 0; index < count; index += 1) {
		if (links[index] === link) {
			break;
		}
		sum += links[index].width;
	}
	return sum;
}
/* The top the target needs for `link` to arrive level with where it leaves its source. */
function topFromSource(link) {
	return link.sourceNode.y0 + widthAbove(link.sourceNode.sourceLinks, link) - widthAbove(link.targetNode.targetLinks, link);
}
/* The top the source needs for `link` to leave level with where it enters its target. */
function topFromTarget(link) {
	return link.targetNode.y0 + widthAbove(link.targetNode.targetLinks, link) - widthAbove(link.sourceNode.sourceLinks, link);
}
function idealTop(links, fromSource) {
	let weight = 0;
	let sum = 0;
	const count = links.length;
	for (let index = 0; index < count; index += 1) {
		const link = links[index];
		/* A link that spans more columns draws a longer ribbon, so it pulls harder. */
		const pull = link.value * (link.targetNode.column - link.sourceNode.column);
		sum += (fromSource ? topFromSource(link) : topFromTarget(link)) * pull;
		weight += pull;
	}
	return weight > 0 ? sum / weight : null;
}
/* A node that moved changes the link order at its neighbours. */
function reorderNeighbourLinks(node) {
	const incoming = node.targetLinks;
	const inCount = incoming.length;
	for (let index = 0; index < inCount; index += 1) {
		incoming[index].sourceNode.sourceLinks.sort(compareByTargetTop);
	}
	const outgoing = node.sourceLinks;
	const outCount = outgoing.length;
	for (let index = 0; index < outCount; index += 1) {
		outgoing[index].targetNode.targetLinks.sort(compareBySourceTop);
	}
}
function sortNodeLinks(nodes) {
	const nodeCount = nodes.length;
	for (let index = 0; index < nodeCount; index += 1) {
		nodes[index].sourceLinks.sort(compareByTargetTop);
		nodes[index].targetLinks.sort(compareBySourceTop);
	}
}
function relaxColumns(columns, alpha, fromSource, height, padding) {
	const columnCount = columns.length;
	for (let step = 0; step < columnCount; step += 1) {
		const column = columns[fromSource ? step : columnCount - 1 - step];
		const nodeCount = column.length;
		for (let index = 0; index < nodeCount; index += 1) {
			const node = column[index];
			const ideal = idealTop(fromSource ? node.targetLinks : node.sourceLinks, fromSource);
			if (ideal !== null) {
				shiftNode(node, (ideal - node.y0) * alpha);
				reorderNeighbourLinks(node);
			}
		}
		resolveCollisions(column, height, padding);
	}
}
function stackLinks(nodes) {
	sortNodeLinks(nodes);
	const nodeCount = nodes.length;
	for (let index = 0; index < nodeCount; index += 1) {
		const node = nodes[index];
		let outgoing = node.y0;
		const outCount = node.sourceLinks.length;
		for (let linkIndex = 0; linkIndex < outCount; linkIndex += 1) {
			const link = node.sourceLinks[linkIndex];
			link.sy = outgoing;
			outgoing += link.width;
		}
		let incoming = node.y0;
		const inCount = node.targetLinks.length;
		for (let linkIndex = 0; linkIndex < inCount; linkIndex += 1) {
			const link = node.targetLinks[linkIndex];
			link.ty = incoming;
			incoming += link.width;
		}
	}
}
function initialColumns(nodes, lastColumn) {
	const columns = [];
	for (let column = 0; column <= lastColumn; column += 1) {
		columns.push([]);
	}
	const nodeCount = nodes.length;
	for (let index = 0; index < nodeCount; index += 1) {
		columns[nodes[index].column].push(nodes[index]);
	}
	return columns;
}
function columnScale(columns, height, padding) {
	let scale = Infinity;
	const columnCount = columns.length;
	for (let index = 0; index < columnCount; index += 1) {
		const column = columns[index];
		let sum = 0;
		const nodeCount = column.length;
		for (let nodeIndex = 0; nodeIndex < nodeCount; nodeIndex += 1) {
			sum += column[nodeIndex].value;
		}
		if (sum > 0) {
			scale = Math.min(scale, (height - ((nodeCount - 1) * padding)) / sum);
		}
	}
	return Number.isFinite(scale) ? Math.max(0, scale) : 0;
}
/**
 * Lay out a normalized graph.
 * @param {{nodes:object[],links:object[]}} graph - normalizeSankey() output.
 * @param {{width:number,height:number,nodeWidth?:number,nodePadding?:number,iterations?:number}} options - Geometry.
 * @returns {{nodes:object[],links:object[]}} Nodes { id, label, color, column, value, x0, x1, y0, y1 };
 * links { id, source, target, value, width, x0, x1, sy, ty }.
 */
export function sankeyLayout(graph, options) {
	const width = options.width;
	const height = options.height;
	const nodeWidth = options.nodeWidth ?? 12;
	const padding = options.nodePadding ?? 10;
	const iterations = options.iterations ?? 6;
	const byId = new Map();
	const nodes = [];
	const sourceNodes = graph.nodes;
	const nodeCount = sourceNodes.length;
	for (let index = 0; index < nodeCount; index += 1) {
		const raw = sourceNodes[index];
		const node = {
			id: raw.id,
			label: raw.label,
			color: raw.color,
			index,
			sourceLinks: [],
			targetLinks: [],
			value: 0,
			column: 0,
			x0: 0,
			x1: 0,
			y0: 0,
			y1: 0,
		};
		byId.set(node.id, node);
		nodes.push(node);
	}
	const links = [];
	const linkCount = graph.links.length;
	for (let index = 0; index < linkCount; index += 1) {
		const raw = graph.links[index];
		const sourceNode = byId.get(raw.source);
		const targetNode = byId.get(raw.target);
		if (!sourceNode || !targetNode) {
			continue;
		}
		const link = {
			id: raw.id,
			source: raw.source,
			target: raw.target,
			value: raw.value,
			sourceNode,
			targetNode,
			width: 0,
			x0: 0,
			x1: 0,
			sy: 0,
			ty: 0,
		};
		sourceNode.sourceLinks.push(link);
		targetNode.targetLinks.push(link);
		links.push(link);
	}
	for (let index = 0; index < nodeCount; index += 1) {
		const node = nodes[index];
		node.value = Math.max(sumLinkValues(node.sourceLinks), sumLinkValues(node.targetLinks));
	}
	const lastColumn = assignColumns(nodes, links);
	const columns = initialColumns(nodes, lastColumn);
	const scale = columnScale(columns, height, padding);
	const columnSpan = lastColumn > 0 ? (width - nodeWidth) / lastColumn : 0;
	const columnCount = columns.length;
	for (let columnIndex = 0; columnIndex < columnCount; columnIndex += 1) {
		const column = columns[columnIndex];
		let cursor = 0;
		const count = column.length;
		for (let index = 0; index < count; index += 1) {
			const node = column[index];
			node.x0 = columnIndex * columnSpan;
			node.x1 = node.x0 + nodeWidth;
			node.y0 = cursor;
			node.y1 = cursor + (node.value * scale);
			cursor = node.y1 + padding;
		}
		resolveCollisions(column, height, padding);
	}
	/* Relaxation aims at link attachment points, so widths and link order exist first. */
	const laidCount = links.length;
	for (let index = 0; index < laidCount; index += 1) {
		const link = links[index];
		link.width = link.value * scale;
		link.x0 = link.sourceNode.x1;
		link.x1 = link.targetNode.x0;
	}
	sortNodeLinks(nodes);
	/* Right to left, then left to right: the last sweep lines targets up with their sources. */
	for (let iteration = 0; iteration < iterations; iteration += 1) {
		const alpha = 0.9 ** iteration;
		relaxColumns(columns, alpha, false, height, padding);
		relaxColumns(columns, alpha, true, height, padding);
	}
	stackLinks(nodes);
	return {
		nodes,
		links,
	};
}
/**
 * Closed ribbon for one link: top edge from source to target, bottom edge
 * back. Control points sit at the horizontal midpoint.
 * @param {{x0:number,x1:number,sy:number,ty:number,width:number}} link - Laid-out link.
 * @returns {string} Path data.
 */
export function ribbonPath(link) {
	const middle = (link.x0 + link.x1) / 2;
	const sourceBottom = link.sy + link.width;
	const targetBottom = link.ty + link.width;
	return `M ${link.x0.toFixed(2)},${link.sy.toFixed(2)} C ${middle.toFixed(2)},${link.sy.toFixed(2)} ${middle.toFixed(2)},${link.ty.toFixed(2)} ${link.x1.toFixed(2)},${link.ty.toFixed(2)} L ${link.x1.toFixed(2)},${targetBottom.toFixed(2)} C ${middle.toFixed(2)},${targetBottom.toFixed(2)} ${middle.toFixed(2)},${sourceBottom.toFixed(2)} ${link.x0.toFixed(2)},${sourceBottom.toFixed(2)} Z`;
}
