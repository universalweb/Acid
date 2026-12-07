/*
	DESCRIPTION: Selection for lane boards. Click, shift-range and ctrl/cmd
	toggle are one mechanism, not three handlers, and both boards ask it the
	same way: an identity, the modifier flags, and the VISIBLE order.
	WHY A MODULE, NOT LISTBOX
	  ui-listbox is a form control over value/values. It has no shift-range,
	  and its identity is `item.value`. A board ranges over the painted order
	  of cards — column-major on a task board, resource-then-time on a
	  schedule — which the caller names per click as `orderedIds`. Sharing
	  listbox would drag form-control value semantics into a dispatch board.
	WHY A SET OF KEYS, NOT A FLAG ALONE
	  Membership is view state. The Set is the source of truth; `stamp` writes
	  `item.selected` onto the live objects so list rows paint, the same parent-
	  writes-the-flag pattern as ui-listbox. Range and toggle consult the Set,
	  not a scan of the master list.
	THE ANCHOR
	  A plain click on an unselected id, and a toggle, move it. A shift-range
	  does NOT. A plain click that removes the anchor moves it to a remaining
	  id, or clears it when the set is empty.
	── USAGE ────────────────────────────────────────────────────────────
	  selection.apply('pump', { additive: false, range: true }, visibleKeys);
	  selection.stamp(items);
	  cardClickIntent(clickEvent, card, selectable);  // 'select', 'activate' or ''
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-09-02
*/
import { isArray, isFunction } from '../utilities.js';
import { itemKey } from './items.js';
const MODES = new Set([
	'single',
	'multiple',
	'none',
]);
/**
 * Normalize a caller mode. Anything unknown becomes multiple — that is the
 * the default, and a typo must not silently disable selection.
 * @param {*} mode - Caller value.
 * @returns {'single'|'multiple'|'none'} A known mode.
 */
function normalizeMode(mode) {
	const token = String(mode || '');
	if (MODES.has(token)) {
		return token;
	}
	return 'multiple';
}
/**
 * Modifier flags from a pointer event. Boards pass these through, never the
 * event itself — the module must not depend on a DOM shape.
 * @param {MouseEvent|KeyboardEvent|null} [domEvent] - Click or key event.
 * @returns {{additive: boolean, range: boolean}} Modifier flags.
 */
export function clickModifiers(domEvent) {
	if (!domEvent) {
		return {
			additive: false,
			range: false,
		};
	}
	return {
		additive: domEvent.metaKey === true || domEvent.ctrlKey === true,
		range: domEvent.shiftKey === true,
	};
}
/**
 * What a click on a board card asks for. Shift selects while the card may
 * be selected, so a range never opens one. Cmd, Ctrl and Alt ask for
 * nothing, so a habit from a board that adds with them opens no card. The
 * second click of a double click asks for nothing: the first one opened the
 * card. A plain click on words the card edits in place is theirs, so only
 * the rest of the face opens. A card class without editsFrom opens from its
 * whole face.
 * @param {MouseEvent} domEvent - The click.
 * @param {object} [card] - The card clicked. editsFrom(domEvent) names the field a press there edits, '' for none.
 * @param {boolean} [selectable] - Whether the card may be selected now.
 * @returns {'select'|'activate'|''} What the click asks for.
 */
export function cardClickIntent(domEvent, card, selectable) {
	if (domEvent.shiftKey === true) {
		return selectable === true ? 'select' : '';
	}
	if (domEvent.metaKey === true || domEvent.ctrlKey === true || domEvent.altKey === true || domEvent.detail > 1) {
		return '';
	}
	if (isFunction(card?.editsFrom) && card.editsFrom(domEvent) !== '') {
		return '';
	}
	return 'activate';
}
/**
 * A tool strip's select toggle for one member, a card or a lane: an empty
 * box, checked and pressed while the member is selected.
 * @param {boolean} selected - Whether the member is selected now.
 * @param {string} tooltip - The toggle's name, in the caller's words.
 * @returns {{id: string, icon: string, size: string, tooltip: string, pressed: boolean}} The toolbar item.
 */
export function selectToolItem(selected, tooltip) {
	const isSelected = selected === true;
	return {
		id: 'select',
		icon: isSelected ? 'square-check' : 'square',
		size: 'sm',
		tooltip,
		pressed: isSelected,
	};
}
/**
 * Lane-major identity list: every item in the first lane, then the next, in
 * the order each lane already holds. That is the visual order a shift-range
 * walks — not master-array order, which a regroup would scramble.
 * @param {Array<{items?: Array}>} lanes - Current lanes.
 * @param {string} [dataKey] - Identity field.
 * @returns {Array<string>} Visible identities, blanks dropped.
 */
export function visibleKeys(lanes, dataKey) {
	const keys = [];
	if (!isArray(lanes)) {
		return keys;
	}
	const laneCount = lanes.length;
	for (let laneIndex = 0; laneIndex < laneCount; laneIndex += 1) {
		const entries = lanes[laneIndex]?.items;
		if (!isArray(entries)) {
			continue;
		}
		const itemCount = entries.length;
		for (let itemIndex = 0; itemIndex < itemCount; itemIndex += 1) {
			const key = itemKey(entries[itemIndex], dataKey);
			if (key !== '') {
				keys.push(key);
			}
		}
	}
	return keys;
}
/**
 * Index of an identity in a visible-order list, or -1.
 * @param {Array<string>} orderedIds - Visible identities.
 * @param {string} key - Identity to find.
 * @returns {number} Index, or -1.
 */
function indexOfKey(orderedIds, key) {
	if (!isArray(orderedIds)) {
		return -1;
	}
	const count = orderedIds.length;
	for (let index = 0; index < count; index += 1) {
		if (String(orderedIds[index]) === key) {
			return index;
		}
	}
	return -1;
}
/**
 * Whether `list` holds an item with this identity.
 * @param {Array<object>} list - Items.
 * @param {string} key - Identity to find.
 * @param {string} [dataKey] - Identity field.
 * @returns {boolean} True when one of them has it.
 */
function holdsKey(list, key, dataKey) {
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		if (itemKey(list[index], dataKey) === key) {
			return true;
		}
	}
	return false;
}
export class BoardSelection {
	constructor(mode = 'multiple') {
		this.mode = normalizeMode(mode);
		this.chosen = new Set();
		this.anchor = '';
		// The members the last takeChange reported, so the next one reports only what moved since.
		this.announced = new Set();
	}
	get size() {
		return this.chosen.size;
	}
	has(id) {
		const key = String(id || '');
		return key !== '' && this.chosen.has(key);
	}
	ids() {
		return Array.from(this.chosen);
	}
	/**
	 * What the set gained and lost since the last call. The call then marks
	 * the set as reported, so a board that announces once a change has landed
	 * reports every change made in between as one.
	 * @returns {{added: Array<string>, removed: Array<string>}|null} Ids in the order they joined or left, or null when the set holds what it held at the last call.
	 */
	takeChange() {
		const added = [];
		for (const key of this.chosen) {
			if (this.announced.has(key) !== true) {
				added.push(key);
			}
		}
		const removed = [];
		for (const key of this.announced) {
			if (this.chosen.has(key) !== true) {
				removed.push(key);
			}
		}
		if (added.length === 0 && removed.length === 0) {
			return null;
		}
		this.announced = new Set(this.chosen);
		return {
			added,
			removed,
		};
	}
	/**
	 * Selected items in MASTER order, not click order — bulk moves must follow
	 * the board, not the sequence the dispatcher happened to click.
	 * Omit `visibleIds` for every chosen member. Pass the painted identities
	 * when a filter is hiding rows: the set keeps those members, and the
	 * returned list does not name them.
	 * @param {Array<object>} items - Master list.
	 * @param {string} [dataKey] - Identity field.
	 * @param {Array<string>} [visibleIds] - Painted identities. Absent means no visibility cut.
	 * @returns {Array<object>} Selected items a bulk action may name.
	 */
	items(items, dataKey, visibleIds) {
		const selected = [];
		if (!isArray(items)) {
			return selected;
		}
		let limit = null;
		if (isArray(visibleIds)) {
			limit = new Set();
			const visibleCount = visibleIds.length;
			for (let index = 0; index < visibleCount; index += 1) {
				const key = String(visibleIds[index] || '');
				if (key !== '') {
					limit.add(key);
				}
			}
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const entry = items[index];
			if (!entry) {
				continue;
			}
			const key = itemKey(entry, dataKey);
			if (this.chosen.has(key) !== true) {
				continue;
			}
			if (limit && limit.has(key) !== true) {
				continue;
			}
			selected.push(entry);
		}
		return selected;
	}
	/**
	 * What a drag of `entry` carries. A selected entry carries every selected
	 * item `visibleIds` paints, in master order (`items`), while there are two
	 * or more and `entry` is among them. Anything else carries `entry` alone and
	 * leaves the selection as it is: an unselected entry, a lone selection, or
	 * an entry the master list does not hold, such as a display copy.
	 * @param {object|null} entry - The item under the pointer.
	 * @param {Array<object>} items - Master list.
	 * @param {string} [dataKey] - Identity field.
	 * @param {Array<string>} [visibleIds] - Painted identities. Absent means no visibility cut.
	 * @returns {Array<object>} Items the drag moves; empty without an entry.
	 */
	carried(entry, items, dataKey, visibleIds) {
		if (!entry) {
			return [];
		}
		const key = itemKey(entry, dataKey);
		if (this.has(key) !== true) {
			return [entry];
		}
		const selected = this.items(items, dataKey, visibleIds);
		if (selected.length < 2 || !holdsKey(selected, key, dataKey)) {
			return [entry];
		}
		return selected;
	}
	/**
	 * Re-mode an existing selection. Switching to single keeps the anchor (or
	 * the first remaining id) and drops the rest; `none` clears.
	 * @param {*} mode - Caller value.
	 * @returns {void}
	 */
	setMode(mode) {
		const next = normalizeMode(mode);
		this.mode = next;
		if (next === 'none') {
			this.clear();
			return;
		}
		if (next === 'single' && this.chosen.size > 1) {
			const keep = this.anchor || this.ids()[0] || '';
			this.select(keep);
		}
	}
	clear() {
		this.chosen.clear();
		this.anchor = '';
	}
	select(id) {
		const key = String(id || '');
		this.chosen.clear();
		if (key === '') {
			this.anchor = '';
			return;
		}
		this.chosen.add(key);
		this.anchor = key;
	}
	toggle(id) {
		const key = String(id || '');
		if (key === '') {
			return;
		}
		if (this.chosen.has(key)) {
			this.chosen.delete(key);
		} else {
			this.chosen.add(key);
		}
		this.anchor = key;
	}
	/**
	 * Select the inclusive span between the anchor and `id` along `orderedIds`.
	 * Missing anchor or an id off the list falls back to a plain select — a
	 * range with no origin is just a click.
	 * @param {string} id - Range end.
	 * @param {Array<string>} orderedIds - Visual order.
	 * @param {boolean} [additive] - Union with the current set (ctrl+shift).
	 * @returns {void}
	 */
	rangeTo(id, orderedIds, additive = false) {
		const key = String(id || '');
		if (key === '') {
			return;
		}
		const anchorKey = this.anchor;
		const fromIndex = indexOfKey(orderedIds, anchorKey);
		const toIndex = indexOfKey(orderedIds, key);
		if (fromIndex < 0 || toIndex < 0) {
			this.select(key);
			return;
		}
		const start = Math.min(fromIndex, toIndex);
		const end = Math.max(fromIndex, toIndex);
		if (additive !== true) {
			this.chosen.clear();
		}
		for (let index = start; index <= end; index += 1) {
			const next = String(orderedIds[index] || '');
			if (next !== '') {
				this.chosen.add(next);
			}
		}
	}
	selectAll(orderedIds) {
		if (this.mode !== 'multiple' || !isArray(orderedIds)) {
			return;
		}
		this.chosen.clear();
		const count = orderedIds.length;
		let last = '';
		for (let index = 0; index < count; index += 1) {
			const key = String(orderedIds[index] || '');
			if (key !== '') {
				this.chosen.add(key);
				last = key;
			}
		}
		this.anchor = last;
	}
	/**
	 * Replace the set with `ids`. `single` keeps only the last id. `none`
	 * ignores the call. The board prunes against the master afterwards, so a
	 * ghost in `ids` does not stay selected.
	 * @param {Array<string>} ids - Identities, in caller order.
	 * @returns {void}
	 */
	replace(ids) {
		if (this.mode === 'none') {
			return;
		}
		this.chosen.clear();
		this.anchor = '';
		if (!isArray(ids)) {
			return;
		}
		const count = ids.length;
		let last = '';
		for (let index = 0; index < count; index += 1) {
			const key = String(ids[index] || '');
			if (key === '') {
				continue;
			}
			if (this.mode === 'single') {
				this.chosen.clear();
			}
			this.chosen.add(key);
			last = key;
		}
		this.anchor = last;
	}
	/**
	 * Drop identities that are no longer on the board. A job that left must not
	 * stay selected — bulk handlers would then name ghosts.
	 * @param {Array<object>} items - Master list.
	 * @param {string} [dataKey] - Identity field.
	 * @returns {void}
	 */
	prune(items, dataKey) {
		if (this.chosen.size === 0) {
			return;
		}
		const live = new Set();
		if (isArray(items)) {
			const count = items.length;
			for (let index = 0; index < count; index += 1) {
				const key = itemKey(items[index], dataKey);
				if (key !== '') {
					live.add(key);
				}
			}
		}
		const held = this.ids();
		const heldCount = held.length;
		for (let index = 0; index < heldCount; index += 1) {
			if (!live.has(held[index])) {
				this.chosen.delete(held[index]);
			}
		}
		if (this.anchor !== '' && !this.chosen.has(this.anchor)) {
			this.anchor = this.ids()[0] || '';
		}
	}
	/**
	 * Write `selected` onto every master item. Rows paint from that flag; the
	 * Set stays the source of truth.
	 * @param {Array<object>} items - Master list.
	 * @param {string} [dataKey] - Identity field.
	 * @returns {void}
	 */
	stamp(items, dataKey) {
		if (!isArray(items)) {
			return;
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const entry = items[index];
			if (!entry) {
				continue;
			}
			const next = this.chosen.has(itemKey(entry, dataKey));
			if (entry.selected !== next) {
				entry.selected = next;
			}
		}
	}
	/**
	 * Resolve a click. `none` ignores it. A plain click on an id already in the
	 * set removes that id in both `single` and `multiple` — the card the user
	 * clicked stops being highlighted, and any other selected ids stay.
	 * A plain click on an unselected id still replaces. `single` ignores
	 * modifier flags and replaces, except that plain repeat, which clears.
	 * `multiple` still ranges from the anchor and toggles on an additive click.
	 * @param {*} id - Clicked identity.
	 * @param {{additive?: boolean, range?: boolean}|null} [modifiers] - Flags.
	 * @param {Array<string>} [orderedIds] - Visual order for a range.
	 * @returns {{kind: string, ids: Array<string>}} What happened.
	 */
	apply(id, modifiers, orderedIds) {
		const key = String(id || '');
		if (key === '' || this.mode === 'none') {
			return {
				kind: 'none',
				ids: this.ids(),
			};
		}
		const additive = modifiers?.additive === true;
		const range = modifiers?.range === true;
		const plain = additive !== true && range !== true;
		if (plain && this.chosen.has(key)) {
			this.chosen.delete(key);
			if (this.chosen.size === 0 || this.chosen.has(this.anchor) !== true) {
				this.anchor = this.ids()[0] || '';
			}
			return {
				kind: 'clear',
				ids: this.ids(),
			};
		}
		if (this.mode === 'single' || plain) {
			this.select(key);
			return {
				kind: 'replace',
				ids: this.ids(),
			};
		}
		if (range === true) {
			this.rangeTo(key, orderedIds, additive);
			return {
				kind: 'range',
				ids: this.ids(),
			};
		}
		this.toggle(key);
		return {
			kind: 'toggle',
			ids: this.ids(),
		};
	}
}
