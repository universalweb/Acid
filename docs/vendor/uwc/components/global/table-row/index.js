/**
 * <i0-component name="table-row" tag="ui-table-row" version="1.1.3">
 *
 * NAME: table-row
 * TAG: ui-table-row
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One body row of a table. The table holds it and fills index and
 * cells. press() emits table-row:click, the same press a click makes.
 * ui-table writes pressable and focused. A body row is exposed as a row
 * of cells to assistive tech.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-table
 *   .state.heading=${'Context'}
 *   .state.columns=${this.state.columns}
 *   .state.items=${this.state.rows}></ui-table>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // The table holds each row and fills index and cells. Each cell is a table cell.
 * static state = {
 *   columns: [
 *     {
 *       key: 'label',
 *       label: 'Part',
 *     },
 *     {
 *       key: 'tokens',
 *       label: 'Tokens',
 *       align: 'end',
 *     },
 *   ],
 *   rows: [
 *     {
 *       id: 'system',
 *       label: 'System prompt',
 *       tokens: '3.1K',
 *     },
 *     {
 *       id: 'notes',
 *       label: 'Notes',
 *       tokens: '12K',
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * table-row:click { index:number, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { isElement, WebComponent } from 'uwc';
import { isInteractive } from 'uwc/core/dom/interactive.js';
import { UITableCell } from 'uwc/table-cell/index.js';
// True while words are selected: a drag across a row that selected them is no press.
function hasSelectedText() {
	return String(globalThis.getSelection?.() ?? '') !== '';
}
export class UITableRow extends WebComponent {
	static url = import.meta.url;
	static styles = {
		tableRow: './index.css',
	};
	static state = {
		index: 0,
		cells: [],
		// Written by the table: a press anywhere on the row is its main action.
		pressable: false,
		// Written by the table: the row holds the table's one tab stop.
		focused: false,
	};
	/*
	 * The host is the row box and its cells sit in its shadow, so it names
	 * itself a row. Without the role the table body reads as loose cells.
	 */
	onConnect() {
		super.onConnect();
		this.setAttribute('role', 'row');
		this.syncPress();
		this.observe(['pressable', 'focused'], this.syncPress);
	}
	/*
	 * A pressable row is a stop of the table's one tab stop: tabindex 0 while
	 * it holds it and -1 otherwise, so a press focuses the row as well. A plain
	 * row takes no focus.
	 */
	syncPress() {
		const pressable = this.state.pressable === true;
		this.toggleAttribute('data-pressable', pressable);
		if (!pressable) {
			this.removeAttribute('tabindex');
			return;
		}
		this.setAttribute('tabindex', this.state.focused === true ? '0' : '-1');
	}
	// The table's keys move the focus onto the row's own box.
	focusFace() {
		this.focus();
	}
	/*
	 * A press anywhere on the row presses it. A press on a control in a cell (a
	 * link, a button, a field) is that control's, and a drag that selected
	 * words is no press.
	 */
	handleClick(domEvent) {
		if (this.pressInControl(domEvent) || hasSelectedText()) {
			return;
		}
		this.press();
	}
	// True when a control lies on the press's path before the row itself.
	pressInControl(domEvent) {
		const path = domEvent.composedPath();
		const count = path.length;
		for (let index = 0; index < count; index += 1) {
			const node = path[index];
			if (node === this) {
				return false;
			}
			if (isElement(node) && isInteractive(node)) {
				return true;
			}
		}
		return false;
	}
	/**
	 * Press the row: emits table-row:click with its index and its item. A
	 * pointer press and the table's Enter and Space land here.
	 * @returns {void}
	 */
	press() {
		const host = this.parentComponent;
		const index = Number(this.state.index);
		const item = host?.state?.items?.[index];
		this.emit('table-row:click', {
			index,
			item: item || null,
		});
	}
	cellKey(cell) {
		return cell.key;
	}
	render() {
		/*
		 * Host IS the table-row (display:table-row). A nested <tr> inside shadow
		 * breaks table geometry. Wrapper uses display:contents so the cells'
		 * <td>s (via ui-table-cell display:contents) participate as the row's
		 * cells. list() elides onto the wrapper.
		 */
		this.html`
			<div class="table-row" @click=${this.handleClick}>${this.list('cells', UITableCell, this.cellKey)}</div>
		`;
	}
}
customElements.define('ui-table-row', UITableRow);
