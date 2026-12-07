/*
	DESCRIPTION: Swimlane × lane grid shared by every lane board.
	WHY ITS OWN FILE
	  groupIntoLanes stays the single-axis bucket. The grid calls it once per
	  row, so lane identity, decorate, and accept are not reimplemented here
	  and not copied into ui-task-board or ui-schedule-board. items.js is not
	  the home: that file already carries a caller's uncommitted note, and a
	  second export there would have to be staged through it.
	ROWS
	  A declared `swimlanes` list is emitted in `order`, then array order,
	  including empty rows. With no list, rows are the distinct non-empty
	  field values in first-seen order. A missing value, and any value that
	  is not in the declared list, lands in one trailing row whose id is ''
	  and whose label is Unassigned, or `unassignedLabel` when the caller
	  words it. That row is omitted when nothing belongs there. A declared row
	  with id '' is that same bucket, not a second one.
	── USAGE ────────────────────────────────────────────────────────────
	  groupIntoGrid(columns, items, {
	    laneField: 'lane',
	    swimlaneField: 'crew',
	    swimlanes: [{ id: 'hull', label: 'Hull' }],
	  })
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-09-22
*/
import { isArray } from '../utilities.js';
import { DEFAULT_LANE_FIELD, groupIntoLanes, laneIdOf } from './items.js';
/** Id of the row that holds a missing or undeclared swimlane value. */
export const UNASSIGNED_SWIMLANE_ID = '';
/** Label of that row when the caller did not name it. */
export const UNASSIGNED_SWIMLANE_LABEL = 'Unassigned';
/**
 * Swimlane id a descriptor declares.
 * @param {object} entry - Swimlane descriptor.
 * @param {number} index - Position, used when the descriptor names no id.
 * @returns {string} Swimlane id. Empty string is the unassigned row.
 */
export function swimlaneIdOf(entry, index) {
	if (!entry) {
		return String(index);
	}
	if (entry.id != null && String(entry.id) !== '') {
		return String(entry.id);
	}
	if (entry.id === '') {
		return UNASSIGNED_SWIMLANE_ID;
	}
	if (entry.value != null && String(entry.value) !== '') {
		return String(entry.value);
	}
	if (entry.value === '') {
		return UNASSIGNED_SWIMLANE_ID;
	}
	return String(index);
}
/**
 * The item's swimlane value. Null, undefined, and '' are the unassigned id.
 * @param {object} item - Master item.
 * @param {string} field - Item field naming its swimlane.
 * @returns {string} Swimlane id.
 */
function swimlaneValue(item, field) {
	if (!item || field === '') {
		return UNASSIGNED_SWIMLANE_ID;
	}
	const value = item[field];
	if (value == null || value === '') {
		return UNASSIGNED_SWIMLANE_ID;
	}
	return String(value);
}
/**
 * Declared-row order. A missing `order` keeps array order.
 * @param {{order: number, index: number}} left - Earlier candidate.
 * @param {{order: number, index: number}} right - Later candidate.
 * @returns {number} Sort delta.
 */
function compareDeclared(left, right) {
	const leftOrder = Number.isFinite(left.order) ? left.order : left.index;
	const rightOrder = Number.isFinite(right.order) ? right.order : right.index;
	if (leftOrder === rightOrder) {
		return left.index - right.index;
	}
	return leftOrder - rightOrder;
}
/**
 * One pass over the items. `buckets` maps each swimlane value to the items
 * that carry it. `values` is that value for each item, in item order.
 * @param {Array<object>} items - Master items.
 * @param {string} field - Swimlane field.
 * @returns {{buckets: Map<string, Array<object>>, values: Array<string>}} The groups and the parallel values.
 */
function bucketSwimlanes(items, field) {
	const buckets = new Map();
	const values = [];
	const itemCount = items.length;
	for (let index = 0; index < itemCount; index += 1) {
		const entry = items[index];
		const value = swimlaneValue(entry, field);
		values.push(value);
		let bucket = buckets.get(value);
		if (!bucket) {
			bucket = [];
			buckets.set(value, bucket);
		}
		bucket.push(entry);
	}
	return {
		buckets,
		values,
	};
}
/**
 * Items whose swimlane value is `rowId`. The unassigned row takes the
 * unassigned id and every value absent from `known`, so a declared '' row
 * still holds a blank, null or missing value, and an undeclared value stays
 * visible.
 * @param {Array<object>} itemList - Master items, in the same order as `values`.
 * @param {Map<string, Array<object>>} buckets - Items grouped by swimlane value.
 * @param {Array<string>} values - Each item's swimlane value, in item order.
 * @param {string} rowId - Row being built.
 * @param {Set<string>|null} known - Declared ids, or null when rows are derived.
 * @returns {Array<object>} Items for this row.
 */
function rowItems(itemList, buckets, values, rowId, known) {
	if (rowId === UNASSIGNED_SWIMLANE_ID && known) {
		const matched = [];
		const itemCount = values.length;
		for (let index = 0; index < itemCount; index += 1) {
			if (known.has(values[index]) !== true || values[index] === UNASSIGNED_SWIMLANE_ID) {
				matched.push(itemList[index]);
			}
		}
		return matched;
	}
	const bucket = buckets.get(rowId);
	if (!bucket) {
		return [];
	}
	return bucket.slice();
}
/**
 * How many items the row's lanes actually hold after `accept`.
 * @param {Array<{items?: Array}>} lanes - Built lanes.
 * @returns {number} Item count.
 */
function rowItemCount(lanes) {
	let sum = 0;
	const laneTotal = lanes.length;
	for (let index = 0; index < laneTotal; index += 1) {
		const laneItems = lanes[index].items;
		if (isArray(laneItems)) {
			sum += laneItems.length;
		}
	}
	return sum;
}
/**
 * One row: the same columns `groupIntoLanes` would emit, limited to this
 * swimlane. `swimlaneId` is stamped on every lane so a drop can name the cell.
 * @param {string} rowId - Swimlane id.
 * @param {string} label - Header label.
 * @param {boolean} collapsed - Whether the row starts collapsed.
 * @param {Array<object>} columns - Lane descriptors.
 * @param {Array<object>} matched - Items that belong in the row.
 * @param {string} laneField - Item field naming its lane.
 * @param {Function} decorate - Lane decorator forwarded to `groupIntoLanes`.
 * @param {Function} accept - Extra item filter forwarded to `groupIntoLanes`.
 * @param {object} [entry] - The declared row. Its own keys ride the row, so a row header can show more than the label; the computed keys win.
 * @returns {object} Swimlane row.
 */
function buildRow(rowId, label, collapsed, columns, matched, laneField, decorate, accept, entry) {
	const lanes = groupIntoLanes(columns, matched, {
		laneField,
		decorate,
		accept,
	});
	const laneTotal = lanes.length;
	for (let index = 0; index < laneTotal; index += 1) {
		lanes[index].swimlaneId = rowId;
	}
	return {
		...entry,
		id: rowId,
		label,
		count: rowItemCount(lanes),
		collapsed: collapsed === true,
		lanes,
	};
}
/**
 * Bucket a flat master list into swimlane rows of lanes.
 *
 * Every declared row is emitted even when empty. Derived rows follow the
 * first item that names that value. Items with no swimlane value, and items
 * whose value is not in a declared list, share the unassigned row.
 * @param {Array<object>} columns - Lane descriptors `{ id | value, label, … }`.
 * @param {Array<object>} items - Master item list.
 * @param {object} [options] - Grouping knobs.
 * @param {string} [options.laneField] - Item field naming its lane.
 * @param {string} [options.swimlaneField] - Item field naming its swimlane.
 * @param {Array<object>} [options.swimlanes] - Declared rows `{ id, label, collapsed, order }`. Any other key a row declares rides its row.
 * @param {Function} [options.decorate] - Forwarded to `groupIntoLanes`.
 * @param {Function} [options.accept] - Forwarded to `groupIntoLanes`.
 * @param {string} [options.unassignedLabel] - Label of the unassigned row when no declared row names it. Default UNASSIGNED_SWIMLANE_LABEL.
 * @returns {Array<{id: string, label: string, count: number, collapsed: boolean, lanes: Array<object>}>} Rows.
 */
export function groupIntoGrid(columns, items, options = {}) {
	const field = options.swimlaneField || '';
	const laneField = options.laneField || DEFAULT_LANE_FIELD;
	const decorate = options.decorate;
	const accept = options.accept;
	const unassignedLabel = options.unassignedLabel || UNASSIGNED_SWIMLANE_LABEL;
	const columnList = isArray(columns) ? columns : [];
	const itemList = isArray(items) ? items : [];
	const grouped = bucketSwimlanes(itemList, field);
	const buckets = grouped.buckets;
	const values = grouped.values;
	const declared = isArray(options.swimlanes) ? options.swimlanes : null;
	const rows = [];
	const known = new Set();
	const emitted = new Set();
	if (declared) {
		const ordered = [];
		const declaredCount = declared.length;
		for (let index = 0; index < declaredCount; index += 1) {
			const entry = declared[index];
			ordered.push({
				entry,
				index,
				order: entry?.order,
			});
		}
		ordered.sort(compareDeclared);
		const orderedCount = ordered.length;
		for (let index = 0; index < orderedCount; index += 1) {
			known.add(swimlaneIdOf(ordered[index].entry, ordered[index].index));
		}
		for (let index = 0; index < orderedCount; index += 1) {
			const record = ordered[index];
			const rowId = swimlaneIdOf(record.entry, record.index);
			if (emitted.has(rowId)) {
				continue;
			}
			emitted.add(rowId);
			const entry = record.entry;
			const label = entry?.label || (rowId === UNASSIGNED_SWIMLANE_ID ? unassignedLabel : rowId);
			const matched = rowItems(itemList, buckets, values, rowId, known);
			rows.push(buildRow(
				rowId,
				label,
				entry?.collapsed === true,
				columnList,
				matched,
				laneField,
				decorate,
				accept,
				entry
			));
		}
	} else {
		const seenIds = [];
		for (const rowId of buckets.keys()) {
			seenIds.push(rowId);
		}
		const seenCount = seenIds.length;
		for (let index = 0; index < seenCount; index += 1) {
			const rowId = seenIds[index];
			if (rowId === UNASSIGNED_SWIMLANE_ID || known.has(rowId)) {
				continue;
			}
			known.add(rowId);
			const matched = rowItems(itemList, buckets, values, rowId, null);
			rows.push(buildRow(rowId, rowId, false, columnList, matched, laneField, decorate, accept));
		}
	}
	if (known.has(UNASSIGNED_SWIMLANE_ID)) {
		return rows;
	}
	const unassigned = rowItems(itemList, buckets, values, UNASSIGNED_SWIMLANE_ID, known);
	if (unassigned.length === 0) {
		return rows;
	}
	rows.push(buildRow(
		UNASSIGNED_SWIMLANE_ID,
		unassignedLabel,
		false,
		columnList,
		unassigned,
		laneField,
		decorate,
		accept
	));
	return rows;
}
/**
 * Id of a column-group descriptor. The label is the fallback so a group
 * written as `{ label, columns }` still has a stable id.
 * @param {object} entry - Group descriptor.
 * @param {number} index - Position.
 * @returns {string} Group id.
 */
export function columnGroupId(entry, index) {
	if (!entry) {
		return String(index);
	}
	if (entry.id != null && String(entry.id) !== '') {
		return String(entry.id);
	}
	if (entry.label) {
		return String(entry.label);
	}
	return String(index);
}
/**
 * The group descriptor whose id is `id`, using the same id rule as the bands.
 * @param {Array<object>} groups - Column group descriptors.
 * @param {string} id - Group id.
 * @returns {object|null} The descriptor, or null.
 */
export function findColumnGroup(groups, id) {
	const declared = isArray(groups) ? groups : [];
	const needle = String(id);
	const declaredCount = declared.length;
	for (let index = 0; index < declaredCount; index += 1) {
		if (columnGroupId(declared[index], index) === needle) {
			return declared[index];
		}
	}
	return null;
}
/**
 * The group each column belongs to, by column id. The first group to name a
 * column wins, so a column is never in two.
 * @param {Array<object>} [groups] - Column group descriptors.
 * @returns {Map<string, {id: string, label: string, color: string, icon: string, wipLimit: number}>} Column id to its group.
 */
function columnOwners(groups) {
	const owners = new Map();
	const declared = isArray(groups) ? groups : [];
	const declaredCount = declared.length;
	for (let groupIndex = 0; groupIndex < declaredCount; groupIndex += 1) {
		const group = declared[groupIndex];
		const members = isArray(group?.columns) ? group.columns : [];
		const limit = group?.wipLimit;
		const info = {
			id: columnGroupId(group, groupIndex),
			label: group?.label || columnGroupId(group, groupIndex),
			color: group?.color ? String(group.color) : '',
			icon: group?.icon ? String(group.icon) : '',
			wipLimit: typeof limit === 'number' && Number.isFinite(limit) && limit >= 0 ? limit : -1,
		};
		const memberCount = members.length;
		for (let memberIndex = 0; memberIndex < memberCount; memberIndex += 1) {
			const key = String(members[memberIndex]);
			if (!owners.has(key)) {
				owners.set(key, info);
			}
		}
	}
	return owners;
}
/**
 * The group of the column at `index`, or undefined for a column in none.
 * @param {Array<object>} columns - Column descriptors, board order.
 * @param {Map<string, object>} owners - From columnOwners.
 * @param {number} index - Position.
 * @returns {object|undefined} The group.
 */
function ownerAt(columns, owners, index) {
	return owners.get(laneIdOf(columns[index], index));
}
/**
 * Header bands over the grouped columns, in column order. A column in no
 * group gets no band: `start` is the band's first grid line, so a header
 * sits over its own lanes and nothing is painted over the rest.
 *
 * A group spans only consecutive columns. A member that sits on the other
 * side of a non-member becomes its own band, so a header never covers a lane
 * it does not own; gatherGroupColumns keeps members together. A band is
 * collapsed when every column under it is. No declared groups, or none that
 * names a visible column, returns an empty list, so the board paints no
 * header row.
 * @param {Array<object>} columns - Visible lane descriptors, board order.
 * @param {Array<object>} [groups] - `{ id?, label, columns, color?, icon?, wipLimit? }`. icon is a ui-icon name painted before the label.
 * @returns {Array<{key: string, id: string, label: string, color: string, icon: string, wipLimit: number, collapsed: boolean, start: number, span: number, columnIds: Array<string>}>} Bands.
 */
export function groupColumnBands(columns, groups) {
	const list = isArray(columns) ? columns : [];
	const owners = columnOwners(groups);
	const bands = [];
	if (list.length === 0 || owners.size === 0) {
		return bands;
	}
	const columnCount = list.length;
	let cursor = 0;
	while (cursor < columnCount) {
		const info = ownerAt(list, owners, cursor);
		if (!info) {
			cursor += 1;
			continue;
		}
		const columnIds = [laneIdOf(list[cursor], cursor)];
		let collapsed = list[cursor]?.collapsed === true;
		let next = cursor + 1;
		while (next < columnCount && ownerAt(list, owners, next) === info) {
			columnIds.push(laneIdOf(list[next], next));
			collapsed = collapsed && list[next]?.collapsed === true;
			next += 1;
		}
		bands.push({
			key: `${info.id}:${columnIds[0]}`,
			id: info.id,
			label: info.label,
			color: info.color,
			icon: info.icon,
			wipLimit: info.wipLimit,
			collapsed,
			start: cursor + 1,
			span: columnIds.length,
			columnIds,
		});
		cursor = next;
	}
	return bands;
}
/**
 * The columns with each group's members side by side, as tabs sit: a group's
 * members move up to its first member, in the order they had, and every other
 * column keeps its order. Null when they already sit together, so a caller
 * writes nothing, and a reorder can be checked with it.
 * @param {Array<object>} columns - Column descriptors, board order.
 * @param {Array<object>} [groups] - Column group descriptors.
 * @returns {Array<object>|null} The gathered order, or null when nothing moves.
 */
export function gatherGroupColumns(columns, groups) {
	const list = isArray(columns) ? columns : [];
	const owners = columnOwners(groups);
	if (owners.size === 0) {
		return null;
	}
	const count = list.length;
	const members = new Map();
	for (let index = 0; index < count; index += 1) {
		const info = ownerAt(list, owners, index);
		if (!info) {
			continue;
		}
		if (!members.has(info)) {
			members.set(info, []);
		}
		members.get(info).push(list[index]);
	}
	const order = [];
	const placed = new Set();
	for (let index = 0; index < count; index += 1) {
		const info = ownerAt(list, owners, index);
		if (!info) {
			order.push(list[index]);
			continue;
		}
		if (placed.has(info)) {
			continue;
		}
		placed.add(info);
		const run = members.get(info);
		const runCount = run.length;
		for (let runIndex = 0; runIndex < runCount; runIndex += 1) {
			order.push(run[runIndex]);
		}
	}
	for (let index = 0; index < count; index += 1) {
		if (order[index] !== list[index]) {
			return order;
		}
	}
	return null;
}
/**
 * Where a reorder of the column at `fromIndex`, aimed at `toIndex`, may land
 * once groups have their say. A member stays inside its group's run. A column
 * in no group never lands between two members: an aim inside a run carries
 * on in `step`'s direction to the slot past it. The slot is the index the
 * column holds after the move, as a plain splice reorder places it. Members
 * are expected to sit together (gatherGroupColumns).
 * @param {Array<object>} columns - Column descriptors, board order.
 * @param {Array<object>} [groups] - Column group descriptors.
 * @param {number} fromIndex - The column that moves.
 * @param {number} toIndex - The slot aimed at.
 * @param {number} step - 1 or -1: the way the aim travels.
 * @returns {number} The slot it may land in.
 */
export function groupLandingSlot(columns, groups, fromIndex, toIndex, step) {
	const list = isArray(columns) ? columns : [];
	const owners = columnOwners(groups);
	const count = list.length;
	if (owners.size === 0 || fromIndex < 0 || fromIndex >= count) {
		return toIndex;
	}
	const own = ownerAt(list, owners, fromIndex);
	if (own) {
		let low = fromIndex;
		while (low > 0 && ownerAt(list, owners, low - 1) === own) {
			low -= 1;
		}
		let high = fromIndex;
		while (high < count - 1 && ownerAt(list, owners, high + 1) === own) {
			high += 1;
		}
		return Math.min(Math.max(toIndex, low), high);
	}
	let cursor = 0;
	while (cursor < count) {
		const info = ownerAt(list, owners, cursor);
		let end = cursor;
		if (info) {
			while (end < count - 1 && ownerAt(list, owners, end + 1) === info) {
				end += 1;
			}
			// The slots that would split this run: the run shifts down one when the column comes from before it.
			const first = fromIndex < cursor ? cursor : cursor + 1;
			const last = fromIndex < cursor ? end - 1 : end;
			if (toIndex >= first && toIndex <= last) {
				return step > 0 ? last + 1 : first - 1;
			}
		}
		cursor = end + 1;
	}
	return toIndex;
}
/*
 * A column that holds its place when others reorder: pinned (frozen at the
 * inline start), locked, or archived (off the board, its slot kept for a
 * restore). The rest flow around them, and none is ever the column that
 * moves. Only locked also refuses cards and edits.
 *
 * The check runs on the slot a reorder resolves to, never the requested one:
 * dropping Todo on a pinned Doing snaps to the next free slot, and a locked
 * Done there must not be the column that moves.
 */
export function columnHoldsPlace(column) {
	return column?.pinned === true || column?.locked === true || column?.archived === true;
}
/**
 * The groups with `laneId` taken out of the first group that names it.
 * That group is a shallow copy with a new columns array. Every other group
 * is the same object. A non-array, or a lane no group names, is `groups`.
 * @param {Array<object>|*} groups - Column group descriptors.
 * @param {string|number} laneId - Lane taken out.
 * @returns {Array<object>|*} The groups, or `groups` itself when nothing changes.
 */
export function groupsWithout(groups, laneId) {
	if (!isArray(groups)) {
		return groups;
	}
	const key = String(laneId);
	const declaredCount = groups.length;
	for (let index = 0; index < declaredCount; index += 1) {
		const group = groups[index];
		const members = isArray(group?.columns) ? group.columns : [];
		const memberCount = members.length;
		const columns = [];
		let named = false;
		for (let memberIndex = 0; memberIndex < memberCount; memberIndex += 1) {
			if (String(members[memberIndex]) === key) {
				named = true;
				continue;
			}
			columns.push(members[memberIndex]);
		}
		if (!named) {
			continue;
		}
		const next = groups.slice();
		next[index] = {
			...group,
			columns,
		};
		return next;
	}
	return groups;
}
/**
 * Whether `order` is the same descriptors in the same places.
 * @param {Array<object>} order - Candidate.
 * @param {Array<object>} current - Board order.
 * @returns {boolean} True when every index is the same object.
 */
function sameColumnOrder(order, current) {
	const count = order.length;
	if (current.length !== count) {
		return false;
	}
	for (let index = 0; index < count; index += 1) {
		if (order[index] !== current[index]) {
			return false;
		}
	}
	return true;
}
/**
 * Where the run's first column sits.
 * @param {Array<object>} order - Candidate order.
 * @param {object} lead - The run's first descriptor.
 * @returns {number} Its index.
 */
function runStartIndex(order, lead) {
	const count = order.length;
	for (let index = 0; index < count; index += 1) {
		if (order[index] === lead) {
			return index;
		}
	}
	return 0;
}
/**
 * Sort key for a run placement: the index of the run's first column.
 * @param {{index: number}} left - One placement.
 * @param {{index: number}} right - Another.
 * @returns {number} Order.
 */
function compareRunPlacement(left, right) {
	return left.index - right.index;
}
/**
 * Every order one group's run can take as a single block.
 * Empty when the group is missing, it owns no column on the board, or any
 * column it owns holds its place. Held columns keep their index. A candidate
 * that splits a group, or that is already the board order, is left out.
 * @param {Array<object>} columns - Column descriptors, board order.
 * @param {Array<object>} [groups] - Column group descriptors.
 * @param {string|number} groupId - Group whose run moves.
 * @returns {Array<{order: Array<object>, index: number}>} Placements, earliest run first.
 */
export function groupRunPlacements(columns, groups, groupId) {
	if (!findColumnGroup(groups, groupId)) {
		return [];
	}
	const list = isArray(columns) ? columns : [];
	const owners = columnOwners(groups);
	const key = String(groupId);
	const run = [];
	const free = [];
	const freeIndexes = [];
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		const column = list[index];
		const owned = ownerAt(list, owners, index)?.id === key;
		if (owned && columnHoldsPlace(column)) {
			return [];
		}
		if (owned) {
			run.push(column);
		}
		if (columnHoldsPlace(column)) {
			continue;
		}
		free.push(column);
		freeIndexes.push(index);
	}
	const runCount = run.length;
	if (runCount === 0) {
		return [];
	}
	const rest = [];
	const freeCount = free.length;
	for (let index = 0; index < freeCount; index += 1) {
		const column = free[index];
		let inRun = false;
		for (let runIndex = 0; runIndex < runCount; runIndex += 1) {
			if (run[runIndex] === column) {
				inRun = true;
				break;
			}
		}
		if (!inRun) {
			rest.push(column);
		}
	}
	const placements = [];
	const restCount = rest.length;
	for (let place = 0; place <= restCount; place += 1) {
		const sequence = [];
		for (let index = 0; index < place; index += 1) {
			sequence.push(rest[index]);
		}
		for (let runIndex = 0; runIndex < runCount; runIndex += 1) {
			sequence.push(run[runIndex]);
		}
		for (let index = place; index < restCount; index += 1) {
			sequence.push(rest[index]);
		}
		const candidate = list.slice();
		const sequenceCount = sequence.length;
		for (let index = 0; index < sequenceCount; index += 1) {
			candidate[freeIndexes[index]] = sequence[index];
		}
		if (gatherGroupColumns(candidate, groups) !== null) {
			continue;
		}
		if (sameColumnOrder(candidate, list)) {
			continue;
		}
		placements.push({
			order: candidate,
			index: runStartIndex(candidate, run[0]),
		});
	}
	placements.sort(compareRunPlacement);
	return placements;
}
