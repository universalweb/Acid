/*
	DESCRIPTION: The move gate — ONE predicate consulted before any lane board
	commits a move. Read-only boards, declarative transition rules, WIP limits and
	a caller's own veto are not four features; they are four answers to the same
	question, asked at the same instant, and a board that grew four separate
	checks would ask it four times in four places and disagree with itself.
	A MOVE is the unit both boards mutate through: an item changing lane, ordinal
	position, or time. `from === to` is an in-lane reorder — it moves no work
	between lanes, so it can never breach a WIP limit or a transition rule, and
	the gate says so rather than making every caller remember it.
	`kind: 'column-reorder'` is the same idea at the other axis: the lanes
	themselves change order, no work enters or leaves a lane, so WIP and
	transitions are skipped. readOnly and canMove still apply.
	An item with `locked: true` holds its place: every position move of it is
	refused (rule 'locked'), while edits pass so it can be unlocked.
	WHY IT IS SYNCHRONOUS
	  Async validators exist and confirm dialogs before a move lands.
	  Those are deliberately NOT here: making the verdict a promise would make
	  every drop path async, and a pointer-driven drop cannot wait — it would have
	  to paint the move, then rip it back out. The honest shape for that is
	  optimistic apply plus a rollback, which is what the command stack is for.
	  `confirmOnEnter` therefore marks an ALLOWED verdict; it does not wait.
	  This gate stays a pure function so a drag can consult it mid-flight.
	WORDS
	  Every refusal names its sentence: `word` is its MOVE_WORDS key and
	  `params` the values its numbered slots take. `reason` is that sentence
	  in the default words. A board that renames its words fills its own
	  sentence from the same key and params. A caller's veto string has no
	  word: it is already the caller's own sentence.
	── USAGE ────────────────────────────────────────────────────────────
	  const verdict = evaluateMove({ from: 'todo', to: 'doing', item }, {
	    wipLimits: { doing: 3 },
	    transitions: { todo: ['doing'], doing: ['todo', 'done'] },
	  }, lanes);
	  if (!verdict.allowed) { return; }
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-08-30
*/
import { fillText } from '../format/text.js';
import { isArray, isPlainObject } from '../utilities.js';
/* The verdict every allowed move returns. Frozen — it is handed out repeatedly
   and a caller writing to it would poison every later answer. */
export const MOVE_OK = Object.freeze({
	allowed: true,
	reason: '',
});
/*
 * The words of a move, shared by every lane board: each sentence the gate
 * refuses with, by the key a refusal names as `word`, and the sentence a
 * keyboard grab says when a move ends without moving anything.
 */
export const MOVE_WORDS = Object.freeze({
	refuseNoMove: 'No move to evaluate.',
	refuseReadOnly: 'This board is read-only.',
	refuseEditing: 'Editing is not allowed.',
	refuseCreating: 'Creating is not allowed.',
	refuseDeleting: 'Deleting is not allowed.',
	refuseColumnReorder: 'Columns cannot be reordered.',
	refuseDragging: 'Dragging is not allowed.',
	refuseCardLocked: 'This card is locked.',
	refuseLeave: 'Cards cannot leave {0}.',
	refuseEnter: 'Cards cannot enter {0}.',
	refuseTransition: 'Moving from {0} to {1} is not allowed.',
	refuseWip: '{0} is at its limit of {1}.',
	refuseRequired: '{0} requires {1}.',
	refuseVeto: 'This move was refused.',
	moveCancelled: 'Move cancelled.',
});
/* Params of a sentence with no slots. Shared and frozen: a refusal hands it out. */
const NO_PARAMS = Object.freeze([]);
/**
 * Build a refusal. Separate from MOVE_OK so the reason is always a string a
 * caller can surface, never an empty verdict nobody can explain to a user.
 * @param {string} rule - Which rule refused ('read-only', 'transition', 'wip', 'validation', 'veto', an access flag).
 * @param {string} reason - Human-readable explanation.
 * @param {object} [extra] - Fields that belong to this rule only, such as failedFields.
 * @returns {{allowed: boolean, rule: string, reason: string}} Refusal verdict.
 */
function refuse(rule, reason, extra) {
	return {
		allowed: false,
		rule,
		reason,
		...extra,
	};
}
/**
 * A refusal in one of the gate's sentences. `word` and `params` let a board
 * say it in a host's words; `reason` is the default sentence.
 * @param {string} rule - Which rule refused.
 * @param {string} word - The sentence's key in MOVE_WORDS.
 * @param {Array<*>} [params] - Values for the sentence's numbered slots.
 * @param {object} [extra] - Fields that belong to this rule only, such as failedFields.
 * @returns {{allowed: boolean, rule: string, reason: string, word: string, params: Array<*>}} Refusal verdict.
 */
function refuseWord(rule, word, params, extra) {
	const slots = params ?? NO_PARAMS;
	return refuse(rule, fillText(MOVE_WORDS[word], ...slots), {
		word,
		params: slots,
		...extra,
	});
}
/**
 * How many items a lane holds right now.
 * @param {Array<{id: string, items: Array}>} lanes - Current lanes.
 * @param {string} laneId - Lane to count.
 * @returns {number} Item count, 0 when the lane is unknown.
 */
export function laneCount(lanes, laneId) {
	if (!isArray(lanes)) {
		return 0;
	}
	const needle = String(laneId);
	const count = lanes.length;
	for (let index = 0; index < count; index += 1) {
		const lane = lanes[index];
		if (lane && String(lane.id) === needle) {
			return isArray(lane.items) ? lane.items.length : 0;
		}
	}
	return 0;
}
/**
 * The WIP cap declared for a lane, or -1 when it has none.
 *
 * A cap can be declared per lane (`{ doing: 3 }`) or as a bare number, which
 * caps EVERY lane — the common case for a board that just wants one ceiling.
 * @param {object|number} limits - Cap declaration.
 * @param {string} laneId - Lane being entered.
 * @returns {number} The cap, or -1 for uncapped.
 */
export function wipLimitFor(limits, laneId) {
	if (typeof limits === 'number') {
		return Number.isFinite(limits) && limits >= 0 ? limits : -1;
	}
	if (!isPlainObject(limits)) {
		return -1;
	}
	const declared = limits[laneId];
	if (typeof declared !== 'number' || !Number.isFinite(declared) || declared < 0) {
		return -1;
	}
	return declared;
}
/**
 * The WIP refusal for one more item entering a lane, or null while it has room.
 * The gate asks it for every move that changes lane; a board whose lanes also
 * count per day asks it for a move into another day of the same lane.
 * @param {object|number} wipLimits - Cap declaration (wipLimitFor).
 * @param {Array<{id: string, items: Array}>} lanes - Lanes to count.
 * @param {string} laneId - Lane being entered.
 * @returns {{allowed: boolean, rule: string, reason: string}|null} Refusal, or null.
 */
export function wipRefusal(wipLimits, lanes, laneId) {
	const limit = wipLimitFor(wipLimits, laneId);
	if (limit >= 0 && laneCount(lanes, laneId) >= limit) {
		return refuseWord('wip', 'refuseWip', [
			laneId,
			limit,
		]);
	}
	return null;
}
/**
 * Whether `map[key]` lists `needle`. A missing map or a missing key is open.
 * An empty list seals that key. Shared by both transition directions.
 * @param {object} map - Lane id to allowed ids.
 * @param {string} key - Lane the rule is keyed by.
 * @param {string} needle - The other lane.
 * @returns {boolean} Whether the pair is allowed.
 */
function listAllows(map, key, needle) {
	if (!isPlainObject(map)) {
		return true;
	}
	const allowed = map[key];
	if (!isArray(allowed)) {
		return true;
	}
	const want = String(needle);
	const count = allowed.length;
	for (let index = 0; index < count; index += 1) {
		if (String(allowed[index]) === want) {
			return true;
		}
	}
	return false;
}
/**
 * Whether a transition from one lane to another is declared legal.
 *
 * A source with NO entry is unrestricted. Declaring rules for two columns must
 * not silently freeze the other six — a partial rule set is a partial rule set,
 * not a whitelist. Declare an empty array to seal a lane deliberately.
 * @param {object} transitions - Map of source lane to allowed targets.
 * @param {string} from - Lane being left.
 * @param {string} to - Lane being entered.
 * @returns {boolean} Whether the path is allowed.
 */
export function transitionAllowed(transitions, from, to) {
	return listAllows(transitions, from, to);
}
/**
 * Whether either transition map forbids the path: `transitions` is keyed by
 * the lane being left, `transitionsFrom` by the lane being entered.
 * @param {object} rules - The gate's rules.
 * @param {string} from - Lane being left.
 * @param {string} to - Lane being entered.
 * @returns {boolean} True when the move may not take this path.
 */
function transitionSealed(rules, from, to) {
	return listAllows(rules.transitions, from, to) === false || listAllows(rules.transitionsFrom, to, from) === false;
}
/**
 * Whether `laneId` is painted. A hidden column stays in the data array;
 * this only answers the view. Absence of the flag means visible.
 * @param {object} columnAccess - Per-lane `{ canView, canMoveIn, canMoveOut }`.
 * @param {string} laneId - Lane id.
 * @returns {boolean} Whether the lane is shown.
 */
export function columnVisible(columnAccess, laneId) {
	if (!isPlainObject(columnAccess)) {
		return true;
	}
	const entry = columnAccess[String(laneId)];
	if (!isPlainObject(entry)) {
		return true;
	}
	return entry.canView !== false;
}
/**
 * The access flag a move kind is gated by. A plain transfer or reorder is a drag.
 * @param {string} kind - Move kind.
 * @returns {string} Flag on `rules.access`.
 */
function accessFlagFor(kind) {
	if (kind === 'card-update' || kind === 'column-update' || kind === 'swimlane-update') {
		return 'canEdit';
	}
	if (kind === 'card-create' || kind === 'column-create') {
		return 'canCreate';
	}
	if (kind === 'card-delete' || kind === 'column-delete' || kind === 'swimlane-delete') {
		return 'canDelete';
	}
	if (kind === 'column-reorder') {
		return 'canReorderColumns';
	}
	return 'canDrag';
}
/**
 * Refusal rule for an access flag. Hyphenated, like `read-only`.
 * @param {string} flag - Access flag.
 * @returns {string} Rule name.
 */
function accessRule(flag) {
	if (flag === 'canReorderColumns') {
		return 'can-reorder-columns';
	}
	if (flag === 'canEdit') {
		return 'can-edit';
	}
	if (flag === 'canCreate') {
		return 'can-create';
	}
	if (flag === 'canDelete') {
		return 'can-delete';
	}
	return 'can-drag';
}
/**
 * The MOVE_WORDS sentence an access flag refuses with.
 * @param {string} flag - Access flag.
 * @returns {string} Word key.
 */
function accessWord(flag) {
	if (flag === 'canEdit') {
		return 'refuseEditing';
	}
	if (flag === 'canCreate') {
		return 'refuseCreating';
	}
	if (flag === 'canDelete') {
		return 'refuseDeleting';
	}
	if (flag === 'canReorderColumns') {
		return 'refuseColumnReorder';
	}
	return 'refuseDragging';
}
/**
 * True when the lane explicitly blocks `flag`. A missing map or flag allows.
 * @param {object} columnAccess - Per-lane flags.
 * @param {string} laneId - Lane id.
 * @param {string} flag - `canMoveIn` or `canMoveOut`.
 * @returns {boolean} Whether the lane blocks that direction.
 */
function columnBlocks(columnAccess, laneId, flag) {
	if (!isPlainObject(columnAccess)) {
		return false;
	}
	const entry = columnAccess[String(laneId)];
	if (!isPlainObject(entry)) {
		return false;
	}
	return entry[flag] === false;
}
/**
 * Fields on `item` that `requiredFields[laneId]` names and the item does not hold.
 * Null, an empty string, and an empty array are missing. `0` and `false` count as set.
 * @param {object} item - Card being moved.
 * @param {object} requiredFields - Lane id to field names.
 * @param {string} laneId - Lane being entered.
 * @returns {Array<string>} Missing field names, in declared order.
 */
function missingFields(item, requiredFields, laneId) {
	const failed = [];
	if (!isPlainObject(requiredFields)) {
		return failed;
	}
	const names = requiredFields[String(laneId)];
	if (!isArray(names)) {
		return failed;
	}
	const count = names.length;
	for (let index = 0; index < count; index += 1) {
		const field = String(names[index] || '');
		if (field === '') {
			continue;
		}
		const value = item?.[field];
		if (value == null || value === '') {
			failed.push(field);
			continue;
		}
		if (isArray(value) && value.length === 0) {
			failed.push(field);
		}
	}
	return failed;
}
/**
 * Whether entering `laneId` is provisional. The move is still allowed.
 * @param {object} confirmOnEnter - Lane id to `true`.
 * @param {string} laneId - Lane being entered.
 * @returns {boolean} Whether the host must confirm after the apply.
 */
function confirmRequired(confirmOnEnter, laneId) {
	if (!isPlainObject(confirmOnEnter)) {
		return false;
	}
	return confirmOnEnter[String(laneId)] === true;
}
/**
 * The single verdict. Checks run most-fundamental first so the reason a caller
 * shows names the real obstacle: a read-only board is not "over its WIP limit".
 * @param {object} move - `{ item, id, from, to, kind? }`. `from === to` is a
 * reorder. `kind: 'column-reorder'` skips WIP and transitions.
 * @param {object} [rules] - `{ readOnly, access, columnAccess, transitions, transitionsFrom, wipLimits, requiredFields, confirmOnEnter, canMove }`.
 * @param {Array<object>} [lanes] - Current lanes, for counting WIP.
 * @returns {{allowed: boolean, rule?: string, reason: string, confirm?: boolean, failedFields?: Array<string>}} Verdict.
 */
export function evaluateMove(move, rules = {}, lanes = []) {
	if (!move) {
		return refuseWord('invalid', 'refuseNoMove');
	}
	if (rules.readOnly === true) {
		return refuseWord('read-only', 'refuseReadOnly');
	}
	const from = String(move.from ?? '');
	const to = String(move.to ?? '');
	const flag = accessFlagFor(move.kind || '');
	if (isPlainObject(rules.access) && rules.access[flag] === false) {
		return refuseWord(accessRule(flag), accessWord(flag));
	}
	/*
	 * A locked item holds its place: no reorder, no lane change, on either
	 * board. Only position moves are refused. An edit still passes, so the
	 * item can be unlocked again. A batch holding one locked item refuses
	 * whole, because evaluateBatch stops at the first refusal.
	 */
	if (flag === 'canDrag' && move.item?.locked === true) {
		return refuseWord('locked', 'refuseCardLocked');
	}
	/*
	 * An in-lane reorder moves no work between lanes. It cannot breach a WIP cap
	 * (the count is unchanged) and it is not a transition, so both are skipped
	 * rather than being spelled out at every call site. A caller that wants to
	 * forbid reordering still can, through canMove.
	 * Column reorder is the same fact at the other axis: from/to are column
	 * ids, not item lanes, and treating them as a transfer would trip
	 * transitions/WIP that do not apply to shuffling the lanes themselves.
	 * Order once a move does cross: leave-right, enter-right, source transitions,
	 * target transitions, WIP, required fields. Confirmation is not in that
	 * list — it marks an allowed move. The caller's veto is last.
	 */
	const crossesLanes = move.kind !== 'column-reorder' && from !== to;
	if (crossesLanes && columnBlocks(rules.columnAccess, from, 'canMoveOut')) {
		return refuseWord('can-move-out', 'refuseLeave', [from]);
	}
	if (crossesLanes && columnBlocks(rules.columnAccess, to, 'canMoveIn')) {
		return refuseWord('can-move-in', 'refuseEnter', [to]);
	}
	if (crossesLanes && transitionSealed(rules, from, to)) {
		return refuseWord('transition', 'refuseTransition', [
			from,
			to,
		]);
	}
	if (crossesLanes) {
		const overLimit = wipRefusal(rules.wipLimits, lanes, to);
		if (overLimit) {
			return overLimit;
		}
		const failed = missingFields(move.item, rules.requiredFields, to);
		if (failed.length > 0) {
			return refuseWord('validation', 'refuseRequired', [
				to,
				failed.join(', '),
			], {
				failedFields: failed,
			});
		}
	}
	if (typeof rules.canMove === 'function') {
		const verdict = rules.canMove(move);
		if (verdict === false) {
			return refuseWord('veto', 'refuseVeto');
		}
		/* A returned STRING is a refusal carrying its own reason — the shape a
		   caller reaches for when it wants to explain itself. */
		if (typeof verdict === 'string' && verdict !== '') {
			return refuse('veto', verdict);
		}
	}
	if (crossesLanes && confirmRequired(rules.confirmOnEnter, to)) {
		return {
			allowed: true,
			reason: '',
			confirm: true,
			rule: 'confirmation-required',
		};
	}
	return MOVE_OK;
}
/**
 * Lane sizes for a projected batch. The live lanes stay untouched — a refusal
 * must not have changed a count the next candidate would then misread.
 * @param {Array<{id: string, items: Array}>} lanes - Current lanes.
 * @returns {object} Lane id to item count.
 */
function laneSizes(lanes) {
	const sizes = {};
	if (!isArray(lanes)) {
		return sizes;
	}
	const count = lanes.length;
	for (let index = 0; index < count; index += 1) {
		const lane = lanes[index];
		if (!lane) {
			continue;
		}
		sizes[String(lane.id)] = isArray(lane.items) ? lane.items.length : 0;
	}
	return sizes;
}
/**
 * Lanes whose item arrays have the projected lengths. `laneCount` only reads
 * the length, so the entries are placeholders, not the board's items.
 * @param {Array<object>} lanes - Current lanes, for identity and order.
 * @param {object} sizes - Projected counts.
 * @returns {Array<{id: string, items: Array}>} Lanes the gate can count.
 */
function lanesAtSizes(lanes, sizes) {
	const projected = [];
	if (!isArray(lanes)) {
		return projected;
	}
	const count = lanes.length;
	for (let index = 0; index < count; index += 1) {
		const lane = lanes[index];
		if (!lane) {
			continue;
		}
		const id = String(lane.id);
		const size = sizes[id] ?? 0;
		const items = [];
		const itemCount = size > 0 ? size : 0;
		for (let itemIndex = 0; itemIndex < itemCount; itemIndex += 1) {
			items.push(itemIndex);
		}
		projected.push({
			id,
			items,
		});
	}
	return projected;
}
/**
 * Run `evaluateMove` once per card against the occupancy the earlier cards in
 * this batch would leave behind.
 *
 * One call per card, not a second policy: WIP for the second card has to see
 * the first card already inside the lane, or two cards walk into a one-card
 * gap. The first refusal stops the scan. Nothing here writes the board — the
 * caller applies every card or none.
 * @param {Array<object>} moves - Each `{ item, id, from, to, kind? }`.
 * @param {object} [rules] - The same rules object `evaluateMove` takes.
 * @param {Array<object>} [lanes] - Current lanes.
 * @returns {{allowed: boolean, rule?: string, reason: string, index?: number, id?: string}} Verdict.
 */
export function evaluateBatch(moves, rules = {}, lanes = []) {
	if (!isArray(moves) || moves.length === 0) {
		return refuseWord('invalid', 'refuseNoMove');
	}
	const sizes = laneSizes(lanes);
	const count = moves.length;
	let needsConfirm = false;
	for (let index = 0; index < count; index += 1) {
		const candidate = moves[index];
		const verdict = evaluateMove(candidate, rules, lanesAtSizes(lanes, sizes));
		if (verdict.allowed !== true) {
			return {
				...verdict,
				index,
				id: candidate?.id ?? '',
			};
		}
		if (verdict.confirm === true) {
			needsConfirm = true;
		}
		if (!candidate || candidate.kind === 'column-reorder') {
			continue;
		}
		const from = String(candidate.from ?? '');
		const to = String(candidate.to ?? '');
		if (from === to) {
			continue;
		}
		sizes[from] = (sizes[from] ?? 0) - 1;
		sizes[to] = (sizes[to] ?? 0) + 1;
	}
	if (needsConfirm === true) {
		return {
			allowed: true,
			reason: '',
			confirm: true,
			rule: 'confirmation-required',
		};
	}
	return MOVE_OK;
}
