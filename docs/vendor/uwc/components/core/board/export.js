/*
	DESCRIPTION: Plain-data export for lane boards. JSON and CSV are built from
	the master arrays the board already holds. Nothing here reads a card's
	shadow, and nothing starts a download — the host saves the string.
	ui-ai-export is a chat transcript (author, content, markdown headings,
	and it clicks its own download). It is not a serializer for columns and
	tasks, so this module does not call it.
	── USAGE ────────────────────────────────────────────────────────────
	  exportDocument(columns, items, swimlanes, exportedAt, columnGroups, { createdAt, createdBy })
	  exportCsv(items, { fields, delimiter, includeHeader, arrayJoiner })
	  serializeBoard({ columns, items, swimlanes, ... })
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-09-22
*/
import { isArray, isPlainObject } from '../utilities.js';
const BASE_FIELDS = [
	'id',
	'label',
	'description',
	'priority',
	'tags',
	'assignee',
	'badge',
];
/**
 * A JSON-safe copy. Functions and undefined drop out. Proxies become plain
 * objects, which is what a host can store.
 * @param {*} value - Board data.
 * @returns {*} Plain data, or null when the value cannot be expressed.
 */
export function plainData(value) {
	if (value == null) {
		return value;
	}
	const text = JSON.stringify(value);
	if (typeof text !== 'string') {
		return null;
	}
	return JSON.parse(text);
}
/**
 * Plain copy of `incoming` that keeps function-valued fields from the live
 * list when the same id is already on the board. cardComponent is a class,
 * not export data; a round-trip must not drop it.
 * @param {Array<object>} live - Current descriptors.
 * @param {Array<object>} incoming - Document descriptors.
 * @returns {Array<object>} Next list.
 */
export function restoreList(live, incoming) {
	const next = plainData(incoming) || [];
	const prior = isArray(live) ? live : [];
	const byId = {};
	const priorCount = prior.length;
	for (let index = 0; index < priorCount; index += 1) {
		byId[entryId(prior[index], index)] = prior[index];
	}
	const nextCount = next.length;
	for (let index = 0; index < nextCount; index += 1) {
		const kept = byId[entryId(next[index], index)];
		if (!kept) {
			continue;
		}
		const keys = Object.keys(kept);
		const keyCount = keys.length;
		for (let keyIndex = 0; keyIndex < keyCount; keyIndex += 1) {
			const key = keys[keyIndex];
			if (typeof kept[key] === 'function' && next[index][key] == null) {
				next[index][key] = kept[key];
			}
		}
	}
	return next;
}
/**
 * Descriptor id, including an explicit empty string (the unassigned swimlane).
 * @param {object} entry - Column or swimlane descriptor.
 * @param {number} index - Fallback position.
 * @returns {string} Id.
 */
function entryId(entry, index) {
	if (!entry) {
		return String(index);
	}
	if (entry.id != null) {
		return String(entry.id);
	}
	if (entry.value != null) {
		return String(entry.value);
	}
	return String(index);
}
/**
 * Ids whose descriptor is collapsed.
 * @param {Array<object>} list - Columns or swimlanes.
 * @returns {Array<string>} Collapsed ids.
 */
function collapsedIds(list) {
	const ids = [];
	if (!isArray(list)) {
		return ids;
	}
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		if (list[index]?.collapsed === true) {
			ids.push(entryId(list[index], index));
		}
	}
	return ids;
}
/**
 * The board's owned data, plain. A later restore of this object puts back
 * columns, cards, swimlanes, order, selection, and focus.
 * @param {object} source - The fields the board contributes.
 * @returns {object} Plain document.
 */
export function serializeBoard(source) {
	const body = isPlainObject(source) ? source : {};
	const swimlanes = body.swimlanes == null ? null : plainData(body.swimlanes);
	return {
		// When the board was made and by whom: host data, '' while the board names none.
		createdAt: body.createdAt ?? '',
		createdBy: body.createdBy ?? '',
		columns: plainData(body.columns) || [],
		items: plainData(body.items) || [],
		swimlanes,
		columnGroups: body.columnGroups == null ? null : plainData(body.columnGroups),
		swimlaneWipLimits: body.swimlaneWipLimits == null ? null : plainData(body.swimlaneWipLimits),
		// The board's own notes. A lane's, a row's and a card's ride inside their own entries.
		notes: plainData(body.notes) || [],
		laneField: body.laneField || 'lane',
		swimlaneField: body.swimlaneField || '',
		dataKey: body.dataKey || 'id',
		collapsedColumnIds: collapsedIds(body.columns),
		collapsedSwimlaneIds: collapsedIds(body.swimlanes),
		// Per-cell overrides in a swimlane grid: { laneId, swimlaneId, collapsed }.
		collapsedCells: plainData(body.collapsedCells) || [],
		selectedCardIds: plainData(body.selectedCardIds) || [],
		focusedCardId: body.focusedCardId || '',
		timestamp: body.timestamp || new Date().toISOString(),
	};
}
/**
 * H1. Bound source, not the filtered view: `items` is the master list.
 * @param {Array<object>} columns - Column descriptors.
 * @param {Array<object>} items - Master cards.
 * @param {Array<object>|null} swimlanes - Declared rows, or null.
 * @param {string} exportedAt - ISO time.
 * @param {Array<object>|null} [columnGroups] - Lane groups, or null when unset.
 * @param {{createdAt?: string|number, createdBy?: string}} [board] - When the board was made and by whom.
 * @returns {{columns: Array, tasks: Array, swimlanes: Array|null, columnGroups: Array|null, createdAt: string|number, createdBy: string, exportedAt: string}} Document.
 */
export function exportDocument(columns, items, swimlanes, exportedAt, columnGroups, board) {
	return {
		columns: plainData(columns) || [],
		tasks: plainData(items) || [],
		swimlanes: swimlanes == null ? null : plainData(swimlanes),
		columnGroups: columnGroups == null ? null : plainData(columnGroups),
		createdAt: board?.createdAt ?? '',
		createdBy: board?.createdBy ?? '',
		exportedAt,
	};
}
/**
 * Whether `fields` already names `field`.
 * @param {Array<string>} fields - Chosen columns.
 * @param {string} field - Candidate.
 * @returns {boolean} Whether it is present.
 */
function hasField(fields, field) {
	const count = fields.length;
	for (let index = 0; index < count; index += 1) {
		if (fields[index] === field) {
			return true;
		}
	}
	return false;
}
/**
 * CSV columns. An explicit `fields` list wins. Otherwise id, the lane field,
 * the swimlane field, then the built-in card fields.
 * @param {object} options - Export options.
 * @param {string} laneField - Lane field name.
 * @param {string} swimlaneField - Swimlane field name, or ''.
 * @returns {Array<string>} Column names.
 */
function csvFields(options, laneField, swimlaneField, archivedField) {
	if (isArray(options.fields) && options.fields.length > 0) {
		const chosen = [];
		const count = options.fields.length;
		for (let index = 0; index < count; index += 1) {
			chosen.push(String(options.fields[index]));
		}
		return chosen;
	}
	const fields = ['id'];
	if (laneField && hasField(fields, laneField) !== true) {
		fields.push(laneField);
	}
	if (swimlaneField && hasField(fields, swimlaneField) !== true) {
		fields.push(swimlaneField);
	}
	const baseCount = BASE_FIELDS.length;
	for (let index = 0; index < baseCount; index += 1) {
		if (hasField(fields, BASE_FIELDS[index]) !== true) {
			fields.push(BASE_FIELDS[index]);
		}
	}
	if (archivedField && hasField(fields, archivedField) !== true) {
		fields.push(archivedField);
	}
	return fields;
}
/**
 * One array entry as cell text. A string or number is itself. An object is
 * its name, else its label, else its id, else JSON. Callers drop null.
 * @param {*} entry - One array member.
 * @returns {string} Text for the joiner.
 */
function arrayEntryText(entry) {
	if (typeof entry === 'string' || typeof entry === 'number') {
		return String(entry);
	}
	if (isPlainObject(entry)) {
		if (entry.name != null) {
			return String(entry.name);
		}
		if (entry.label != null) {
			return String(entry.label);
		}
		if (entry.id != null) {
			return String(entry.id);
		}
	}
	const text = JSON.stringify(entry);
	if (typeof text !== 'string') {
		return '';
	}
	return text;
}
/**
 * One CSV cell. Arrays join as text. Delimiter, quote, and newline are quoted.
 * @param {*} value - Field value.
 * @param {string} delimiter - Column separator.
 * @param {string} joiner - Separator inside an array field.
 * @returns {string} Cell text.
 */
function csvCell(value, delimiter, joiner) {
	let text = '';
	if (value == null) {
		text = '';
	} else if (isArray(value)) {
		const parts = [];
		const count = value.length;
		for (let index = 0; index < count; index += 1) {
			const entry = value[index];
			if (entry == null) {
				continue;
			}
			parts.push(arrayEntryText(entry));
		}
		text = parts.join(joiner);
	} else if (typeof value === 'object') {
		text = JSON.stringify(value);
	} else {
		text = String(value);
	}
	const quote = text.includes('"') || text.includes('\n') || text.includes('\r') || text.includes(delimiter);
	if (quote) {
		return `"${text.replaceAll('"', '""')}"`;
	}
	return text;
}
/**
 * H2. Master items, one row each, in master order.
 * @param {Array<object>} items - Master cards.
 * @param {object} [options] - fields, delimiter, includeHeader, arrayJoiner.
 * @param {string} [laneField] - Lane field to include by default.
 * @param {string} [swimlaneField] - Swimlane field to include by default.
 * @param {string} [archivedField] - Archive flag field to include by default.
 * @returns {string} CSV text.
 */
export function exportCsv(items, options = {}, laneField = 'lane', swimlaneField = '', archivedField = '') {
	const settings = isPlainObject(options) ? options : {};
	const delimiter = typeof settings.delimiter === 'string' && settings.delimiter !== '' ? settings.delimiter : ',';
	const joiner = typeof settings.arrayJoiner === 'string' ? settings.arrayJoiner : '|';
	const fields = csvFields(settings, laneField, swimlaneField, archivedField);
	const fieldCount = fields.length;
	const lines = [];
	if (settings.includeHeader !== false) {
		const header = [];
		for (let index = 0; index < fieldCount; index += 1) {
			header.push(csvCell(fields[index], delimiter, joiner));
		}
		lines.push(header.join(delimiter));
	}
	const list = isArray(items) ? items : [];
	const rowCount = list.length;
	for (let row = 0; row < rowCount; row += 1) {
		const entry = list[row] || {};
		const cells = [];
		for (let index = 0; index < fieldCount; index += 1) {
			cells.push(csvCell(entry[fields[index]], delimiter, joiner));
		}
		lines.push(cells.join(delimiter));
	}
	return lines.join('\n');
}
/**
 * A move field as text. Absent stays empty.
 * @param {*} value - Field from the move descriptor.
 * @returns {string} Text.
 */
function auditText(value) {
	if (value == null) {
		return '';
	}
	return String(value);
}
/**
 * Stamp a plain audit entry on a history command. The command stays the only
 * record; undo moves it, it does not drop the entry.
 * @param {object} command - From BoardHistory.commit.
 * @param {object} move - The descriptor commitMove saw.
 * @param {string} [stampedAt] - ISO time. Defaults to now.
 * @returns {object|null} The entry, or null.
 */
export function stampAudit(command, move, stampedAt) {
	if (!command) {
		return null;
	}
	const stamped = stampedAt || new Date().toISOString();
	const ids = [];
	if (isArray(move?.ids)) {
		const count = move.ids.length;
		for (let index = 0; index < count; index += 1) {
			ids.push(String(move.ids[index]));
		}
	}
	command.at = stamped;
	command.audit = {
		at: stamped,
		kind: move?.kind || command.label || '',
		id: auditText(move?.id),
		from: auditText(move?.from),
		to: auditText(move?.to),
		swimlaneFrom: auditText(move?.swimlaneFrom),
		swimlaneTo: auditText(move?.swimlaneTo),
		ids,
		bag: command.bag || 'items',
		label: command.label || '',
	};
	return command.audit;
}
/**
 * Project commands into audit rows. `undone` marks commands sitting on the
 * redo side. Commands with no entry are skipped.
 * @param {Array<object>} done - Applied commands, oldest first.
 * @param {Array<object>} undone - Reversed commands.
 * @returns {Array<object>} Rows ordered by time.
 */
export function auditRows(done, undone) {
	const rows = [];
	appendAudit(done, false, rows);
	appendAudit(undone, true, rows);
	rows.sort(compareAudit);
	return rows;
}
/**
 * Copy one side of the stack into `rows`.
 * @param {Array<object>} commands - History commands.
 * @param {boolean} undone - Whether these commands are on the redo side.
 * @param {Array<object>} rows - Output.
 * @returns {void}
 */
function appendAudit(commands, undone, rows) {
	if (!isArray(commands)) {
		return;
	}
	const count = commands.length;
	for (let index = 0; index < count; index += 1) {
		const entry = commands[index]?.audit;
		if (!entry) {
			continue;
		}
		rows.push({
			at: entry.at,
			kind: entry.kind,
			id: entry.id,
			from: entry.from,
			to: entry.to,
			swimlaneFrom: entry.swimlaneFrom,
			swimlaneTo: entry.swimlaneTo,
			ids: isArray(entry.ids) ? entry.ids.slice() : [],
			bag: entry.bag,
			label: entry.label,
			undone,
		});
	}
}
/**
 * Time order. Equal timestamps keep insertion order (sort is stable).
 * @param {object} left - An audit row.
 * @param {object} right - An audit row.
 * @returns {number} Sort delta.
 */
function compareAudit(left, right) {
	if (left.at === right.at) {
		return 0;
	}
	if (left.at < right.at) {
		return -1;
	}
	return 1;
}
/**
 * Drop audit entries off commands. The undo delta stays.
 * @param {Array<object>} commands - History commands.
 * @returns {void}
 */
export function clearAuditEntries(commands) {
	if (!isArray(commands)) {
		return;
	}
	const count = commands.length;
	for (let index = 0; index < count; index += 1) {
		const command = commands[index];
		if (!command) {
			continue;
		}
		command.audit = null;
	}
}
