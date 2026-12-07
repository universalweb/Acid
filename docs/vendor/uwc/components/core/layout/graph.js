/*
 * Graph layout — pure placement for a directed graph. No DOM: the caller
 * measures the cards, this returns boxes and edge paths.
 *
 * Ranks are the longest path from a root. A cycle stops raising a rank once
 * the next rank would be the node count, which is the same cap a sankey uses.
 * Direction is applied after the math: `right` swaps each card's extents so
 * the card stays upright, then rank runs along x and order along y.
 * A forward edge that skips a rank bends through one point on each rank it
 * crosses, and edges that share a side leave from separate ports.
 * A back edge, and a tree edge that does not step exactly one band, runs
 * in its own lane past the order end and through the gaps, then enters
 * along the flow. Every path is a move plus PATH_CUBICS cubics. A short
 * path pads at the start, so a layout change can interpolate.
 *
 * A layered layout may take fixed ranks. They are compressed so an empty
 * rank opens no band, and no edge is a back edge: an edge that runs up a
 * rank is laid out as the edge down and drawn from its own source, and an
 * edge inside one rank is a peer, joined side to side or arched over the
 * band. A layered layout may also take groups: the members of a group
 * stay together in every rank, and each group holds one stretch of the
 * order axis across the ranks it spans, so two group boxes never overlap.
 *
 * The same graph, sizes and options always give the same layout.
 *
 * Module: core/layout/graph
 * Author: Universal Web
 * Date: 2026-10-31
 */
const DEFAULT_WIDTH = 160;
const DEFAULT_HEIGHT = 64;
const DEFAULT_GAP = 22;
const ORDER_SWEEPS = 4;
const NEIGHBOUR_PULL = 0.35;
/* Shared ports use the middle half of a side, so the stroke stays off the corners. */
const PORT_MIDDLE = 0.5;
/* One cubic count for every edge, so two layouts interpolate. A longer route keeps its own. */
const PATH_CUBICS = 7;
const UNSEEN = 0;
const ON_STACK = 1;
const FINISHED = 2;
const EMPTY = [];
const NO_INDEXES = new Set();
const NO_ENTRIES = new Map();
/* Room inside a group box: the padding round its members, and the header strip at its start. */
const DEFAULT_GROUP_PAD = 12;
const DEFAULT_GROUP_HEADER = 24;
/* A peer arc runs this share of the rank gap above its band, inside the half-gap lead. */
const PEER_LIFT = 0.3;
/* A peer arc leaves each card on the side that faces the other card, clear of the shared ports. */
const PEER_PORT_NEAR = 0.2;
const PEER_PORT_FAR = 0.8;
/*
 * A long edge's label sits this far along its last run. Edges that fan out
 * from one card have parted there, and the label is in the gap before the
 * target, clear of the band the edge came through.
 */
const LAST_RUN_LABEL = 0.75;
/* Nested children are edges, not node fields, so they are not copied onto a node. */
const NODE_SKIP_FIELDS = new Set(['children']);
/* Normalised on every edge record; any other field of the source edge is kept as given. */
const EDGE_NORMAL_FIELDS = new Set([
	'id', 'from', 'to', 'relation', 'label',
]);
/**
 * Flatten node records. With no edge list, `children` become `reports`
 * edges. A given edge list is the graph, and nested `children` are ignored.
 * Ids are strings. The first record keeps a repeated id. A self edge is
 * dropped. An edge whose end is not in the list is dropped.
 * @param {object[]} items - Node records. A record may nest `children`.
 * @param {object[]|null} [edges] - `{ id?, from, to, relation?, label?, ...any }`. Omit to derive reports.
 * @returns {object} `{ nodes, edges }`, de-duplicated, with string ids.
 */
export function graphFromItems(items, edges) {
	const list = Array.isArray(items) ? items : EMPTY;
	const itemCount = list.length;
	const nodes = [];
	const seen = new Set();
	const outEdges = [];
	const edgeSeen = new Set();
	if (Array.isArray(edges)) {
		for (let index = 0; index < itemCount; index += 1) {
			const record = list[index];
			if (record != null && typeof record === 'object') {
				takeNode(nodes, seen, record);
			}
		}
		const edgeCount = edges.length;
		for (let index = 0; index < edgeCount; index += 1) {
			pushKnownEdge(outEdges, edgeSeen, edges[index], seen);
		}
		return {
			nodes,
			edges: outEdges,
		};
	}
	const stack = [];
	const walkedObjects = new Set();
	for (let index = itemCount - 1; index >= 0; index -= 1) {
		stack.push({
			record: list[index],
			fromId: '',
		});
	}
	while (stack.length > 0) {
		visitItem(stack.pop(), walkedObjects, nodes, seen, outEdges, edgeSeen, stack);
	}
	return {
		nodes,
		edges: outEdges,
	};
}
/**
 * Edges that close a cycle. Depth-first from the roots, in input order.
 * A cyclic component with no root starts at its first node.
 * @param {object} graph - `{ nodes, edges }`.
 * @returns {object[]} The back edges, the same objects the graph holds.
 */
export function backEdges(graph) {
	const nodes = nodeArray(graph);
	const edges = edgeArray(graph);
	const ids = graphIds(nodes);
	const adjacency = outgoingIndexes(ids, edges);
	const starts = componentStarts(ids, adjacency.incoming);
	const color = new Map();
	const idCount = ids.length;
	for (let index = 0; index < idCount; index += 1) {
		color.set(ids[index], UNSEEN);
	}
	const found = [];
	const startCount = starts.length;
	for (let index = 0; index < startCount; index += 1) {
		const startId = starts[index];
		if (color.get(startId) !== UNSEEN) {
			continue;
		}
		paintComponent(startId, adjacency.lists, edges, color, found);
	}
	return found;
}
/**
 * Longest-path rank. Every node starts at 0. One pass walks the edges in
 * order, and a later edge in that pass sees the ranks the earlier edges
 * just wrote. The walk repeats until a pass changes nothing, or it has
 * run once per node. A rank never becomes the node count, so a cycle ends.
 * @param {object} graph - `{ nodes, edges }`. `edges` use `from` and `to`.
 * @param {Set<string>|null} [skip] - Edge ids that do not raise a rank.
 * @returns {Map<string, number>} Rank per node id.
 */
export function rankNodes(graph, skip) {
	const nodes = nodeArray(graph);
	const edges = edgeArray(graph);
	const nodeCount = nodes.length;
	const ranks = new Map();
	for (let index = 0; index < nodeCount; index += 1) {
		const id = nodeId(nodes[index]);
		if (id === '' || ranks.has(id)) {
			continue;
		}
		ranks.set(id, 0);
	}
	/*
	 * The cap counts the array, not the distinct ids. Sankey counts its
	 * nodes the same way, so a cycle stops on the same rank.
	 */
	const edgeCount = edges.length;
	for (let pass = 0; pass < nodeCount; pass += 1) {
		let changed = false;
		for (let index = 0; index < edgeCount; index += 1) {
			const edge = edges[index];
			if (edgeSkipped(skip, edgeId(edge))) {
				continue;
			}
			const fromId = edge.from == null ? '' : String(edge.from);
			const toId = edge.to == null ? '' : String(edge.to);
			if (ranks.has(fromId) === false || ranks.has(toId) === false) {
				continue;
			}
			const next = ranks.get(fromId) + 1;
			if (ranks.get(toId) < next && next < nodeCount) {
				ranks.set(toId, next);
				changed = true;
			}
		}
		if (changed === false) {
			break;
		}
	}
	return ranks;
}
/**
 * Nodes a root can reach without taking an edge out of a folded node, and
 * the edges whose ends both remain. A node that another path still reaches
 * stays. A root has no incoming edge once the back edges are set aside, so
 * a cycle no outside node enters starts where backEdges starts it. With
 * `focus` set, only that node and its neighbours within `hops` (1 when
 * omitted, either direction) stay, and a fold still hides. In a focus view
 * an `opened` node also shows the nodes its edges lead to, when a root
 * still reaches them, and a node that shows that way can be opened in turn.
 * @param {object} graph - `{ nodes, edges }`.
 * @param {object} [options] - `folded` and `opened` (set or id list), `focus`, `hops`.
 * @returns {object} `{ nodes, edges }` in input order.
 */
export function visibleGraph(graph, options) {
	const nodes = nodeArray(graph);
	const edges = edgeArray(graph);
	const ids = graphIds(nodes);
	const folded = asIdSet(options == null ? null : options.folded);
	const focusKey = focusKeyOf(options);
	const hops = hopCount(options);
	const backIds = backIdSet({
		nodes,
		edges,
	});
	const reached = reachableIds(ids, edges, folded, backIds);
	const shown = focusKey === '' ? reached : focusWindow(ids, edges, focusKey, hops, reached);
	if (focusKey !== '') {
		openFrontier(shown, edges, asIdSet(options.opened), folded, reached, ids.length);
	}
	return {
		nodes: filterNodes(nodes, shown),
		edges: filterEdges(edges, shown),
	};
}
/**
 * A tidy forest. The first edge into a node that is not a back edge owns
 * it; the other edges still draw. A parent is centred on its children and
 * one subtree never overlaps the next. An edge into the next band is an
 * elbow through the mid gap. Any other edge takes an outside lane.
 *
 * `shift` moves cards by hand: a Map or object of id to `{ x, y }`, in plane
 * pixels, added to where the layout put each card. A moved card keeps its
 * band, and its edges are drawn to where it now sits.
 * @param {object} graph - `{ nodes, edges }`.
 * @param {Map<string, {width:number, height:number}>|object|null} sizes - Card size per id. Missing sizes are 160 by 64.
 * @param {object} [options] - `direction` (`down` or `right`), `orderGap`, `rankGap`, `shift`.
 * @returns {object} `{ boxes, edges, width, height }`.
 */
export function treeLayout(graph, sizes, options) {
	const nodes = nodeArray(graph);
	const edges = edgeArray(graph);
	const ids = graphIds(nodes);
	if (ids.length === 0) {
		return emptyLayout();
	}
	const right = directionRight(options);
	const orderGap = gapOf(options, 'orderGap');
	const rankGap = gapOf(options, 'rankGap');
	const backIds = backIdSet({
		nodes,
		edges,
	});
	const forest = ownerForest(ids, edges, backIds);
	const extents = extentMaps(ids, sizes, right);
	const subtreeExtent = measureForest(forest.roots, forest.childrenOf, extents.orderExtentOf, orderGap);
	const placed = placeForest(forest.roots, forest.childrenOf, extents.orderExtentOf, subtreeExtent, orderGap);
	const bands = depthsToBands(ids, placed.depthOf);
	const starts = bandStarts(bands, extents.rankExtentOf, rankGap);
	shiftBands(starts, leadForRoutes(edges, placed.depthOf, backIds, 'elbow', rankGap));
	const abstract = boxesFromBands(bands, starts, placed.orderPos, extents.orderExtentOf, extents.rankExtentOf);
	return placeResult(ids, abstract, sizes, edges, backIds, right, orderGap, rankGap, 'elbow', null, {
		shift: tableOption(options, 'shift'),
	});
}
/**
 * Layered placement. Back edges are skipped while ranking. A forward edge
 * that crosses a rank leaves one point on each rank between its ends. Those
 * points join the barycenter sweeps and hold the curve in the gap beside the
 * cards. The curve enters that rank in the lane and leaves it there. A point
 * has no card extent and never becomes a box. Order in a rank
 * follows the barycenter for a few down and up sweeps, then each node packs
 * with a gap, pulls toward its neighbours, and yields on a collision. Edges
 * that share a side of a card spread along the middle of that side. A forward
 * edge is cubics through its ports and points, tangent to the rank axis at
 * each one. A back edge joins that spread at the order end, then runs in its
 * own lane through the gaps and enters the target along the flow.
 *
 * `ranks` fixes each node's rank (missing or not finite is 0). The ranks are
 * compressed to 0..k-1 and no back edge is found. An edge that runs up a
 * rank is laid out as the edge down, and its path is reversed so it still
 * starts at its source; its record says `reversed: true`. An edge inside
 * one rank is a peer (`peer: true`): it joins facing sides when no card
 * sits between its ends, and otherwise arches through the gap above the band.
 * Two neighbours a labelled peer joins keep `peerGap` between them when it is
 * wider than the order gap, so the label sits on a run of line.
 *
 * `groupOf` names each node's group. The members of a group stay together
 * in every rank, and each group takes one exclusive stretch of the order
 * axis across the ranks it spans, so a group box holds only its members and
 * never overlaps another. `groupPad` and `groupHeader` size the room round
 * the members; the header sits at the box's top. An edge that runs into a
 * box from outside crosses over to its card before the box and drops straight
 * in, so it never sweeps across the header. `groups` in the result is one box
 * per group.
 *
 * `shift` moves cards by hand, as it does for a tree. A group box also grows
 * to hold a moved member, with its pad and its header round it. A long
 * edge's points follow its moved ends, keep clear of the cards and of the
 * boxes of groups it is not inside, and drop out once a moved end passes
 * them, so the whole line moves with its card. A peer meets each card where
 * it now sits, and arches when a card now stands between its ends. `held`
 * names the card a drag holds: no line steps around it, or around its
 * group's box, until it is dropped, so the lines it passes over hold still.
 * @param {object} graph - `{ nodes, edges }`.
 * @param {Map<string, {width:number, height:number}>|object|null} sizes - Card size per id. Missing sizes are 160 by 64.
 * @param {object} [options] - `direction` (`down` or `right`), `orderGap`, `rankGap`, `peerGap`, `ranks`, `groupOf`, `groupPad`, `groupHeader`, `shift`, `held`.
 * @returns {object} `{ boxes, edges, groups, width, height }`.
 */
export function layeredLayout(graph, sizes, options) {
	const nodes = nodeArray(graph);
	const edges = edgeArray(graph);
	const ids = graphIds(nodes);
	if (ids.length === 0) {
		return emptyLayout();
	}
	const right = directionRight(options);
	const orderGap = gapOf(options, 'orderGap');
	const rankGap = gapOf(options, 'rankGap');
	const fixedRanks = tableOption(options, 'ranks');
	const groupOf = tableOption(options, 'groupOf');
	const backIds = fixedRanks == null ? backIdSet({
		nodes,
		edges,
	}) : new Set();
	const rankOf = fixedRanks == null ? rankMap(ids, rankNodes({
		nodes,
		edges,
	}, backIds)) : denseRanks(ids, fixedRanks);
	const flow = orientEdges(edges, rankOf, fixedRanks != null);
	const bands = groupBands(ids, rankOf);
	const spans = spanPoints(flow.edges, rankOf, backIds);
	insertSpanPoints(bands, spans);
	const adjacent = adjacentByRank(flow.edges, rankOf, backIds, spans);
	linkPeers(adjacent, flow.edges, flow.peers);
	const spacing = bandSpacing(flow.peers, flow.edges, orderGap, lengthOption(options, 'peerGap', orderGap));
	const indexOf = new Map();
	writeBandIndexes(bands, indexOf);
	for (let sweep = 0; sweep < ORDER_SWEEPS; sweep += 1) {
		sweepBands(bands, adjacent.predecessors, indexOf, 1);
	}
	for (let sweep = 0; sweep < ORDER_SWEEPS; sweep += 1) {
		sweepBands(bands, adjacent.successors, indexOf, -1);
	}
	const grouping = groupOf == null ? null : groupUnits(bands, groupOf, spans, flow.edges);
	if (grouping != null) {
		weighUnits(bands, grouping);
		orderBandsByUnit(bands, grouping.unitOf, indexOf);
	}
	const extents = extentMaps(ids, sizes, right);
	spanExtents(spans, extents.orderExtentOf, extents.rankExtentOf);
	const orderPos = new Map();
	const bandCount = bands.length;
	for (let rank = 0; rank < bandCount; rank += 1) {
		packRank(bands[rank], orderPos, extents.orderExtentOf, orderGap);
		pullRank(bands[rank], orderPos, extents.orderExtentOf, adjacent.both);
		resolveRank(bands[rank], orderPos, extents.orderExtentOf, spacing);
	}
	const room = groupRoom(options, right);
	const intervals = grouping == null ? NO_ENTRIES : placeUnits(grouping, bands, orderPos, extents.orderExtentOf, spacing, room);
	let starts = null;
	if (intervals.size > 0) {
		starts = groupedStarts(bands, extents.rankExtentOf, rankGap, intervals, room);
	} else {
		starts = bandStarts(bands, extents.rankExtentOf, rankGap);
	}
	const peerSides = sidePeers(flow.peers, flow.edges, bands, rankOf, orderPos, extents.orderExtentOf);
	shiftBands(starts, leadForRoutes(flow.edges, rankOf, backIds, 'curve', rankGap) + peerLead(peerSides, flow.edges, rankOf, rankGap));
	const depths = bandDepths(bands, extents.rankExtentOf);
	stampSpanDepth(spans, depths);
	const abstract = boxesFromBands(bands, starts, orderPos, extents.orderExtentOf, extents.rankExtentOf);
	return placeResult(ids, abstract, sizes, flow.edges, backIds, right, orderGap, rankGap, 'curve', spans, {
		originals: edges,
		reversed: flow.reversed,
		peers: peerSides,
		groups: groupBoxes(intervals, starts, depths, room),
		groupOf,
		room,
		shift: tableOption(options, 'shift'),
		held: options?.held == null ? '' : String(options.held),
	});
}
function emptyLayout() {
	return {
		boxes: new Map(),
		edges: [],
		groups: new Map(),
		width: 0,
		height: 0,
	};
}
/**
 * A table option, or null: a Map, or a plain object keyed by node id.
 * @param {object} [options] - Layout options.
 * @param {string} key - `ranks` or `groupOf`.
 * @returns {Map|object|null} The table.
 */
function tableOption(options, key) {
	const value = options == null ? null : options[key];
	if (value == null || typeof value !== 'object') {
		return null;
	}
	return value;
}
function tableValue(table, id) {
	if (typeof table.get === 'function') {
		return table.get(id);
	}
	if (Object.hasOwn(table, id)) {
		return table[id];
	}
	return undefined;
}
/**
 * Fixed ranks compressed to 0..k-1, so a rank no node holds opens no band.
 * A missing or non-finite rank is 0.
 * @param {string[]} ids - Node ids.
 * @param {Map|object} table - Rank per id.
 * @returns {Map<string, number>} Dense rank per id.
 */
function denseRanks(ids, table) {
	const given = new Map();
	const values = [];
	const seen = new Set();
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		const raw = Number(tableValue(table, ids[index]));
		const rank = Number.isFinite(raw) ? raw : 0;
		given.set(ids[index], rank);
		if (seen.has(rank) === false) {
			seen.add(rank);
			values.push(rank);
		}
	}
	values.sort(compareNumber);
	const denseOf = new Map();
	const valueCount = values.length;
	for (let index = 0; index < valueCount; index += 1) {
		denseOf.set(values[index], index);
	}
	const rankOf = new Map();
	for (let index = 0; index < count; index += 1) {
		rankOf.set(ids[index], denseOf.get(given.get(ids[index])));
	}
	return rankOf;
}
/**
 * Under fixed ranks, an edge that runs up a rank is laid out as the edge
 * down, with the same id, and an edge inside one rank is a peer. Without
 * fixed ranks every edge is laid out as given.
 * @param {object[]} edges - Graph edges.
 * @param {Map<string, number>} rankOf - Rank per id.
 * @param {boolean} fixed - Whether the ranks were given.
 * @returns {{edges: object[], reversed: Set<number>, peers: Set<number>}} Layout edges, in input order.
 */
function orientEdges(edges, rankOf, fixed) {
	const reversed = new Set();
	const peers = new Set();
	if (fixed === false) {
		return {
			edges,
			reversed,
			peers,
		};
	}
	const count = edges.length;
	const laid = new Array(count);
	for (let index = 0; index < count; index += 1) {
		const edge = edges[index];
		const fromRank = rankOf.get(endpointId(edge, 'from'));
		const toRank = rankOf.get(endpointId(edge, 'to'));
		laid[index] = edge;
		if (fromRank === undefined || toRank === undefined || fromRank < toRank) {
			continue;
		}
		if (fromRank === toRank) {
			peers.add(index);
			continue;
		}
		reversed.add(index);
		laid[index] = {
			...edge,
			id: edgeId(edge),
			from: endpointId(edge, 'to'),
			to: endpointId(edge, 'from'),
		};
	}
	return {
		edges: laid,
		reversed,
		peers,
	};
}
/*
 * A peer pulls its partner along the band in both sweeps and in the pull,
 * so the two tend to land side by side.
 */
function linkPeers(adjacent, edges, peers) {
	const indexes = Array.from(peers);
	const count = indexes.length;
	for (let index = 0; index < count; index += 1) {
		const edge = edges[indexes[index]];
		const fromId = endpointId(edge, 'from');
		const toId = endpointId(edge, 'to');
		pushMap(adjacent.predecessors, toId, fromId);
		pushMap(adjacent.predecessors, fromId, toId);
		pushMap(adjacent.successors, fromId, toId);
		pushMap(adjacent.successors, toId, fromId);
		pushMap(adjacent.both, toId, fromId);
		pushMap(adjacent.both, fromId, toId);
	}
}
function groupKey(groupOf, id) {
	const value = tableValue(groupOf, id);
	if (value == null) {
		return '';
	}
	return String(value);
}
/**
 * One unit per group, and one per card or span point outside every group.
 * A span point belongs to a group only when both ends of its edge do.
 * @param {object[][]} bands - Ids and span points per rank.
 * @param {Map|object} groupOf - Group id per node id.
 * @param {{index:number, points:object[]}[]} spans - Long-edge points.
 * @param {object[]} edges - Layout edges.
 * @returns {{unitOf: Map, units: object[]}} The unit of every band entry, and the units in first-seen order.
 */
function groupUnits(bands, groupOf, spans, edges) {
	const spanGroup = new Map();
	const spanCount = spans.length;
	for (let index = 0; index < spanCount; index += 1) {
		const edge = edges[spans[index].index];
		const fromGroup = groupKey(groupOf, endpointId(edge, 'from'));
		if (fromGroup === '' || fromGroup !== groupKey(groupOf, endpointId(edge, 'to'))) {
			continue;
		}
		const points = spans[index].points;
		const pointCount = points.length;
		for (let cursor = 0; cursor < pointCount; cursor += 1) {
			spanGroup.set(points[cursor], fromGroup);
		}
	}
	const unitOf = new Map();
	const units = [];
	const byGroup = new Map();
	const bandCount = bands.length;
	for (let rank = 0; rank < bandCount; rank += 1) {
		const band = bands[rank];
		const count = band.length;
		for (let index = 0; index < count; index += 1) {
			const entry = band[index];
			const group = typeof entry === 'string' ? groupKey(groupOf, entry) : spanGroup.get(entry) || '';
			let unit = group === '' ? null : byGroup.get(group);
			if (unit == null) {
				unit = {
					group,
					weight: 0,
					seen: 0,
					first: units.length,
				};
				units.push(unit);
				if (group !== '') {
					byGroup.set(group, unit);
				}
			}
			unitOf.set(entry, unit);
		}
	}
	return {
		unitOf,
		units,
	};
}
/*
 * A unit's weight is the mean place of its members across their bands, each
 * place a share of its band, so groups keep the order the sweeps found.
 */
function weighUnits(bands, grouping) {
	const units = grouping.units;
	const unitCount = units.length;
	for (let index = 0; index < unitCount; index += 1) {
		units[index].weight = 0;
		units[index].seen = 0;
	}
	const bandCount = bands.length;
	for (let rank = 0; rank < bandCount; rank += 1) {
		const band = bands[rank];
		const count = band.length;
		for (let index = 0; index < count; index += 1) {
			const unit = grouping.unitOf.get(band[index]);
			unit.weight += (index + 0.5) / count;
			unit.seen += 1;
		}
	}
	for (let index = 0; index < unitCount; index += 1) {
		if (units[index].seen > 0) {
			units[index].weight /= units[index].seen;
		}
	}
}
function compareUnits(first, second) {
	if (first.weight < second.weight) {
		return -1;
	}
	if (first.weight > second.weight) {
		return 1;
	}
	return first.first - second.first;
}
function compareUnitRows(first, second) {
	const byUnit = compareUnits(first.unit, second.unit);
	if (byUnit !== 0) {
		return byUnit;
	}
	return first.index - second.index;
}
/**
 * Sort each band by unit, so a group's members sit together and every band
 * lists the groups in one order.
 * @param {object[][]} bands - Ids and span points per rank. Reordered.
 * @param {Map} unitOf - Unit per band entry.
 * @param {Map} indexOf - Band index per entry. Rewritten.
 * @returns {void}
 */
function orderBandsByUnit(bands, unitOf, indexOf) {
	const bandCount = bands.length;
	for (let rank = 0; rank < bandCount; rank += 1) {
		const band = bands[rank];
		const count = band.length;
		const rows = new Array(count);
		for (let index = 0; index < count; index += 1) {
			rows[index] = {
				entry: band[index],
				unit: unitOf.get(band[index]),
				index,
			};
		}
		rows.sort(compareUnitRows);
		for (let index = 0; index < count; index += 1) {
			band[index] = rows[index].entry;
		}
		writeBandIndex(band, indexOf);
	}
}
function lengthOption(options, key, fallback) {
	const value = options == null ? undefined : options[key];
	if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
		return value;
	}
	return fallback;
}
/*
 * The header strip sits at the box's top. Drawn down, that is the rank
 * axis, so it widens the gap before the group's first band. Drawn right,
 * it is the order axis, so it opens the group's stretch.
 */
function groupRoom(options, right) {
	const pad = lengthOption(options, 'groupPad', DEFAULT_GROUP_PAD);
	const header = lengthOption(options, 'groupHeader', DEFAULT_GROUP_HEADER);
	if (right) {
		return {
			orderStart: pad + header,
			orderEnd: pad,
			rankStart: pad,
			rankEnd: pad,
		};
	}
	return {
		orderStart: pad,
		orderEnd: pad,
		rankStart: pad + header,
		rankEnd: pad,
	};
}
/**
 * The members of each group per rank, in band order.
 * @param {object[][]} bands - Ids and span points per rank.
 * @param {Map} unitOf - Unit per band entry.
 * @returns {{rowsOf: Map, rankOf: Map}} Rank-to-entries per group unit, and the rank of every entry.
 */
function unitRows(bands, unitOf) {
	const rowsOf = new Map();
	const rankOf = new Map();
	const bandCount = bands.length;
	for (let rank = 0; rank < bandCount; rank += 1) {
		const band = bands[rank];
		const count = band.length;
		for (let index = 0; index < count; index += 1) {
			const entry = band[index];
			const unit = unitOf.get(entry);
			rankOf.set(entry, rank);
			if (unit.group === '') {
				continue;
			}
			let rows = rowsOf.get(unit);
			if (rows == null) {
				rows = new Map();
				rowsOf.set(unit, rows);
			}
			pushMap(rows, rank, entry);
		}
	}
	return {
		rowsOf,
		rankOf,
	};
}
function rowExtent(entries, orderExtentOf, spacing) {
	let extent = 0;
	const count = entries.length;
	for (let index = 0; index < count; index += 1) {
		extent += orderExtentOf.get(entries[index]);
		if (index > 0) {
			extent += pairGap(spacing, entries[index - 1], entries[index]);
		}
	}
	return extent;
}
/*
 * The gaps of one band. Two cards that a labelled peer joins keep the peer
 * gap, so the label sits on a run of line between them when they end up side
 * by side; every other pair keeps the order gap.
 */
function bandSpacing(peers, edges, orderGap, peerGap) {
	const wide = new Set();
	if (peerGap > orderGap) {
		const indexes = Array.from(peers);
		const count = indexes.length;
		for (let index = 0; index < count; index += 1) {
			const edge = edges[indexes[index]];
			if (String(edge?.label ?? '').trim() === '') {
				continue;
			}
			const fromId = endpointId(edge, 'from');
			const toId = endpointId(edge, 'to');
			wide.add(`${fromId}\n${toId}`);
			wide.add(`${toId}\n${fromId}`);
		}
	}
	return {
		orderGap,
		peerGap,
		wide,
	};
}
// The gap between two neighbours of a band. A span point is never a card, so it keeps the order gap.
function pairGap(spacing, first, second) {
	if (typeof first === 'string' && typeof second === 'string' && spacing.wide.has(`${first}\n${second}`)) {
		return spacing.peerGap;
	}
	return spacing.orderGap;
}
function placeLoose(entry, rank, orderPos, orderExtentOf, orderGap, cursor) {
	const wanted = orderPos.get(entry);
	const at = wanted > cursor[rank] ? wanted : cursor[rank];
	orderPos.set(entry, at);
	cursor[rank] = at + orderExtentOf.get(entry) + orderGap;
}
/*
 * The group's stretch is as wide as its widest rank plus its room, centred
 * on where its members wanted to be, and pushed past every rank it spans.
 * Each rank of members is centred in that stretch.
 */
function placeGroup(rows, orderPos, orderExtentOf, spacing, cursor, room) {
	const ranks = Array.from(rows.keys());
	ranks.sort(compareNumber);
	const rankCount = ranks.length;
	const firstRank = ranks[0];
	const lastRank = ranks[rankCount - 1];
	let inner = 0;
	let centreSum = 0;
	let memberCount = 0;
	for (let index = 0; index < rankCount; index += 1) {
		const entries = rows.get(ranks[index]);
		const extent = rowExtent(entries, orderExtentOf, spacing);
		if (extent > inner) {
			inner = extent;
		}
		const count = entries.length;
		for (let cursorIndex = 0; cursorIndex < count; cursorIndex += 1) {
			centreSum += orderPos.get(entries[cursorIndex]) + (orderExtentOf.get(entries[cursorIndex]) / 2);
			memberCount += 1;
		}
	}
	const width = room.orderStart + inner + room.orderEnd;
	let at = (centreSum / memberCount) - (width / 2);
	for (let rank = firstRank; rank <= lastRank; rank += 1) {
		if (cursor[rank] > at) {
			at = cursor[rank];
		}
	}
	for (let index = 0; index < rankCount; index += 1) {
		const entries = rows.get(ranks[index]);
		let place = at + room.orderStart + ((inner - rowExtent(entries, orderExtentOf, spacing)) / 2);
		const count = entries.length;
		for (let cursorIndex = 0; cursorIndex < count; cursorIndex += 1) {
			if (cursorIndex > 0) {
				place += pairGap(spacing, entries[cursorIndex - 1], entries[cursorIndex]);
			}
			orderPos.set(entries[cursorIndex], place);
			place += orderExtentOf.get(entries[cursorIndex]);
		}
	}
	for (let rank = firstRank; rank <= lastRank; rank += 1) {
		cursor[rank] = at + width + spacing.orderGap;
	}
	return {
		start: at,
		end: at + width,
		firstRank,
		lastRank,
	};
}
/**
 * Place every unit left to right in weight order. Each rank keeps a cursor
 * past the last thing placed on it, and a group's stretch moves past the
 * cursor of every rank it spans, so a group shares no stretch of any of its
 * ranks with anything else. The plane then starts at 0.
 * @param {{unitOf: Map, units: object[]}} grouping - Units from groupUnits.
 * @param {object[][]} bands - Ids and span points per rank.
 * @param {Map} orderPos - Wanted order per entry. Rewritten.
 * @param {Map} orderExtentOf - Extent along the order axis.
 * @param {{orderGap: number, peerGap: number, wide: Set<string>}} spacing - Gaps between neighbours (bandSpacing).
 * @param {object} room - Room round the members.
 * @returns {Map<string, {start:number, end:number, firstRank:number, lastRank:number}>} Stretch per group id.
 */
function placeUnits(grouping, bands, orderPos, orderExtentOf, spacing, room) {
	const layout = unitRows(bands, grouping.unitOf);
	const sorted = grouping.units.slice();
	sorted.sort(compareUnits);
	const cursor = new Array(bands.length).fill(0);
	const loose = new Map();
	const entries = Array.from(layout.rankOf.keys());
	const entryCount = entries.length;
	for (let index = 0; index < entryCount; index += 1) {
		const unit = grouping.unitOf.get(entries[index]);
		if (unit.group === '') {
			loose.set(unit, entries[index]);
		}
	}
	const intervals = new Map();
	const unitCount = sorted.length;
	for (let index = 0; index < unitCount; index += 1) {
		const unit = sorted[index];
		if (unit.group === '') {
			const entry = loose.get(unit);
			placeLoose(entry, layout.rankOf.get(entry), orderPos, orderExtentOf, spacing.orderGap, cursor);
			continue;
		}
		intervals.set(unit.group, placeGroup(layout.rowsOf.get(unit), orderPos, orderExtentOf, spacing, cursor, room));
	}
	shiftUnits(entries, orderPos, intervals);
	return intervals;
}
function shiftUnits(entries, orderPos, intervals) {
	let least = Infinity;
	const entryCount = entries.length;
	for (let index = 0; index < entryCount; index += 1) {
		const at = orderPos.get(entries[index]);
		if (at < least) {
			least = at;
		}
	}
	const stretches = Array.from(intervals.values());
	const stretchCount = stretches.length;
	for (let index = 0; index < stretchCount; index += 1) {
		if (stretches[index].start < least) {
			least = stretches[index].start;
		}
	}
	if (least === 0 || Number.isFinite(least) === false) {
		return;
	}
	for (let index = 0; index < entryCount; index += 1) {
		orderPos.set(entries[index], orderPos.get(entries[index]) - least);
	}
	for (let index = 0; index < stretchCount; index += 1) {
		stretches[index].start -= least;
		stretches[index].end -= least;
	}
}
/*
 * Band starts with room for the groups: the gap before a band a group opens
 * on grows by the group's start room, and the gap after a band a group ends
 * on by its end room. A group that opens on the first band leads the plane.
 */
function groupedStarts(bands, rankExtentOf, rankGap, intervals, room) {
	const count = bands.length;
	const opens = new Array(count).fill(false);
	const closes = new Array(count).fill(false);
	const stretches = Array.from(intervals.values());
	const stretchCount = stretches.length;
	for (let index = 0; index < stretchCount; index += 1) {
		opens[stretches[index].firstRank] = true;
		closes[stretches[index].lastRank] = true;
	}
	const starts = new Array(count);
	let cursor = opens[0] ? room.rankStart : 0;
	for (let rank = 0; rank < count; rank += 1) {
		starts[rank] = cursor;
		cursor += rankDepth(bands[rank], rankExtentOf);
		if (rank < count - 1) {
			cursor += rankGap;
			if (closes[rank]) {
				cursor += room.rankEnd;
			}
			if (opens[rank + 1]) {
				cursor += room.rankStart;
			}
		}
	}
	return starts;
}
function groupBoxes(intervals, starts, depths, room) {
	const boxes = new Map();
	const keys = Array.from(intervals.keys());
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		const stretch = intervals.get(keys[index]);
		const rank = starts[stretch.firstRank] - room.rankStart;
		const rankEnd = starts[stretch.lastRank] + depths[stretch.lastRank] + room.rankEnd;
		boxes.set(keys[index], {
			order: stretch.start,
			rank,
			orderExtent: stretch.end - stretch.start,
			rankExtent: rankEnd - rank,
		});
	}
	return boxes;
}
function cardCentre(orderPos, orderExtentOf, id) {
	return orderPos.get(id) + (orderExtentOf.get(id) / 2);
}
/**
 * Whether each peer's ends are side by side: no card of their band has its
 * centre between theirs.
 * @param {Set<number>} peers - Peer edge indexes.
 * @param {object[]} edges - Layout edges.
 * @param {object[][]} bands - Ids and span points per rank.
 * @param {Map<string, number>} rankOf - Rank per id.
 * @param {Map} orderPos - Order per entry.
 * @param {Map} orderExtentOf - Extent along the order axis.
 * @returns {Map<number, boolean>} Side by side, per peer edge index.
 */
function sidePeers(peers, edges, bands, rankOf, orderPos, orderExtentOf) {
	const sides = new Map();
	const indexes = Array.from(peers);
	const count = indexes.length;
	for (let index = 0; index < count; index += 1) {
		const edge = edges[indexes[index]];
		const fromId = endpointId(edge, 'from');
		const toId = endpointId(edge, 'to');
		const fromCentre = cardCentre(orderPos, orderExtentOf, fromId);
		const toCentre = cardCentre(orderPos, orderExtentOf, toId);
		const low = fromCentre < toCentre ? fromCentre : toCentre;
		const high = fromCentre < toCentre ? toCentre : fromCentre;
		const band = bands[rankOf.get(fromId)] || EMPTY;
		let between = false;
		const entryCount = band.length;
		for (let cursor = 0; cursor < entryCount; cursor += 1) {
			const entry = band[cursor];
			if (typeof entry !== 'string' || entry === fromId || entry === toId) {
				continue;
			}
			const centre = cardCentre(orderPos, orderExtentOf, entry);
			if (centre > low && centre < high) {
				between = true;
				break;
			}
		}
		sides.set(indexes[index], between === false);
	}
	return sides;
}
/* A peer arc over the first band needs half a gap above it, as a lane does. */
function peerLead(peerSides, edges, rankOf, rankGap) {
	const indexes = Array.from(peerSides.keys());
	const count = indexes.length;
	for (let index = 0; index < count; index += 1) {
		if (peerSides.get(indexes[index]) === true) {
			continue;
		}
		if (rankOf.get(endpointId(edges[indexes[index]], 'from')) === 0) {
			return rankGap / 2;
		}
	}
	return 0;
}
function nodeArray(graph) {
	if (graph == null || Array.isArray(graph.nodes) === false) {
		return EMPTY;
	}
	return graph.nodes;
}
function edgeArray(graph) {
	if (graph == null || Array.isArray(graph.edges) === false) {
		return EMPTY;
	}
	return graph.edges;
}
function nodeId(record) {
	if (record == null || record.id == null) {
		return '';
	}
	return String(record.id);
}
function edgeId(edge) {
	if (edge == null) {
		return '';
	}
	if (edge.id != null && String(edge.id) !== '') {
		return String(edge.id);
	}
	const fromId = edge.from == null ? '' : String(edge.from);
	const toId = edge.to == null ? '' : String(edge.to);
	if (fromId === '' || toId === '') {
		return '';
	}
	return `${fromId}->${toId}`;
}
function endpointId(edge, field) {
	const value = edge == null ? null : edge[field];
	if (value == null) {
		return '';
	}
	return String(value);
}
function graphIds(nodes) {
	const ids = [];
	const seen = new Set();
	const count = nodes.length;
	for (let index = 0; index < count; index += 1) {
		const id = nodeId(nodes[index]);
		if (id === '' || seen.has(id)) {
			continue;
		}
		seen.add(id);
		ids.push(id);
	}
	return ids;
}
/**
 * Copy every own enumerable field of `source` onto `target`, except the keys in `skip`.
 * @param {object} target - Receives the copied fields.
 * @param {object} source - The record to copy from.
 * @param {Set<string>} skip - Keys that are not copied.
 * @returns {object} `target`.
 */
function copyFieldsInto(target, source, skip) {
	const keys = Object.keys(source);
	const keyCount = keys.length;
	for (let index = 0; index < keyCount; index += 1) {
		const key = keys[index];
		if (skip.has(key) === false) {
			target[key] = source[key];
		}
	}
	return target;
}
function takeNode(nodes, seen, record) {
	const id = nodeId(record);
	if (id === '' || seen.has(id)) {
		return;
	}
	seen.add(id);
	const copy = copyFieldsInto({}, record, NODE_SKIP_FIELDS);
	copy.id = id;
	nodes.push(copy);
}
function pushEdge(edges, seen, edge) {
	const id = edgeId(edge);
	if (id === '' || seen.has(id) || edge.from === edge.to) {
		return;
	}
	seen.add(id);
	const record = {
		id,
		from: String(edge.from),
		to: String(edge.to),
		relation: edge.relation == null ? '' : String(edge.relation),
		label: edge.label == null ? '' : String(edge.label),
	};
	edges.push(copyFieldsInto(record, edge, EDGE_NORMAL_FIELDS));
}
function pushKnownEdge(edges, seen, edge, ids) {
	if (edge == null) {
		return;
	}
	const fromId = edge.from == null ? '' : String(edge.from);
	const toId = edge.to == null ? '' : String(edge.to);
	if (ids.has(fromId) === false || ids.has(toId) === false) {
		return;
	}
	pushEdge(edges, seen, {
		...edge,
		from: fromId,
		to: toId,
	});
}
function linkChild(fromId, toId, edges, seen) {
	if (fromId === '' || toId === '') {
		return;
	}
	pushEdge(edges, seen, {
		from: fromId,
		to: toId,
		relation: 'reports',
		label: '',
	});
}
function pushChildren(stack, record, fromId) {
	const kids = Array.isArray(record.children) ? record.children : EMPTY;
	const count = kids.length;
	for (let index = count - 1; index >= 0; index -= 1) {
		stack.push({
			record: kids[index],
			fromId,
		});
	}
}
function visitItem(frame, walkedObjects, nodes, seen, edges, edgeSeen, stack) {
	if (frame == null) {
		return;
	}
	const record = frame.record;
	if (record == null || typeof record !== 'object') {
		return;
	}
	const id = nodeId(record);
	if (walkedObjects.has(record)) {
		linkChild(frame.fromId, id, edges, edgeSeen);
		return;
	}
	walkedObjects.add(record);
	if (id !== '' && seen.has(id)) {
		linkChild(frame.fromId, id, edges, edgeSeen);
		return;
	}
	if (id !== '') {
		takeNode(nodes, seen, record);
		linkChild(frame.fromId, id, edges, edgeSeen);
	}
	const nextFrom = id === '' ? frame.fromId : id;
	pushChildren(stack, record, nextFrom);
}
function outgoingIndexes(ids, edges) {
	const lists = new Map();
	const incoming = new Set();
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		lists.set(ids[index], []);
	}
	const edgeCount = edges.length;
	for (let index = 0; index < edgeCount; index += 1) {
		const fromId = edges[index].from == null ? '' : String(edges[index].from);
		const toId = edges[index].to == null ? '' : String(edges[index].to);
		const list = lists.get(fromId);
		if (list == null || lists.has(toId) === false) {
			continue;
		}
		list.push(index);
		incoming.add(toId);
	}
	return {
		lists,
		incoming,
	};
}
function componentStarts(ids, incoming) {
	const starts = [];
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		if (incoming.has(ids[index]) === false) {
			starts.push(ids[index]);
		}
	}
	for (let index = 0; index < count; index += 1) {
		if (incoming.has(ids[index])) {
			starts.push(ids[index]);
		}
	}
	return starts;
}
function paintComponent(startId, lists, edges, color, found) {
	const stack = [
		{
			id: startId,
			next: 0,
		},
	];
	color.set(startId, ON_STACK);
	while (stack.length > 0) {
		const frame = stack[stack.length - 1];
		const outs = lists.get(frame.id) || EMPTY;
		if (frame.next < outs.length) {
			const edge = edges[outs[frame.next]];
			frame.next += 1;
			const target = edge.to == null ? '' : String(edge.to);
			if (lists.has(target) === false) {
				continue;
			}
			const shade = color.get(target) || UNSEEN;
			if (shade === ON_STACK) {
				found.push(edge);
			} else if (shade === UNSEEN) {
				color.set(target, ON_STACK);
				stack.push({
					id: target,
					next: 0,
				});
			}
		} else {
			color.set(frame.id, FINISHED);
			stack.pop();
		}
	}
}
function edgeSkipped(skip, id) {
	if (skip == null || typeof skip.has !== 'function') {
		return false;
	}
	return skip.has(id);
}
function asIdSet(value) {
	const set = new Set();
	let list = EMPTY;
	if (value instanceof Set) {
		list = Array.from(value);
	} else if (Array.isArray(value)) {
		list = value;
	}
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		set.add(String(list[index]));
	}
	return set;
}
function focusKeyOf(options) {
	if (options == null || options.focus == null || options.focus === '') {
		return '';
	}
	return String(options.focus);
}
function hopCount(options) {
	if (options == null || typeof options.hops !== 'number' || Number.isFinite(options.hops) === false) {
		return 1;
	}
	if (options.hops < 0) {
		return 0;
	}
	return options.hops;
}
function reachableIds(ids, edges, folded, backIds) {
	const outgoing = new Map();
	const incoming = new Set();
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		outgoing.set(ids[index], []);
	}
	const edgeCount = edges.length;
	for (let index = 0; index < edgeCount; index += 1) {
		const fromId = edges[index].from == null ? '' : String(edges[index].from);
		const toId = edges[index].to == null ? '' : String(edges[index].to);
		const list = outgoing.get(fromId);
		if (list == null || outgoing.has(toId) === false) {
			continue;
		}
		list.push(toId);
		// A back edge still leads on, but it does not take a root's place.
		if (backIds.has(edgeId(edges[index])) === false) {
			incoming.add(toId);
		}
	}
	const shown = new Set();
	const stack = [];
	for (let index = 0; index < count; index += 1) {
		if (incoming.has(ids[index]) === false) {
			stack.push(ids[index]);
		}
	}
	while (stack.length > 0) {
		const id = stack.pop();
		if (shown.has(id)) {
			continue;
		}
		shown.add(id);
		if (folded.has(id)) {
			continue;
		}
		const next = outgoing.get(id) || EMPTY;
		const nextCount = next.length;
		for (let index = 0; index < nextCount; index += 1) {
			if (outgoing.has(next[index])) {
				stack.push(next[index]);
			}
		}
	}
	return shown;
}
/**
 * Each id's neighbours in either direction. An edge with an end outside
 * `ids` is skipped, and so is a self edge.
 * @param {string[]} ids - Node ids.
 * @param {object[]} edges - Records with `from` and `to`.
 * @returns {Map<string, string[]>} Neighbour ids by id, one entry per edge end.
 */
export function undirectedLists(ids, edges) {
	const lists = new Map();
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		lists.set(ids[index], []);
	}
	const edgeCount = edges.length;
	for (let index = 0; index < edgeCount; index += 1) {
		const fromId = edges[index].from == null ? '' : String(edges[index].from);
		const toId = edges[index].to == null ? '' : String(edges[index].to);
		if (lists.has(fromId) === false || lists.has(toId) === false || fromId === toId) {
			continue;
		}
		lists.get(fromId).push(toId);
		lists.get(toId).push(fromId);
	}
	return lists;
}
function focusWindow(ids, edges, focusKey, hops, reached) {
	const neighbours = undirectedLists(ids, edges);
	const distance = new Map();
	const queue = [];
	if (neighbours.has(focusKey)) {
		distance.set(focusKey, 0);
		queue.push(focusKey);
	}
	let head = 0;
	while (head < queue.length) {
		const id = queue[head];
		head += 1;
		const step = distance.get(id);
		if (step >= hops) {
			continue;
		}
		const next = neighbours.get(id) || EMPTY;
		const nextCount = next.length;
		for (let index = 0; index < nextCount; index += 1) {
			const other = next[index];
			if (distance.has(other)) {
				continue;
			}
			distance.set(other, step + 1);
			queue.push(other);
		}
	}
	const shown = new Set();
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		const id = ids[index];
		if (reached.has(id) && distance.has(id)) {
			shown.add(id);
		}
	}
	return shown;
}
/*
 * Each pass adds the targets of every shown, opened, unfolded node that a
 * root reaches. A pass that adds nothing ends it; there are never more
 * passes than nodes.
 */
function openFrontier(shown, edges, opened, folded, reached, limit) {
	if (opened.size === 0) {
		return;
	}
	const edgeCount = edges.length;
	for (let pass = 0; pass < limit; pass += 1) {
		let grew = false;
		for (let index = 0; index < edgeCount; index += 1) {
			const fromId = endpointId(edges[index], 'from');
			const toId = endpointId(edges[index], 'to');
			if (shown.has(toId) || opened.has(fromId) === false || folded.has(fromId) || shown.has(fromId) === false) {
				continue;
			}
			if (reached.has(toId)) {
				shown.add(toId);
				grew = true;
			}
		}
		if (grew === false) {
			return;
		}
	}
}
function filterNodes(nodes, shown) {
	const kept = [];
	const count = nodes.length;
	for (let index = 0; index < count; index += 1) {
		if (shown.has(nodeId(nodes[index]))) {
			kept.push(nodes[index]);
		}
	}
	return kept;
}
function filterEdges(edges, shown) {
	const kept = [];
	const count = edges.length;
	for (let index = 0; index < count; index += 1) {
		const edge = edges[index];
		const fromId = edge.from == null ? '' : String(edge.from);
		const toId = edge.to == null ? '' : String(edge.to);
		if (shown.has(fromId) && shown.has(toId)) {
			kept.push(edge);
		}
	}
	return kept;
}
function backIdSet(graph) {
	const found = backEdges(graph);
	const set = new Set();
	const count = found.length;
	for (let index = 0; index < count; index += 1) {
		set.add(edgeId(found[index]));
	}
	return set;
}
function directionRight(options) {
	return options != null && options.direction === 'right';
}
function gapOf(options, key) {
	return lengthOption(options, key, DEFAULT_GAP);
}
function readSize(sizes, id) {
	let measured = null;
	if (sizes != null && typeof sizes.get === 'function') {
		measured = sizes.get(id);
	} else if (sizes != null) {
		measured = sizes[id];
	}
	const width = measured != null && measured.width > 0 ? measured.width : DEFAULT_WIDTH;
	const height = measured != null && measured.height > 0 ? measured.height : DEFAULT_HEIGHT;
	return {
		width,
		height,
	};
}
function extentMaps(ids, sizes, right) {
	const orderExtentOf = new Map();
	const rankExtentOf = new Map();
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		const id = ids[index];
		const measured = readSize(sizes, id);
		if (right) {
			orderExtentOf.set(id, measured.height);
			rankExtentOf.set(id, measured.width);
		} else {
			orderExtentOf.set(id, measured.width);
			rankExtentOf.set(id, measured.height);
		}
	}
	return {
		orderExtentOf,
		rankExtentOf,
	};
}
function ownerForest(ids, edges, backIds) {
	const ownerOf = new Map();
	const childrenOf = new Map();
	const idCount = ids.length;
	for (let index = 0; index < idCount; index += 1) {
		childrenOf.set(ids[index], []);
	}
	const edgeCount = edges.length;
	for (let index = 0; index < edgeCount; index += 1) {
		const fromId = edges[index].from == null ? '' : String(edges[index].from);
		const toId = edges[index].to == null ? '' : String(edges[index].to);
		if (backIds.has(edgeId(edges[index])) || ownerOf.has(toId)) {
			continue;
		}
		if (childrenOf.has(fromId) === false || childrenOf.has(toId) === false) {
			continue;
		}
		ownerOf.set(toId, fromId);
	}
	const incoming = new Set();
	for (let index = 0; index < edgeCount; index += 1) {
		const fromId = edges[index].from == null ? '' : String(edges[index].from);
		const toId = edges[index].to == null ? '' : String(edges[index].to);
		if (ownerOf.get(toId) !== fromId) {
			continue;
		}
		childrenOf.get(fromId).push(toId);
		incoming.add(toId);
	}
	const roots = [];
	for (let index = 0; index < idCount; index += 1) {
		if (incoming.has(ids[index]) === false) {
			roots.push(ids[index]);
		}
	}
	return {
		childrenOf,
		roots,
	};
}
function measureForest(roots, childrenOf, orderExtentOf, orderGap) {
	const subtreeExtent = new Map();
	const stack = [];
	const rootCount = roots.length;
	for (let index = rootCount - 1; index >= 0; index -= 1) {
		stack.push({
			id: roots[index],
			entered: false,
		});
	}
	while (stack.length > 0) {
		const frame = stack[stack.length - 1];
		const kids = childrenOf.get(frame.id) || EMPTY;
		if (frame.entered) {
			stack.pop();
			finishSubtree(frame.id, kids, subtreeExtent, orderExtentOf, orderGap);
		} else {
			frame.entered = true;
			const kidCount = kids.length;
			for (let index = kidCount - 1; index >= 0; index -= 1) {
				stack.push({
					id: kids[index],
					entered: false,
				});
			}
		}
	}
	return subtreeExtent;
}
function finishSubtree(id, kids, subtreeExtent, orderExtentOf, orderGap) {
	let span = 0;
	const kidCount = kids.length;
	for (let index = 0; index < kidCount; index += 1) {
		span += subtreeExtent.get(kids[index]);
	}
	if (kidCount > 1) {
		span += orderGap * (kidCount - 1);
	}
	const own = orderExtentOf.get(id);
	subtreeExtent.set(id, span > own ? span : own);
}
function placeForest(roots, childrenOf, orderExtentOf, subtreeExtent, orderGap) {
	const orderPos = new Map();
	const depthOf = new Map();
	const stack = [];
	let cursor = 0;
	const rootCount = roots.length;
	for (let index = 0; index < rootCount; index += 1) {
		stack.push({
			id: roots[index],
			slot: cursor,
			depth: 0,
		});
		cursor += subtreeExtent.get(roots[index]) + orderGap;
	}
	while (stack.length > 0) {
		const frame = stack.pop();
		placeFrame(frame, childrenOf, orderExtentOf, subtreeExtent, orderGap, orderPos, depthOf, stack);
	}
	return {
		orderPos,
		depthOf,
	};
}
function placeFrame(frame, childrenOf, orderExtentOf, subtreeExtent, orderGap, orderPos, depthOf, stack) {
	const own = orderExtentOf.get(frame.id);
	const subtree = subtreeExtent.get(frame.id);
	const kids = childrenOf.get(frame.id) || EMPTY;
	const kidCount = kids.length;
	orderPos.set(frame.id, frame.slot + ((subtree - own) / 2));
	depthOf.set(frame.id, frame.depth);
	if (kidCount === 0) {
		return;
	}
	let span = 0;
	for (let index = 0; index < kidCount; index += 1) {
		span += subtreeExtent.get(kids[index]);
	}
	if (kidCount > 1) {
		span += orderGap * (kidCount - 1);
	}
	let childSlot = frame.slot + ((subtree - span) / 2);
	const childFrames = new Array(kidCount);
	for (let index = 0; index < kidCount; index += 1) {
		const childSpan = subtreeExtent.get(kids[index]);
		childFrames[index] = {
			id: kids[index],
			slot: childSlot,
			depth: frame.depth + 1,
		};
		childSlot += childSpan + orderGap;
	}
	for (let index = kidCount - 1; index >= 0; index -= 1) {
		stack.push(childFrames[index]);
	}
}
function depthsToBands(ids, depthOf) {
	let maxDepth = 0;
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		const depth = depthOf.get(ids[index]) || 0;
		if (depth > maxDepth) {
			maxDepth = depth;
		}
	}
	const bands = new Array(maxDepth + 1);
	for (let depth = 0; depth <= maxDepth; depth += 1) {
		bands[depth] = [];
	}
	for (let index = 0; index < count; index += 1) {
		const id = ids[index];
		bands[depthOf.get(id) || 0].push(id);
	}
	return bands;
}
function rankMap(ids, ranks) {
	const rankOf = new Map();
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		const rank = ranks.get(ids[index]);
		rankOf.set(ids[index], rank === undefined ? 0 : rank);
	}
	return rankOf;
}
function groupBands(ids, rankOf) {
	let maxRank = 0;
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		const rank = rankOf.get(ids[index]);
		if (rank > maxRank) {
			maxRank = rank;
		}
	}
	const bands = new Array(maxRank + 1);
	for (let rank = 0; rank <= maxRank; rank += 1) {
		bands[rank] = [];
	}
	for (let index = 0; index < count; index += 1) {
		bands[rankOf.get(ids[index])].push(ids[index]);
	}
	return bands;
}
function pushMap(lists, key, value) {
	let list = lists.get(key);
	if (list == null) {
		list = [];
		lists.set(key, list);
	}
	list.push(value);
}
/**
 * Neighbours one rank apart. A long forward edge is chained through the span
 * points, so each step still joins adjacent ranks.
 * @param {object[]} edges - Graph edges.
 * @param {Map<string, number>} rankOf - Rank per node id.
 * @param {Set<string>} backIds - Edge ids that close a cycle.
 * @param {{index:number, points:object[]}[]|null} [spans] - Points for edges that skip a rank.
 * @returns {{predecessors:Map, successors:Map, both:Map}} Ids keyed to the neighbour ids.
 */
function adjacentByRank(edges, rankOf, backIds, spans) {
	const predecessors = new Map();
	const successors = new Map();
	const both = new Map();
	const chainOf = new Map();
	const spanList = spans == null ? EMPTY : spans;
	const spanCount = spanList.length;
	for (let index = 0; index < spanCount; index += 1) {
		chainOf.set(spanList[index].index, spanList[index].points);
	}
	const count = edges.length;
	for (let index = 0; index < count; index += 1) {
		if (backIds.has(edgeId(edges[index]))) {
			continue;
		}
		const fromId = edges[index].from == null ? '' : String(edges[index].from);
		const toId = edges[index].to == null ? '' : String(edges[index].to);
		const fromRank = rankOf.get(fromId);
		const toRank = rankOf.get(toId);
		const chain = chainOf.get(index) || EMPTY;
		if (fromRank === undefined || toRank === undefined) {
			continue;
		}
		if (chain.length === 0 && toRank !== fromRank + 1) {
			continue;
		}
		let previous = fromId;
		const pointCount = chain.length;
		for (let cursor = 0; cursor < pointCount; cursor += 1) {
			linkEnds(predecessors, successors, both, previous, chain[cursor]);
			previous = chain[cursor];
		}
		linkEnds(predecessors, successors, both, previous, toId);
	}
	return {
		predecessors,
		successors,
		both,
	};
}
function linkEnds(predecessors, successors, both, fromId, toId) {
	pushMap(predecessors, toId, fromId);
	pushMap(successors, fromId, toId);
	pushMap(both, toId, fromId);
	pushMap(both, fromId, toId);
}
/**
 * One point per rank a forward edge crosses. Back edges are left out.
 * @param {object[]} edges - Graph edges.
 * @param {Map<string, number>} rankOf - Rank per node id.
 * @param {Set<string>} backIds - Edge ids that close a cycle.
 * @returns {{index:number, points:{rank:number, depth:number}[]}[]} Span records in edge order.
 */
function spanPoints(edges, rankOf, backIds) {
	const spans = [];
	const count = edges.length;
	for (let index = 0; index < count; index += 1) {
		if (backIds.has(edgeId(edges[index]))) {
			continue;
		}
		const fromId = edges[index].from == null ? '' : String(edges[index].from);
		const toId = edges[index].to == null ? '' : String(edges[index].to);
		const fromRank = rankOf.get(fromId);
		const toRank = rankOf.get(toId);
		if (fromRank === undefined || toRank === undefined || toRank <= fromRank + 1) {
			continue;
		}
		const points = [];
		for (let rank = fromRank + 1; rank < toRank; rank += 1) {
			points.push({
				rank,
				depth: 0,
			});
		}
		spans.push({
			index,
			points,
		});
	}
	return spans;
}
/**
 * Append span points to the band of the rank they sit on.
 * @param {object[][]} bands - Node ids per rank. Span points are appended.
 * @param {{points:{rank:number}[]}[]} spans - Long-edge points.
 * @returns {void}
 */
function insertSpanPoints(bands, spans) {
	const count = spans.length;
	for (let index = 0; index < count; index += 1) {
		const points = spans[index].points;
		const pointCount = points.length;
		for (let cursor = 0; cursor < pointCount; cursor += 1) {
			bands[points[cursor].rank].push(points[cursor]);
		}
	}
}
/**
 * A span point takes no card extent. The order gap is its lane.
 * @param {{points:object[]}[]} spans - Long-edge points.
 * @param {Map} orderExtentOf - Extent along the order axis.
 * @param {Map} rankExtentOf - Extent along the rank axis.
 * @returns {void}
 */
function spanExtents(spans, orderExtentOf, rankExtentOf) {
	const count = spans.length;
	for (let index = 0; index < count; index += 1) {
		const points = spans[index].points;
		const pointCount = points.length;
		for (let cursor = 0; cursor < pointCount; cursor += 1) {
			orderExtentOf.set(points[cursor], 0);
			rankExtentOf.set(points[cursor], 0);
		}
	}
}
/**
 * Depth of one rank. Span points add none.
 * @param {object[]} band - Ids and span points in that rank.
 * @param {Map} rankExtentOf - Extent along the rank axis.
 * @returns {number} The largest card extent in the band.
 */
function rankDepth(band, rankExtentOf) {
	let depth = 0;
	const count = band.length;
	for (let index = 0; index < count; index += 1) {
		const extent = rankExtentOf.get(band[index]);
		if (extent > depth) {
			depth = extent;
		}
	}
	return depth;
}
/**
 * Rank depth of every band.
 * @param {object[][]} bands - Ids and span points per rank.
 * @param {Map} rankExtentOf - Extent along the rank axis.
 * @returns {number[]} Depth per rank.
 */
function bandDepths(bands, rankExtentOf) {
	const count = bands.length;
	const depths = new Array(count);
	for (let rank = 0; rank < count; rank += 1) {
		depths[rank] = rankDepth(bands[rank], rankExtentOf);
	}
	return depths;
}
/**
 * Remember how deep the rank is, so the curve can cross it in the lane.
 * @param {{points:{rank:number, depth:number}[]}[]} spans - Long-edge points.
 * @param {number[]} depths - Depth per rank.
 * @returns {void}
 */
function stampSpanDepth(spans, depths) {
	const count = spans.length;
	for (let index = 0; index < count; index += 1) {
		const points = spans[index].points;
		const pointCount = points.length;
		for (let cursor = 0; cursor < pointCount; cursor += 1) {
			const point = points[cursor];
			point.depth = depths[point.rank] || 0;
		}
	}
}
function writeBandIndex(band, indexOf) {
	const count = band.length;
	for (let index = 0; index < count; index += 1) {
		indexOf.set(band[index], index);
	}
}
function writeBandIndexes(bands, indexOf) {
	const count = bands.length;
	for (let rank = 0; rank < count; rank += 1) {
		writeBandIndex(bands[rank], indexOf);
	}
}
function compareWeight(first, second) {
	if (first.weight < second.weight) {
		return -1;
	}
	if (first.weight > second.weight) {
		return 1;
	}
	return first.index - second.index;
}
function bandWeight(id, index, neighbourLists, indexOf) {
	const neighbours = neighbourLists.get(id);
	if (neighbours == null || neighbours.length === 0) {
		return index;
	}
	let sum = 0;
	const neighbourCount = neighbours.length;
	for (let cursor = 0; cursor < neighbourCount; cursor += 1) {
		const at = indexOf.get(neighbours[cursor]);
		sum += at === undefined ? 0 : at;
	}
	return sum / neighbourCount;
}
function orderBand(band, neighbourLists, indexOf) {
	const count = band.length;
	const rows = new Array(count);
	for (let index = 0; index < count; index += 1) {
		const id = band[index];
		rows[index] = {
			id,
			weight: bandWeight(id, index, neighbourLists, indexOf),
			index,
		};
	}
	rows.sort(compareWeight);
	for (let index = 0; index < count; index += 1) {
		band[index] = rows[index].id;
	}
	writeBandIndex(band, indexOf);
}
function sweepBands(bands, neighbourLists, indexOf, step) {
	const count = bands.length;
	if (step > 0) {
		for (let rank = 0; rank < count; rank += 1) {
			orderBand(bands[rank], neighbourLists, indexOf);
		}
		return;
	}
	for (let rank = count - 1; rank >= 0; rank -= 1) {
		orderBand(bands[rank], neighbourLists, indexOf);
	}
}
function packRank(band, orderPos, orderExtentOf, orderGap) {
	const count = band.length;
	let cursor = 0;
	for (let index = 0; index < count; index += 1) {
		const id = band[index];
		orderPos.set(id, cursor);
		cursor += orderExtentOf.get(id);
		if (index < count - 1) {
			cursor += orderGap;
		}
	}
}
function neighbourCenter(neighbours, orderPos, orderExtentOf) {
	if (neighbours == null || neighbours.length === 0) {
		return null;
	}
	let sum = 0;
	let seen = 0;
	const count = neighbours.length;
	for (let index = 0; index < count; index += 1) {
		const id = neighbours[index];
		if (orderPos.has(id) === false) {
			continue;
		}
		sum += orderPos.get(id) + (orderExtentOf.get(id) / 2);
		seen += 1;
	}
	if (seen === 0) {
		return null;
	}
	return sum / seen;
}
function pullRank(band, orderPos, orderExtentOf, neighbourLists) {
	const count = band.length;
	const next = new Map();
	for (let index = 0; index < count; index += 1) {
		const id = band[index];
		const extent = orderExtentOf.get(id);
		const center = orderPos.get(id) + (extent / 2);
		const target = neighbourCenter(neighbourLists.get(id), orderPos, orderExtentOf);
		if (target == null) {
			next.set(id, orderPos.get(id));
			continue;
		}
		const moved = center + (NEIGHBOUR_PULL * (target - center));
		next.set(id, moved - (extent / 2));
	}
	for (let index = 0; index < count; index += 1) {
		const id = band[index];
		orderPos.set(id, next.get(id));
	}
}
function resolveRank(band, orderPos, orderExtentOf, spacing) {
	const count = band.length;
	if (count === 0) {
		return;
	}
	const rows = new Array(count);
	for (let index = 0; index < count; index += 1) {
		const id = band[index];
		rows[index] = {
			id,
			weight: orderPos.get(id),
			index,
		};
	}
	rows.sort(compareWeight);
	let cursor = orderPos.get(rows[0].id);
	for (let index = 0; index < count; index += 1) {
		const id = rows[index].id;
		if (index > 0) {
			cursor += pairGap(spacing, rows[index - 1].id, id);
		}
		const pos = orderPos.get(id);
		const placed = pos < cursor ? cursor : pos;
		orderPos.set(id, placed);
		cursor = placed + orderExtentOf.get(id);
	}
	const shift = orderPos.get(rows[0].id);
	if (shift === 0) {
		return;
	}
	for (let index = 0; index < count; index += 1) {
		const id = rows[index].id;
		orderPos.set(id, orderPos.get(id) - shift);
	}
}
/*
 * A lane into the first band needs room in front of it. A lane runs less than
 * half a gap from its band (gapOffset), so the lead is half a gap: the route
 * stays off the card, every coordinate stays positive, and no empty band
 * opens above the chart.
 */
function leadForRoutes(edges, indexOf, backIds, kind, rankGap) {
	const count = edges.length;
	for (let index = 0; index < count; index += 1) {
		const edge = edges[index];
		const toIndex = indexOf.get(endpointId(edge, 'to'));
		if (toIndex !== 0) {
			continue;
		}
		if (kind === 'curve') {
			if (backIds.has(edgeId(edge))) {
				return rankGap / 2;
			}
			continue;
		}
		const fromIndex = indexOf.get(endpointId(edge, 'from'));
		if (fromIndex == null || toIndex !== fromIndex + 1) {
			return rankGap / 2;
		}
	}
	return 0;
}
function shiftBands(starts, lead) {
	if (lead === 0) {
		return;
	}
	const count = starts.length;
	for (let index = 0; index < count; index += 1) {
		starts[index] += lead;
	}
}
function bandStarts(bands, rankExtentOf, rankGap) {
	const count = bands.length;
	const starts = new Array(count);
	let cursor = 0;
	for (let rank = 0; rank < count; rank += 1) {
		starts[rank] = cursor;
		cursor += rankDepth(bands[rank], rankExtentOf);
		if (rank < count - 1) {
			cursor += rankGap;
		}
	}
	return starts;
}
function boxesFromBands(bands, starts, orderPos, orderExtentOf, rankExtentOf) {
	const boxes = new Map();
	const rankCount = bands.length;
	for (let rank = 0; rank < rankCount; rank += 1) {
		const band = bands[rank];
		const count = band.length;
		const rankAt = starts[rank];
		for (let index = 0; index < count; index += 1) {
			const id = band[index];
			boxes.set(id, {
				order: orderPos.get(id),
				rank: rankAt,
				orderExtent: orderExtentOf.get(id),
				rankExtent: rankExtentOf.get(id),
			});
		}
	}
	return boxes;
}
function planePoint(order, rank, right) {
	if (right) {
		return {
			x: rank,
			y: order,
		};
	}
	return {
		x: order,
		y: rank,
	};
}
function round2(value) {
	return Math.round(value * 100) / 100;
}
function pair(point) {
	return `${round2(point.x)} ${round2(point.y)}`;
}
function portPoint(box, end) {
	const order = box.order + (box.orderExtent / 2);
	if (end === 'out') {
		return {
			order,
			rank: box.rank + box.rankExtent,
		};
	}
	return {
		order,
		rank: box.rank,
	};
}
function edgeRecord(edge, path, labelX, labelY, back) {
	return {
		id: edgeId(edge),
		from: edge.from == null ? '' : String(edge.from),
		to: edge.to == null ? '' : String(edge.to),
		relation: edge.relation == null ? '' : String(edge.relation),
		label: edge.label == null ? '' : String(edge.label),
		path,
		labelX: round2(labelX),
		labelY: round2(labelY),
		back,
	};
}
function planeOf(points, right) {
	const count = points.length;
	const plane = new Array(count);
	for (let index = 0; index < count; index += 1) {
		plane[index] = planePoint(points[index].order, points[index].rank, right);
	}
	return plane;
}
function straightCubic(from, to) {
	const stepX = (to.x - from.x) / 3;
	const stepY = (to.y - from.y) / 3;
	return {
		c1: {
			x: from.x + stepX,
			y: from.y + stepY,
		},
		c2: {
			x: from.x + (stepX * 2),
			y: from.y + (stepY * 2),
		},
		end: to,
	};
}
function cubicsThrough(plane) {
	const cubics = [];
	const segmentCount = plane.length - 1;
	for (let index = 0; index < segmentCount; index += 1) {
		cubics.push(straightCubic(plane[index], plane[index + 1]));
	}
	return cubics;
}
/*
 * Pad at the start. The last cubic is the one the arrow follows, so a short
 * route must not grow a stub on the end.
 */
function cubicPath(start, cubics) {
	const count = cubics.length;
	const pad = PATH_CUBICS > count ? PATH_CUBICS - count : 0;
	let path = `M ${pair(start)}`;
	for (let index = 0; index < pad; index += 1) {
		const stay = pair(start);
		path += ` C ${stay} ${stay} ${stay}`;
	}
	for (let index = 0; index < count; index += 1) {
		const cubic = cubics[index];
		path += ` C ${pair(cubic.c1)} ${pair(cubic.c2)} ${pair(cubic.end)}`;
	}
	return path;
}
function elbowGeometry(edge, fromPort, toPort, right, back) {
	const midRank = (fromPort.rank + toPort.rank) / 2;
	const plane = [
		planePoint(fromPort.order, fromPort.rank, right),
		planePoint(fromPort.order, midRank, right),
		planePoint(toPort.order, midRank, right),
		planePoint(toPort.order, toPort.rank, right),
	];
	const path = cubicPath(plane[0], cubicsThrough(plane));
	return edgeRecord(edge, path, (plane[1].x + plane[2].x) / 2, (plane[1].y + plane[2].y) / 2, back);
}
/*
 * Where the box of the target's group starts on the rank axis, when the
 * source is outside that box. Null when there is no such box.
 */
function groupStart(groups, fromBox, toBox) {
	if (groups == null || groups.size === 0 || fromBox == null || toBox == null) {
		return null;
	}
	const boxes = Array.from(groups.values());
	const count = boxes.length;
	for (let index = 0; index < count; index += 1) {
		const box = boxes[index];
		if (boxHolds(box, toBox) && boxHolds(box, fromBox) === false) {
			return box.rank;
		}
	}
	return null;
}
function boxHolds(box, card) {
	const order = card.order + (card.orderExtent / 2);
	const rank = card.rank + (card.rankExtent / 2);
	return order >= box.order && order <= box.order + box.orderExtent && rank >= box.rank && rank <= box.rank + box.rankExtent;
}
/*
 * Where a run into a group box from outside stops crossing over: the box's
 * start, level with the card's port. Null when the last run does not cross
 * into a box.
 */
function boxEntry(points, boxStart) {
	const port = points[points.length - 1];
	if (boxStart == null || boxStart <= points[points.length - 2].rank || boxStart >= port.rank) {
		return null;
	}
	return {
		order: port.order,
		rank: boxStart,
	};
}
// One run between two route points, both controls on its mid rank, so it leaves and arrives along the flow.
function runCubic(from, to, right) {
	const midRank = (from.rank + to.rank) / 2;
	return {
		c1: planePoint(from.order, midRank, right),
		c2: planePoint(to.order, midRank, right),
		end: planePoint(to.order, to.rank, right),
	};
}
/*
 * Cubics through the route's points. A run into a group box from outside
 * crosses over before the box and drops straight in to the card, so it never
 * sweeps across the box's header and the label there. The label sits at the
 * middle of an edge between neighbouring bands, and three quarters along a
 * longer edge's last run, which ends at the box when there is one.
 */
function curveGeometry(edge, points, right, boxStart = null) {
	const entry = boxEntry(points, boxStart);
	let runs = points;
	if (entry !== null) {
		runs = points.slice(0, -1);
		runs.push(entry);
	}
	const cubics = [];
	const runCount = runs.length - 1;
	for (let index = 0; index < runCount; index += 1) {
		cubics.push(runCubic(runs[index], runs[index + 1], right));
	}
	const lastRun = cubics[runCount - 1];
	const lastStart = planePoint(runs[runCount - 1].order, runs[runCount - 1].rank, right);
	const label = cubicPoint(lastStart, lastRun, runCount > 1 ? LAST_RUN_LABEL : 0.5);
	if (entry !== null) {
		const port = points[points.length - 1];
		cubics.push(straightCubic(lastRun.end, planePoint(port.order, port.rank, right)));
	}
	const path = cubicPath(planePoint(points[0].order, points[0].rank, right), cubics);
	return edgeRecord(edge, path, label.x, label.y, false);
}
// The point at t along one cubic that starts at start.
function cubicPoint(start, cubic, t) {
	const rest = 1 - t;
	const first = rest * rest * rest;
	const second = 3 * rest * rest * t;
	const third = 3 * rest * t * t;
	const fourth = t * t * t;
	return {
		x: (first * start.x) + (second * cubic.c1.x) + (third * cubic.c2.x) + (fourth * cubic.end.x),
		y: (first * start.y) + (second * cubic.c1.y) + (third * cubic.c2.y) + (fourth * cubic.end.y),
	};
}
function pathLabel(plane) {
	const count = plane.length;
	if (count === 2) {
		return {
			x: (plane[0].x + plane[1].x) / 2,
			y: (plane[0].y + plane[1].y) / 2,
		};
	}
	const place = (count - 1) / 2;
	const lower = Math.floor(place);
	const upper = Math.ceil(place);
	const portion = place - lower;
	const from = plane[lower];
	const to = plane[upper];
	return {
		x: from.x + ((to.x - from.x) * portion),
		y: from.y + ((to.y - from.y) * portion),
	};
}
function laneGeometry(edge, points, right, back) {
	const plane = planeOf(points, right);
	const path = cubicPath(plane[0], cubicsThrough(plane));
	const laneX = (plane[2].x + plane[3].x) / 2;
	const laneY = (plane[2].y + plane[3].y) / 2;
	return edgeRecord(edge, path, laneX, laneY, back);
}
/*
 * Side to side, at half the shorter card's depth below each card's top, so the
 * line meets both cards. A card moved by hand is met where it now sits.
 */
function peerLine(fromBox, toBox, fromFirst) {
	const depth = Math.min(fromBox.rankExtent, toBox.rankExtent) / 2;
	return [
		{
			order: fromFirst ? fromBox.order + fromBox.orderExtent : fromBox.order,
			rank: fromBox.rank + depth,
		},
		{
			order: fromFirst ? toBox.order : toBox.order + toBox.orderExtent,
			rank: toBox.rank + depth,
		},
	];
}
/*
 * Up from each card's side that faces the other, along the gap above the
 * higher card, and down. The run never leaves the plane's start.
 */
function peerArc(fromBox, toBox, fromFirst, rankGap) {
	const lift = Math.max(0, Math.min(fromBox.rank, toBox.rank) - (rankGap * PEER_LIFT));
	const fromOrder = fromBox.order + (fromBox.orderExtent * (fromFirst ? PEER_PORT_FAR : PEER_PORT_NEAR));
	const toOrder = toBox.order + (toBox.orderExtent * (fromFirst ? PEER_PORT_NEAR : PEER_PORT_FAR));
	return [
		{
			order: fromOrder,
			rank: fromBox.rank,
		},
		{
			order: fromOrder,
			rank: lift,
		},
		{
			order: toOrder,
			rank: lift,
		},
		{
			order: toOrder,
			rank: toBox.rank,
		},
	];
}
function peerGeometry(edge, abstract, sideBySide, right, rankGap) {
	const fromBox = abstract.get(endpointId(edge, 'from'));
	const toBox = abstract.get(endpointId(edge, 'to'));
	if (fromBox == null || toBox == null) {
		return {
			record: null,
			points: null,
		};
	}
	const fromFirst = boxCenterOrder(fromBox) <= boxCenterOrder(toBox);
	const points = sideBySide ? peerLine(fromBox, toBox, fromFirst) : peerArc(fromBox, toBox, fromFirst, rankGap);
	const plane = planeOf(points, right);
	const label = pathLabel(plane);
	const record = edgeRecord(edge, cubicPath(plane[0], cubicsThrough(plane)), label.x, label.y, false);
	record.peer = true;
	return {
		record,
		points,
	};
}
/* Laid out as the edge down, then walked backwards so the path starts at the edge's own source. */
function reversedGeometry(edge, route, right) {
	const points = route.slice().reverse();
	const record = curveGeometry(edge, points, right);
	record.reversed = true;
	return {
		record,
		points,
	};
}
function edgeGeometry(edge, spec, route) {
	const {
		abstract, backIds, right, kind,
	} = spec;
	const fromBox = abstract.get(endpointId(edge, 'from'));
	const toBox = abstract.get(endpointId(edge, 'to'));
	if (fromBox == null || toBox == null) {
		return null;
	}
	const back = backIds.has(edgeId(edge));
	if (kind === 'curve' && route != null) {
		return curveGeometry(edge, route, right, groupStart(spec.groups, fromBox, toBox));
	}
	const flipped = flippedEnds(fromBox, toBox);
	const fromPort = portPoint(fromBox, flipped ? 'in' : 'out');
	const toPort = portPoint(toBox, flipped ? 'out' : 'in');
	if (kind === 'curve') {
		return curveGeometry(edge, [
			fromPort,
			toPort,
		], right);
	}
	return elbowGeometry(edge, fromPort, toPort, right, back);
}
function orderEndOf(boxes, orderEnd) {
	let end = orderEnd;
	const count = boxes.length;
	for (let index = 0; index < count; index += 1) {
		const far = boxes[index].order + boxes[index].orderExtent;
		if (far > end) {
			end = far;
		}
	}
	return end;
}
/* Past every card and every group box, so a lane never cuts through a group. */
function orderSide(abstract, orderGap, groups) {
	const cards = orderEndOf(Array.from(abstract.values()), 0);
	return orderEndOf(Array.from(groups.values()), cards) + orderGap;
}
function portOffset(extent, slot, slotCount) {
	if (slotCount <= 1) {
		return extent / 2;
	}
	const inset = (extent * (1 - PORT_MIDDLE)) / 2;
	const span = extent * PORT_MIDDLE;
	return inset + ((span * slot) / (slotCount - 1));
}
/* A tree lane route sits toward the order end, off the centre the elbows keep. */
function portAlong(extent, slot, slotCount, pastCentre) {
	if (pastCentre === true) {
		const centre = extent / 2;
		const reach = centre + ((extent * PORT_MIDDLE) / 2);
		return centre + (((reach - centre) * (slot + 1)) / slotCount);
	}
	return portOffset(extent, slot, slotCount);
}
function boxCenterOrder(box) {
	if (box == null) {
		return 0;
	}
	return box.order + (box.orderExtent / 2);
}
function pushLane(points, box, depth) {
	const order = boxCenterOrder(box);
	const rank = box == null ? 0 : box.rank;
	points.push({
		order,
		rank,
	});
	/*
	 * The point is entered at the near side of the rank and left at the far
	 * side. One coordinate in the middle lets the cubic cut a card that is
	 * wide along the rank; the run between the two sides stays in the lane.
	 */
	const bandDepth = depth || 0;
	if (bandDepth <= 0) {
		return;
	}
	points.push({
		order,
		rank: rank + bandDepth,
	});
}
/*
 * One port per edge on one side of each card, spread in weight order. Each
 * row names the end of its edge the port is for, `from` or `to`.
 */
function writePorts(groups, abstract, side, ports, pastCentre) {
	const cardIds = Array.from(groups.keys());
	const cardCount = cardIds.length;
	for (let index = 0; index < cardCount; index += 1) {
		const cardId = cardIds[index];
		const rows = groups.get(cardId);
		rows.sort(compareWeight);
		const box = abstract.get(cardId);
		if (box == null) {
			continue;
		}
		const slotCount = rows.length;
		for (let slot = 0; slot < slotCount; slot += 1) {
			const rank = side === 'out' ? box.rank + box.rankExtent : box.rank;
			ports[rows[slot].end][rows[slot].index] = {
				order: box.order + portAlong(box.orderExtent, slot, slotCount, pastCentre),
				rank,
			};
		}
	}
}
/**
 * Ports and span points for every forward edge. A lone edge keeps the centre.
 * Shared edges sort by the order of the point they meet next. A lane route
 * joins the same spread with a weight past every card, so it takes the end slot.
 * @param {object[]} edges - Graph edges.
 * @param {Map} abstract - Order and rank boxes, including span points.
 * @param {Set<string>} backIds - Edge ids that close a cycle.
 * @param {{index:number, points:object[]}[]|null} spans - Long-edge points.
 * @param {Map<number, number>} lanes - Lane index per edge index.
 * @param {number} channel - Order of the first lane, past every card.
 * @param {Map<number, boolean>} peers - Peer edge indexes. A peer takes no port in the spread.
 * @returns {{routes: object[][], fromPorts: object[], toPorts: object[]}} Forward routes, and a port for every spread edge.
 */
function curveRoutes(edges, abstract, backIds, spans, lanes, channel, peers) {
	const chainOf = new Map();
	const spanList = spans == null ? EMPTY : spans;
	const spanCount = spanList.length;
	for (let index = 0; index < spanCount; index += 1) {
		chainOf.set(spanList[index].index, spanList[index].points);
	}
	const outgoing = new Map();
	const incoming = new Map();
	const edgeCount = edges.length;
	for (let index = 0; index < edgeCount; index += 1) {
		const edge = edges[index];
		const fromId = endpointId(edge, 'from');
		const toId = endpointId(edge, 'to');
		if (abstract.has(fromId) === false || abstract.has(toId) === false || peers.has(index)) {
			continue;
		}
		const lane = lanes.get(index);
		if (lane !== undefined) {
			const weight = channel + lane + 1;
			pushMap(outgoing, fromId, {
				weight,
				index,
				end: 'from',
			});
			pushMap(incoming, toId, {
				weight,
				index,
				end: 'to',
			});
			continue;
		}
		if (backIds.has(edgeId(edge))) {
			continue;
		}
		const chain = chainOf.get(index) || EMPTY;
		const nextBox = chain.length > 0 ? abstract.get(chain[0]) : abstract.get(toId);
		const previousBox = chain.length > 0 ? abstract.get(chain[chain.length - 1]) : abstract.get(fromId);
		const flipped = flippedEnds(abstract.get(fromId), abstract.get(toId));
		pushMap(flipped ? incoming : outgoing, fromId, {
			weight: boxCenterOrder(nextBox),
			index,
			end: 'from',
		});
		pushMap(flipped ? outgoing : incoming, toId, {
			weight: boxCenterOrder(previousBox),
			index,
			end: 'to',
		});
	}
	const ports = {
		from: new Array(edgeCount),
		to: new Array(edgeCount),
	};
	writePorts(outgoing, abstract, 'out', ports);
	writePorts(incoming, abstract, 'in', ports);
	const routes = new Array(edgeCount);
	for (let index = 0; index < edgeCount; index += 1) {
		if (lanes.has(index) || ports.from[index] == null || ports.to[index] == null) {
			continue;
		}
		const chain = chainOf.get(index) || EMPTY;
		const pointCount = chain.length;
		const points = [];
		points.push(ports.from[index]);
		for (let cursor = 0; cursor < pointCount; cursor += 1) {
			pushLane(points, abstract.get(chain[cursor]), chain[cursor].depth);
		}
		points.push(ports.to[index]);
		routes[index] = points;
	}
	return {
		routes,
		fromPorts: ports.from,
		toPorts: ports.to,
	};
}
/*
 * Whether a card moved by hand put an edge's target wholly above its source.
 * The edge then leaves the source's top and enters the target's bottom, so it
 * never runs through either card. A layout never draws one: every edge it
 * lays out runs down the ranks.
 */
function flippedEnds(fromBox, toBox) {
	return fromBox != null && toBox != null && toBox.rank + toBox.rankExtent <= fromBox.rank;
}
function coverPoint(bounds, point) {
	if (point.x > bounds.width) {
		bounds.width = point.x;
	}
	if (point.y > bounds.height) {
		bounds.height = point.y;
	}
}
function coverRoute(points, right, bounds) {
	if (points == null) {
		return;
	}
	const count = points.length;
	for (let index = 0; index < count; index += 1) {
		coverPoint(bounds, planePoint(points[index].order, points[index].rank, right));
	}
}
function compareNumber(first, second) {
	return first - second;
}
function nodeBands(ids, abstract) {
	const groups = new Map();
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		const id = ids[index];
		const box = abstract.get(id);
		if (box == null) {
			continue;
		}
		let group = groups.get(box.rank);
		if (group == null) {
			group = {
				start: box.rank,
				depth: 0,
			};
			groups.set(box.rank, group);
		}
		if (box.rankExtent > group.depth) {
			group.depth = box.rankExtent;
		}
	}
	const rankStarts = Array.from(groups.keys());
	rankStarts.sort(compareNumber);
	const startCount = rankStarts.length;
	for (let index = 0; index < startCount; index += 1) {
		const group = groups.get(rankStarts[index]);
		group.index = index;
		group.end = group.start + group.depth;
	}
	const bandOf = new Map();
	for (let index = 0; index < count; index += 1) {
		const id = ids[index];
		const box = abstract.get(id);
		if (box == null) {
			continue;
		}
		bandOf.set(id, groups.get(box.rank));
	}
	return bandOf;
}
function usesLane(edge, bandOf, backIds, kind) {
	if (kind === 'curve') {
		return backIds.has(edgeId(edge));
	}
	const fromBand = bandOf.get(endpointId(edge, 'from'));
	const toBand = bandOf.get(endpointId(edge, 'to'));
	if (fromBand == null || toBand == null) {
		return false;
	}
	return toBand.index !== fromBand.index + 1;
}
function laneIndexes(edges, bandOf, backIds, kind) {
	const indexes = new Map();
	const count = edges.length;
	let nextLane = 0;
	for (let index = 0; index < count; index += 1) {
		if (usesLane(edges[index], bandOf, backIds, kind) === false) {
			continue;
		}
		indexes.set(index, nextLane);
		nextLane += 1;
	}
	return indexes;
}
/*
 * Each lane takes its own line in the gap, on the card's side of the centre,
 * so the run stays off the line where an elbow turns.
 */
function gapOffset(rankGap, laneIndex, laneCount) {
	const half = rankGap / 2;
	return (half * (laneIndex + 1)) / (laneCount + 1);
}
/*
 * Out of the source into the gap after its band, along that gap to this
 * edge's lane past the order end, along the lane to the gap before the
 * target, then into the target along the flow. A card moved past its band's
 * edge moves that gap with it, so the run never doubles back over the card.
 */
function lanePoints(fromPort, toPort, fromBand, toBand, laneOrder, offset) {
	const departRank = Math.max(fromBand.end, fromPort.rank) + offset;
	const arriveRank = Math.min(toBand.start, toPort.rank) - offset;
	return [
		{
			order: fromPort.order,
			rank: fromPort.rank,
		},
		{
			order: fromPort.order,
			rank: departRank,
		},
		{
			order: laneOrder,
			rank: departRank,
		},
		{
			order: laneOrder,
			rank: arriveRank,
		},
		{
			order: toPort.order,
			rank: arriveRank,
		},
		{
			order: toPort.order,
			rank: toPort.rank,
		},
	];
}
function treeLanePorts(edges, abstract, lanes) {
	const outgoing = new Map();
	const incoming = new Map();
	const edgeCount = edges.length;
	for (let index = 0; index < edgeCount; index += 1) {
		const lane = lanes.get(index);
		if (lane === undefined) {
			continue;
		}
		const edge = edges[index];
		pushMap(outgoing, endpointId(edge, 'from'), {
			weight: lane,
			index,
			end: 'from',
		});
		pushMap(incoming, endpointId(edge, 'to'), {
			weight: lane,
			index,
			end: 'to',
		});
	}
	const ports = {
		from: new Array(edgeCount),
		to: new Array(edgeCount),
	};
	writePorts(outgoing, abstract, 'out', ports, true);
	writePorts(incoming, abstract, 'in', ports, true);
	return {
		fromPorts: ports.from,
		toPorts: ports.to,
	};
}
function geometryFor(edge, index, spec) {
	if (spec.peers.has(index)) {
		return peerGeometry(edge, spec.abstract, spec.peers.get(index), spec.right, spec.rankGap);
	}
	const lane = spec.lanes.get(index);
	if (lane !== undefined) {
		const fromPort = spec.fromPorts == null ? null : spec.fromPorts[index];
		const toPort = spec.toPorts == null ? null : spec.toPorts[index];
		const fromBand = spec.bandOf.get(endpointId(edge, 'from'));
		const toBand = spec.bandOf.get(endpointId(edge, 'to'));
		if (fromPort == null || toPort == null || fromBand == null || toBand == null) {
			return {
				record: null,
				points: null,
			};
		}
		const points = lanePoints(
			fromPort,
			toPort,
			fromBand,
			toBand,
			spec.side + (lane * spec.orderGap),
			gapOffset(spec.rankGap, lane, spec.laneCount)
		);
		return {
			record: laneGeometry(edge, points, spec.right, spec.backIds.has(edgeId(edge))),
			points,
		};
	}
	const route = spec.routes == null ? null : spec.routes[index];
	if (route != null && spec.reversed.has(index)) {
		return reversedGeometry(spec.originals[index], route, spec.right);
	}
	return {
		record: edgeGeometry(edge, spec, route),
		points: route,
	};
}
/* Group boxes on the plane: direction right swaps the axes, as it does for a card. */
function planeGroups(groups, right, bounds) {
	const placed = new Map();
	const keys = Array.from(groups.keys());
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		const box = groups.get(keys[index]);
		const point = planePoint(box.order, box.rank, right);
		const rect = {
			x: round2(point.x),
			y: round2(point.y),
			width: round2(right ? box.rankExtent : box.orderExtent),
			height: round2(right ? box.orderExtent : box.rankExtent),
		};
		placed.set(keys[index], rect);
		coverPoint(bounds, {
			x: rect.x + rect.width,
			y: rect.y + rect.height,
		});
	}
	return placed;
}
/**
 * The boxes with every card moved by hand. A shift is in plane pixels, so
 * drawn right its x runs along the rank axis. A value that is not a finite
 * number moves nothing.
 * @param {string[]} ids - Node ids.
 * @param {Map} rest - Order and rank boxes where the layout put them, span points included.
 * @param {Map|object|null} shift - `{ x, y }` per id, or null.
 * @param {boolean} right - Direction is right.
 * @returns {Map} The same map when nothing moves, else a copy with the moved boxes.
 */
function shiftedBoxes(ids, rest, shift, right) {
	if (shift == null) {
		return rest;
	}
	let boxes = rest;
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		const box = rest.get(ids[index]);
		const offset = box == null ? null : tableValue(shift, ids[index]);
		const x = shiftLength(offset?.x);
		const y = shiftLength(offset?.y);
		if (x === 0 && y === 0) {
			continue;
		}
		if (boxes === rest) {
			boxes = new Map(rest);
		}
		boxes.set(ids[index], {
			...box,
			order: box.order + (right ? y : x),
			rank: box.rank + (right ? x : y),
		});
	}
	return boxes;
}
function shiftLength(value) {
	if (typeof value === 'number' && Number.isFinite(value)) {
		return value;
	}
	return 0;
}
/**
 * Group boxes that hold their moved members: each box grows to cover a moved
 * member and the room the layout keeps round its members.
 * @param {Map} groups - Group boxes, in order and rank.
 * @param {string[]} ids - Node ids.
 * @param {Map} rest - Card boxes where the layout put them.
 * @param {Map} moved - Card boxes with the shifts applied.
 * @param {Map|object|null} groupOf - Group id per node id.
 * @param {object|null} room - The room round a group's members.
 * @returns {Map} The same map when no member moved, else a copy.
 */
function heldGroups(groups, ids, rest, moved, groupOf, room) {
	if (groups.size === 0 || moved === rest || groupOf == null || room == null) {
		return groups;
	}
	let held = groups;
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		const box = moved.get(ids[index]);
		const group = groupKey(groupOf, ids[index]);
		if (box == null || box === rest.get(ids[index]) || held.has(group) === false) {
			continue;
		}
		if (held === groups) {
			held = new Map(groups);
		}
		const around = held.get(group);
		const order = Math.min(around.order, box.order - room.orderStart);
		const rank = Math.min(around.rank, box.rank - room.rankStart);
		const orderEnd = Math.max(around.order + around.orderExtent, box.order + box.orderExtent + room.orderEnd);
		const rankEnd = Math.max(around.rank + around.rankExtent, box.rank + box.rankExtent + room.rankEnd);
		held.set(group, {
			order,
			rank,
			orderExtent: orderEnd - order,
			rankExtent: rankEnd - rank,
		});
	}
	return held;
}
/**
 * The points every edge crosses its bands on once cards moved by hand, so a
 * line moves with its cards and never turns where the layout put it, nor runs
 * through a band it now crosses. An edge takes one point in each band that
 * lies wholly between its source and its target, with half a rank gap to
 * spare at each end, so a line never doubles back to a band a moved end has
 * reached. A point the layout gave the edge in that band follows the order
 * shift of its two ends, by its share of the way from the source to the
 * target, so it glides from where it rests. A band the layout gave it no point
 * in gets a new one, on the straight line between the ends' centres. In each
 * band the points are placed in the order they aim for, each clear of the
 * cards, of the box of every group neither end is in, and of the points placed
 * before it: a point that lands on one moves to its nearest side, half an
 * order gap off. The layout keeps every point a full order gap clear, so a
 * point nothing moved stays where it was.
 * @param {{index:number, points:object[]}[]|null} spans - Long-edge points, in edge order.
 * @param {object[]} edges - Layout edges.
 * @param {Map} rest - Boxes where the layout put them, span points included.
 * @param {Map} moved - The same boxes with the shifts applied.
 * @param {object} around - `kind`, the card `ids`, the `groups` holding their moved members, `groupOf`, the rest `bandOf`, the `peers` and `backIds` that route their own way, the `held` card, `orderGap` and `rankGap`.
 * @returns {{abstract: Map, spans: object[]|null}} The boxes with every point placed, and the points of each edge that crosses a band.
 */
function followSpans(spans, edges, rest, moved, around) {
	if (around.kind !== 'curve' || moved === rest) {
		return {
			abstract: moved,
			spans,
		};
	}
	const setting = {
		...around,
		stripes: stripesOf(around.bandOf),
	};
	const chainOf = new Map();
	const spanList = spans == null ? EMPTY : spans;
	const spanCount = spanList.length;
	for (let index = 0; index < spanCount; index += 1) {
		chainOf.set(spanList[index].index, spanList[index].points);
	}
	const lanes = [];
	const crossing = [];
	const edgeCount = edges.length;
	for (let index = 0; index < edgeCount; index += 1) {
		if (setting.peers.has(index) || setting.backIds.has(edgeId(edges[index]))) {
			continue;
		}
		const points = crossedPoints(edges[index], chainOf.get(index) || EMPTY, rest, moved, setting, lanes);
		if (points.length > 0) {
			crossing.push({
				index,
				points,
			});
		}
	}
	return {
		abstract: placeLanes(lanes, moved, setting),
		spans: crossing,
	};
}
/*
 * The points one edge crosses its bands on, in rank order, each queued with
 * the order it aims for.
 */
function crossedPoints(edge, chain, rest, moved, around, lanes) {
	const fromId = endpointId(edge, 'from');
	const toId = endpointId(edge, 'to');
	const fromBox = moved.get(fromId);
	const toBox = moved.get(toId);
	if (fromBox == null || toBox == null) {
		return chain;
	}
	const ends = {
		fromShift: fromBox.order - rest.get(fromId).order,
		toShift: toBox.order - rest.get(toId).order,
		fromOrder: boxCenterOrder(fromBox),
		fromRank: fromBox.rank + fromBox.rankExtent,
		toOrder: boxCenterOrder(toBox),
		toRank: toBox.rank,
	};
	const room = around.rankGap / 2;
	const fromGroup = around.groupOf == null ? '' : groupKey(around.groupOf, fromId);
	const toGroup = around.groupOf == null ? '' : groupKey(around.groupOf, toId);
	const stripes = around.stripes;
	const stripeCount = stripes.length;
	const points = [];
	for (let index = 0; index < stripeCount; index += 1) {
		const stripe = stripes[index];
		if (stripe.start < ends.fromRank + room || stripe.end > ends.toRank - room) {
			continue;
		}
		const lane = stripeLane(stripe, chain, rest, ends);
		lane.fromGroup = fromGroup;
		lane.toGroup = toGroup;
		lanes.push(lane);
		points.push(lane.point);
	}
	return points;
}
/*
 * The point an edge crosses one band on: the layout's own, aimed where its
 * ends' shifts carry it, or a new one aimed at the line between the ends.
 */
function stripeLane(stripe, chain, rest, ends) {
	const count = chain.length;
	for (let index = 0; index < count; index += 1) {
		const box = rest.get(chain[index]);
		if (box.rank === stripe.start) {
			const share = (index + 1) / (count + 1);
			return {
				point: chain[index],
				box,
				target: Math.max(0, box.order + ends.fromShift + ((ends.toShift - ends.fromShift) * share)),
				fresh: false,
			};
		}
	}
	const along = ((stripe.start + (stripe.depth / 2)) - ends.fromRank) / (ends.toRank - ends.fromRank);
	const target = Math.max(0, ends.fromOrder + ((ends.toOrder - ends.fromOrder) * along));
	return {
		point: {
			rank: stripe.index,
			depth: stripe.depth,
		},
		box: {
			order: target,
			rank: stripe.start,
			orderExtent: 0,
			rankExtent: 0,
		},
		target,
		fresh: true,
	};
}
// The bands where the layout put the cards, once each, in rank order.
function stripesOf(bandOf) {
	const stripes = Array.from(new Set(bandOf.values()));
	stripes.sort(compareStripes);
	return stripes;
}
function compareStripes(first, second) {
	return first.start - second.start;
}
// Band by band, then by the order each point aims for. The sort is stable, so a tie keeps edge order.
function compareLanes(first, second) {
	if (first.box.rank !== second.box.rank) {
		return first.box.rank - second.box.rank;
	}
	return first.target - second.target;
}
/*
 * Every queued point at the clear order nearest its aim. A copy of the boxes
 * is made only when a point moves.
 */
function placeLanes(lanes, moved, around) {
	lanes.sort(compareLanes);
	const clearance = around.orderGap / 2;
	const heldGroup = around.held === '' || around.groupOf == null ? '' : groupKey(around.groupOf, around.held);
	const obstacles = laneObstacles(around, moved, heldGroup);
	let abstract = moved;
	let bandRank = null;
	let placed = [];
	const count = lanes.length;
	for (let index = 0; index < count; index += 1) {
		const lane = lanes[index];
		if (lane.box.rank !== bandRank) {
			bandRank = lane.box.rank;
			placed = [];
		}
		const order = clearOrder(lane.target, laneBlocks(lane, obstacles, placed, clearance));
		placed.push(order);
		if (order === lane.box.order && lane.fresh === false) {
			continue;
		}
		if (abstract === moved) {
			abstract = new Map(moved);
		}
		abstract.set(lane.point, {
			...lane.box,
			order,
		});
	}
	return abstract;
}
/*
 * What a span point keeps clear of: every card, and every group box with its
 * group's id. A held card and its group's box pass over the lines until the
 * drop, so neither is one.
 */
function laneObstacles(around, moved, heldGroup) {
	const obstacles = [];
	const ids = around.ids;
	const idCount = ids.length;
	for (let index = 0; index < idCount; index += 1) {
		const box = moved.get(ids[index]);
		if (box != null && ids[index] !== around.held) {
			obstacles.push({
				box,
				group: '',
			});
		}
	}
	const groupIds = Array.from(around.groups.keys());
	const groupCount = groupIds.length;
	for (let index = 0; index < groupCount; index += 1) {
		if (groupIds[index] === heldGroup) {
			continue;
		}
		obstacles.push({
			box: around.groups.get(groupIds[index]),
			group: groupIds[index],
		});
	}
	return obstacles;
}
/*
 * The stretches of the order axis one point must stay out of: each obstacle
 * that reaches into its band along the rank axis, except the box of a group
 * either end of its edge is in, and each point already placed in the band,
 * every one widened by the clearance.
 */
function laneBlocks(lane, obstacles, placed, clearance) {
	const rankStart = lane.box.rank;
	const rankEnd = lane.box.rank + lane.point.depth;
	const blocks = [];
	const obstacleCount = obstacles.length;
	for (let index = 0; index < obstacleCount; index += 1) {
		const obstacle = obstacles[index];
		const box = obstacle.box;
		const passable = obstacle.group !== '' && (obstacle.group === lane.fromGroup || obstacle.group === lane.toGroup);
		if (passable || box.rank >= rankEnd || box.rank + box.rankExtent <= rankStart) {
			continue;
		}
		blocks.push({
			start: box.order - clearance,
			end: box.order + box.orderExtent + clearance,
		});
	}
	const placedCount = placed.length;
	for (let index = 0; index < placedCount; index += 1) {
		blocks.push({
			start: placed[index] - clearance,
			end: placed[index] + clearance,
		});
	}
	return blocks;
}
function compareBlocks(first, second) {
	return first.start - second.start;
}
/*
 * The order nearest the target that no block covers. Blocks that overlap
 * merge; two that only touch leave their meeting point clear, so a point may
 * run down the middle of a one-gap passage.
 */
function clearOrder(target, blocks) {
	const count = blocks.length;
	if (count === 0) {
		return target;
	}
	blocks.sort(compareBlocks);
	let start = blocks[0].start;
	let end = blocks[0].end;
	for (let index = 1; index <= count; index += 1) {
		const next = index < count ? blocks[index] : null;
		if (next !== null && next.start < end) {
			end = Math.max(end, next.end);
			continue;
		}
		if (target > start && target < end) {
			return nearestSide(target, start, end);
		}
		if (next !== null) {
			start = next.start;
			end = next.end;
		}
	}
	return target;
}
// The nearer end of a blocked stretch, never before the plane's start.
function nearestSide(target, start, end) {
	if (start < 0 || end - target < target - start) {
		return end;
	}
	return start;
}
/**
 * Side by side, once a card moved: no other card lies on the line from one
 * end's facing side to the other's, each met where it now sits. Nothing
 * moved, this is the layout's own answer, so a peer only arches when a card
 * now stands on its line. A held card passes over the line until the drop.
 * @param {Map<number, boolean>} peers - Side by side, per peer edge index.
 * @param {object[]} edges - Layout edges.
 * @param {string[]} ids - Node ids.
 * @param {Map} boxes - Card boxes with the shifts applied.
 * @param {string} held - The card a drag holds, or empty.
 * @returns {Map<number, boolean>} Side by side, per peer edge index.
 */
function movedPeers(peers, edges, ids, boxes, held) {
	if (peers.size === 0) {
		return peers;
	}
	const sides = new Map();
	const indexes = Array.from(peers.keys());
	const count = indexes.length;
	for (let index = 0; index < count; index += 1) {
		const edge = edges[indexes[index]];
		const fromId = endpointId(edge, 'from');
		const toId = endpointId(edge, 'to');
		if (boxes.has(fromId) === false || boxes.has(toId) === false) {
			sides.set(indexes[index], peers.get(indexes[index]));
			continue;
		}
		const skipped = [
			fromId, toId, held,
		];
		sides.set(indexes[index], lineBlocked(skipped, ids, boxes) === false);
	}
	return sides;
}
// Whether a card other than the two ends, and other than one a drag holds, lies on the side-to-side line between the ends.
function lineBlocked(skipped, ids, boxes) {
	const fromBox = boxes.get(skipped[0]);
	const toBox = boxes.get(skipped[1]);
	const line = peerLine(fromBox, toBox, boxCenterOrder(fromBox) <= boxCenterOrder(toBox));
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		const box = boxes.get(ids[index]);
		if (box != null && skipped.includes(ids[index]) === false && segmentCrosses(line[0], line[1], box)) {
			return true;
		}
	}
	return false;
}
/*
 * Whether a straight run between two points passes through a box: the run,
 * cut to the box's stretch of the order axis, reaches into its ranks.
 */
function segmentCrosses(start, end, box) {
	const low = Math.max(box.order, Math.min(start.order, end.order));
	const high = Math.min(box.order + box.orderExtent, Math.max(start.order, end.order));
	if (low >= high) {
		return false;
	}
	const slope = (end.rank - start.rank) / (end.order - start.order);
	const first = start.rank + ((low - start.order) * slope);
	const last = start.rank + ((high - start.order) * slope);
	return Math.min(first, last) < box.rank + box.rankExtent && Math.max(first, last) > box.rank;
}
/*
 * Boxes, edges and bounds. A card moved by hand keeps the band the layout
 * gave it, so a route still knows its ranks, and every route, port and box
 * is drawn from where the card now sits: a long edge's points follow it
 * (followSpans), and a peer meets it where it is.
 */
function placeResult(ids, rest, sizes, edges, backIds, right, orderGap, rankGap, kind, spans, extra) {
	const originals = extra?.originals ?? edges;
	const reversed = extra?.reversed ?? NO_INDEXES;
	const shifted = shiftedBoxes(ids, rest, extra?.shift ?? null, right);
	const groups = heldGroups(extra?.groups ?? NO_ENTRIES, ids, rest, shifted, extra?.groupOf ?? null, extra?.room ?? null);
	const held = extra?.held ?? '';
	const laidPeers = extra?.peers ?? NO_ENTRIES;
	const peers = shifted === rest ? laidPeers : movedPeers(laidPeers, edges, ids, shifted, held);
	const bandOf = nodeBands(ids, rest);
	const followed = followSpans(spans, edges, rest, shifted, {
		kind,
		ids,
		groups,
		groupOf: extra?.groupOf ?? null,
		bandOf,
		peers,
		backIds,
		held,
		orderGap,
		rankGap,
	});
	const abstract = followed.abstract;
	const boxes = new Map();
	const bounds = {
		width: 0,
		height: 0,
	};
	const count = ids.length;
	for (let index = 0; index < count; index += 1) {
		const id = ids[index];
		const box = abstract.get(id);
		if (box == null) {
			continue;
		}
		const point = planePoint(box.order, box.rank, right);
		const measured = readSize(sizes, id);
		const placed = {
			x: round2(point.x),
			y: round2(point.y),
			width: round2(measured.width),
			height: round2(measured.height),
		};
		boxes.set(id, placed);
		const farX = placed.x + placed.width;
		const farY = placed.y + placed.height;
		if (farX > bounds.width) {
			bounds.width = farX;
		}
		if (farY > bounds.height) {
			bounds.height = farY;
		}
	}
	const lanes = laneIndexes(edges, bandOf, backIds, kind);
	const side = orderSide(abstract, orderGap, groups);
	let routes = null;
	let fromPorts = null;
	let toPorts = null;
	if (kind === 'curve') {
		const curved = curveRoutes(edges, abstract, backIds, followed.spans, lanes, side, peers);
		routes = curved.routes;
		fromPorts = curved.fromPorts;
		toPorts = curved.toPorts;
	} else if (lanes.size > 0) {
		const treePorts = treeLanePorts(edges, abstract, lanes);
		fromPorts = treePorts.fromPorts;
		toPorts = treePorts.toPorts;
	}
	const spec = {
		lanes,
		fromPorts,
		toPorts,
		bandOf,
		side,
		orderGap,
		rankGap,
		laneCount: lanes.size,
		right,
		backIds,
		abstract,
		kind,
		routes,
		originals,
		reversed,
		peers,
		groups,
	};
	const laid = [];
	const edgeCount = edges.length;
	for (let index = 0; index < edgeCount; index += 1) {
		const geometry = geometryFor(edges[index], index, spec);
		if (geometry.record == null) {
			continue;
		}
		coverRoute(geometry.points, right, bounds);
		laid.push(geometry.record);
	}
	if (lanes.size > 0) {
		coverPoint(bounds, planePoint(side + (lanes.size * orderGap), 0, right));
	}
	const groupRects = planeGroups(groups, right, bounds);
	return {
		boxes,
		edges: laid,
		groups: groupRects,
		width: round2(bounds.width),
		height: round2(bounds.height),
	};
}
