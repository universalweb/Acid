/*
	TreeKeys — the keys of a tree's drawn rows, for each component that draws
	flattenTree rows: ui-tree and ui-tree-table. RowKeys (uwc/core/dom/rowKeys.js)
	holds the one tab stop and the walk: the row whose id is the host's
	state.activeIndex, which flattenTree marks focused, Up, Down, Home, End,
	and Enter and Space to activate. A tree adds two keys: Right opens a
	closed branch and moves into an open one, and Left closes an open branch
	and moves out of anything else, to its parent.
	The host keeps the policy. It holds the rows in state.rows and the open
	ids in expandedSet, and answers toggleRow(id) and activateRow(id). Its
	rows are rowTag elements, and each row's focusFace() takes the focus.
	Author: Thomas Marchi
	Date: 2026-11-12
*/
import { RowKeys } from 'uwc/core/dom/rowKeys.js';
export class TreeKeys extends RowKeys {
	// Right: a closed branch opens, and an open one hands the focus to its first child.
	inward() {
		const rows = this.rows();
		const index = this.indexOf(this.activeId());
		const row = rows[index];
		if (row?.expandable !== true) {
			return;
		}
		if (this.host.expandedSet.has(row.id) !== true) {
			this.host.toggleRow(row.id);
			return;
		}
		const child = rows[index + 1];
		if (child?.depth > row.depth && child.disabled !== true) {
			this.focusAt(index + 1);
		}
	}
	// Left: an open branch closes, and anything else hands the focus to its parent.
	outward() {
		const rows = this.rows();
		const index = this.indexOf(this.activeId());
		const row = rows[index];
		if (!row) {
			return;
		}
		if (row.expandable === true && this.host.expandedSet.has(row.id)) {
			this.host.toggleRow(row.id);
			return;
		}
		for (let parentIndex = index - 1; parentIndex >= 0; parentIndex -= 1) {
			if (rows[parentIndex].depth < row.depth) {
				if (rows[parentIndex].disabled !== true) {
					this.focusAt(parentIndex);
				}
				return;
			}
		}
	}
	/**
	 * Run one key: Right and Left here, every other key of the walk in RowKeys.
	 * @param {string} key - The key's name.
	 * @returns {boolean} True when the key is one of the walk's.
	 */
	runKey(key) {
		switch (key) {
			case 'ArrowRight': {
				this.inward();
				return true;
			}
			case 'ArrowLeft': {
				this.outward();
				return true;
			}
			default: {
				return super.runKey(key);
			}
		}
	}
}
