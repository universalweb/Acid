/*
	RowKeys — one tab stop over a component's drawn rows, and the keys that
	move it. One row holds the focus at a time: its id is the host's
	state.activeIndex, and only that row takes tabindex 0. The box around the
	rows is never a tab stop of its own, so Tab and Shift+Tab leave the rows
	from any row.
	Up and Down step through the rows that are not disabled and stop at the
	ends. Home and End go to the first and the last. Enter and Space press the
	row that holds the focus. A key typed into a control inside the rows (a
	filter box, a link or a button in a cell) stays that control's.
	The host keeps the policy. It holds its drawn rows in state, under rows
	unless it names another key, names each row by its id unless it hands
	another reader, and answers activateRow(id). Its rows are rowTag elements,
	and each row's focusFace() takes the focus. ui-table walks its rows this
	way, and TreeKeys (uwc/tree/keys.js) adds a tree's Right and Left.
	── USAGE ────────────────────────────────────────────────────────────
	  rowKeys = new RowKeys(this, 'ui-table-row', { rowsKey: 'indexedItems', rowId: rowIndexOf });
	  handleKeydown(domEvent) { this.rowKeys.handleKeydown(domEvent); }
	─────────────────────────────────────────────────────────────────────
	Author: Thomas Marchi
	Date: 2026-11-18
*/
import { isNativeInteractive } from './interactive.js';
import { nextStop } from './roving.js';
// A row's id, when the host names its rows no other way.
function rowIdOf(row) {
	return row?.id;
}
export class RowKeys {
	host = null;
	rowTag = '';
	// The host's state key that holds its drawn rows, in the order they show.
	rowsKey = 'rows';
	// Reads a row's id: from a drawn row in that state, and from a row element's state.
	rowId = rowIdOf;
	/**
	 * The keys of one host's rows.
	 * @param {HTMLElement} host - The component that draws the rows.
	 * @param {string} rowTag - The tag of each drawn row.
	 * @param {{rowsKey?:string, rowId?:Function}} [options] - rowsKey: the state key that holds the drawn rows (rows). rowId: reads a row's id (its id field).
	 */
	constructor(host, rowTag, options = {}) {
		this.host = host;
		this.rowTag = rowTag;
		this.rowsKey = options.rowsKey ?? this.rowsKey;
		this.rowId = options.rowId ?? this.rowId;
	}
	rows() {
		return this.host.state[this.rowsKey] ?? [];
	}
	// A row's id as text, so an id the host gives as a number still matches.
	idOf(row) {
		return String(this.rowId(row) ?? '');
	}
	activeId() {
		return String(this.host.state.activeIndex ?? '');
	}
	/**
	 * Where a row is drawn.
	 * @param {string} id - The row's id.
	 * @returns {number} Its index in the drawn rows, or -1.
	 */
	indexOf(id) {
		const rows = this.rows();
		const count = rows.length;
		const needle = String(id);
		for (let index = 0; index < count; index += 1) {
			if (this.idOf(rows[index]) === needle) {
				return index;
			}
		}
		return -1;
	}
	/**
	 * The rows that can hold the focus.
	 * @returns {number[]} Indexes into the drawn rows of the rows that are not disabled.
	 */
	enabledIndexes() {
		const rows = this.rows();
		const indexes = [];
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			if (rows[index]?.disabled !== true) {
				indexes.push(index);
			}
		}
		return indexes;
	}
	// The first row that is not disabled holds the focus when activeIndex names no drawn row.
	seed() {
		const id = this.activeId();
		if (id !== '' && this.indexOf(id) !== -1) {
			return;
		}
		const indexes = this.enabledIndexes();
		if (indexes.length > 0) {
			this.host.state.activeIndex = this.rowId(this.rows()[indexes[0]]);
		}
	}
	/**
	 * The drawn row element with an id.
	 * @param {string} id - The row's id.
	 * @returns {HTMLElement|null} The row, or null.
	 */
	rowElement(id) {
		const needle = String(id);
		const rows = this.host.getChildren(this.rowTag);
		const count = rows.length;
		for (let index = 0; index < count; index += 1) {
			if (this.idOf(rows[index].state) === needle) {
				return rows[index];
			}
		}
		return null;
	}
	// The row that holds the focus takes the DOM focus.
	focusActive() {
		const id = this.activeId();
		if (!id) {
			return;
		}
		this.rowElement(id)?.focusFace();
	}
	/**
	 * Hand the focus to one drawn row.
	 * @param {number} index - Its index in the drawn rows. -1 does nothing.
	 */
	focusAt(index) {
		if (index === -1) {
			return;
		}
		this.host.state.activeIndex = this.rowId(this.rows()[index]);
		this.focusActive();
	}
	// A missing or disabled cursor enters from the end the step travels from, and a step stops at the ends.
	step(delta) {
		this.focusAt(nextStop(this.enabledIndexes(), this.indexOf(this.activeId()), delta, false));
	}
	focusEdge(last) {
		const indexes = this.enabledIndexes();
		if (indexes.length === 0) {
			return;
		}
		this.focusAt(last === true ? indexes[indexes.length - 1] : indexes[0]);
	}
	// Enter and Space press the row that holds the focus.
	pressActive() {
		const id = this.activeId();
		if (id) {
			this.host.activateRow(id);
		}
	}
	/*
	 * A key from a control inside the rows is that control's. A listener
	 * outside a shadow root sees the target retargeted to that root's host, so
	 * the key's own origin is read from its path.
	 */
	keyFromControl(domEvent) {
		return isNativeInteractive(domEvent.composedPath()[0]);
	}
	handleKeydown(domEvent) {
		if (this.host.state.disabled === true || this.keyFromControl(domEvent)) {
			return;
		}
		if (this.runKey(domEvent.key)) {
			domEvent.preventDefault();
		}
	}
	/**
	 * Run one key of the walk.
	 * @param {string} key - The key's name.
	 * @returns {boolean} True when the key is one of the walk's, so its default is prevented.
	 */
	runKey(key) {
		switch (key) {
			case 'ArrowDown': {
				this.step(1);
				return true;
			}
			case 'ArrowUp': {
				this.step(-1);
				return true;
			}
			case 'Home': {
				this.focusEdge(false);
				return true;
			}
			case 'End': {
				this.focusEdge(true);
				return true;
			}
			case 'Enter':
			case ' ': {
				this.pressActive();
				return true;
			}
			default: {
				return false;
			}
		}
	}
	// A focus that lands on the box around the rows, such as a press between them, moves on to the row that holds the focus.
	handleFocusIn(domEvent) {
		if (domEvent.target !== domEvent.currentTarget) {
			return;
		}
		this.focusActive();
	}
}
