/**
 * <i0-component name="multi-select" tag="ui-multi-select" version="1.3.4">
 *
 * NAME: multi-select
 * TAG: ui-multi-select
 * VERSION: 1.3.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-multi-select — A menu for picking several options, each shown as a
 * chip. It is ui-menu with selection multiple and display chip.
 * selectionChips() paints removable chips before the trigger button.
 * maxSelectedLabels defaults to auto: the chips show while they fit on
 * one line, and selectedItemsText shows once two or more would wrap. A
 * number collapses past that count. null always shows the chips.
 * crunched is read-only and is true while auto shows the summary. While
 * chips show, the caret keeps its cell. An icon face carries the pick
 * count on its badge, so the multi-select paints no chips. Backspace on
 * the focused trigger removes the last chip. A pick emits
 * multi-select:change { values, items }. The panel, the rows and the
 * open flag are ui-menu.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-multi-select
 *   .state.items=${this.state.items}
 *   .state.values=${this.state.values}
 *   @multi-select:change=${this.handlePick}></ui-multi-select>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // multi-select:change detail.data is values, items.
 * // values is the seed. A pick writes liveValues. The same seed does not revert a pick.
 * static state = {
 *   values: [
 *     'solo',
 *   ],
 *   items: [
 *     {
 *       label: 'Solo',
 *       value: 'solo',
 *     },
 *     {
 *       label: 'Team',
 *       value: 'team',
 *     },
 *   ],
 * };
 * handlePick(domEvent) {
 *   this.state.values = domEvent.detail.data.values;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * multi-select:change
 * multi-select:select
 * multi-select:open
 * multi-select:close
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { ResizeWatch } from 'uwc';
import { UIChip } from 'uwc/chip/index.js';
import { FocusAfterRemove } from 'uwc/core/dom/focus.js';
import { UIMenu } from 'uwc/menu/index.js';
/**
 * ui-multi-select — chip face on ui-menu. Popover, rows, filter, select-all,
 * clear, form value and the open flag are the menu. This class paints the chips.
 */
export class UIMultiSelect extends UIMenu {
	static url = import.meta.url;
	static state = {
		selection: 'multiple',
		display: 'chip',
		feature: 'multi-select',
		text: '',
		emptyMessage: 'No results.',
		showClear: true,
		clearIcon: 'filter-x',
		clearText: 'Clear',
		matchWidth: true,
		fullwidth: true,
		/*
		 * auto shows the chips while they sit on one line, and
		 * selectedItemsText once two or more would wrap. A number collapses
		 * past that count, and null always shows the chips.
		 */
		maxSelectedLabels: 'auto',
		// True while auto shows selectedItemsText. The field sets it.
		crunched: false,
	};
	focusAfterRemove = new FocusAfterRemove(this);
	onConnect() {
		super.onConnect();
		this.observe('maxSelectedLabels', this.handleChipFitResize);
	}
	onMount() {
		super.onMount();
		this.chipFitWatch ??= new ResizeWatch(this, 'handleChipFitResize');
		if (this.refs.control) {
			this.chipFitWatch.observe(this.refs.control);
		}
		this.watchChipRow();
		this.fitChips();
	}
	onDisconnect() {
		super.onDisconnect();
		this.chipFitWatch?.disconnect();
		this.watchedChipRow = null;
	}
	/**
	 * Removable chips before the trigger. There is no row with no pick, when
	 * a number collapsed the set, or on an icon face, which carries the count
	 * on its badge. When auto collapsed the set, the row stays laid out
	 * unseen at its one-line width.
	 * @returns {HTMLElement|string} The chip row, or nothing.
	 */
	selectionChips() {
		if (!this.chipField() || this.hideChips()) {
			return '';
		}
		return this.htmlElement`
			<span #chips class="menu-chips" data-interactive data-direction="row" data-wrap data-align="center" data-gap="xs"
				?data-measure=${this.measuresChips}
				@click=${this.handleChipSpace}
				@chip:remove=${this.handleChipRemove}>
				${this.list('liveValues', UIChip, {
					rowState: this.chipState,
					keyFn: this.chipKey,
				})}
			</span>
		`;
	}
	/**
	 * No row with no pick, or when a number collapsed the set.
	 * @returns {boolean} True when the chip row is left out.
	 */
	hideChips() {
		const count = this.selectedItems().length;
		return count === 0 || (this.labelsCollapsed(count) && !this.autoLabels());
	}
	/**
	 * When auto collapsed the set, the row stays laid out, unseen, as the measure.
	 * @returns {boolean} True while the row is the measure.
	 */
	measuresChips() {
		return this.autoLabels() && this.labelsCollapsed(this.selectedItems().length);
	}
	/**
	 * Whether maxSelectedLabels lets the field decide.
	 * @returns {boolean} True for auto.
	 */
	autoLabels() {
		return this.state.maxSelectedLabels === 'auto';
	}
	/**
	 * With auto, two or more picks collapse while the chips do not fit. A
	 * number or null is the menu's rule.
	 * @param {number} count - Picked labels.
	 * @returns {boolean} Whether the value span uses selectedItemsText.
	 */
	labelsCollapsed(count) {
		if (this.autoLabels()) {
			return this.state.crunched === true && count > 1;
		}
		return super.labelsCollapsed(count);
	}
	/**
	 * Watch the chip row as well as the field: its one-line width changes as
	 * picks come and go. htmlElement keeps one row node, so this arms once,
	 * on the first fit that finds the row.
	 * @returns {void}
	 */
	watchChipRow() {
		const row = this.refs.chips;
		if (!row || !this.chipFitWatch || row === this.watchedChipRow) {
			return;
		}
		if (this.watchedChipRow) {
			this.chipFitWatch.unobserve(this.watchedChipRow);
		}
		this.watchedChipRow = row;
		this.chipFitWatch.observe(row);
	}
	/**
	 * The fit changes the field's height, which this watch observes, so it
	 * runs in the next frame, never inside the observer's delivery.
	 * @returns {Promise<void>}
	 */
	async handleChipFitResize() {
		await this.nextFrame();
		this.fitChips();
	}
	/**
	 * With auto, collapse once two or more chips wrap, and expand once the
	 * row's one-line width fits beside the trigger and the trail again. That
	 * room is read when the chips wrapped, from the widths the open field
	 * uses, so a resize cannot flip the field back and forth.
	 * @returns {void}
	 */
	fitChips() {
		const control = this.refs.control;
		const row = this.refs.chips;
		if (!control || !row || !this.autoLabels() || this.selectedItems().length < 2) {
			this.setCrunched(false);
			return;
		}
		this.watchChipRow();
		const rowWidth = row.getBoundingClientRect().width;
		if (this.state.crunched === true) {
			if (rowWidth + 1 <= control.clientWidth - (this.chipFloor ?? 0)) {
				this.setCrunched(false);
			}
			return;
		}
		if (this.chipsWrap(row)) {
			this.chipFloor = control.clientWidth - rowWidth;
			this.setCrunched(true);
		}
	}
	/**
	 * The chips run onto a second line when the last sits below the first.
	 * @param {HTMLElement} row - The chip row.
	 * @returns {boolean} True when the row wraps.
	 */
	chipsWrap(row) {
		const first = row.firstElementChild;
		const last = row.lastElementChild;
		if (!first || first === last) {
			return false;
		}
		return last.getBoundingClientRect().top > first.getBoundingClientRect().top + 1;
	}
	/**
	 * Write crunched only when it changes.
	 * @param {boolean} crunched - Whether auto shows the summary.
	 * @returns {void}
	 */
	setCrunched(crunched) {
		if (this.state.crunched !== crunched) {
			this.state.crunched = crunched;
		}
	}
	/**
	 * List key for a picked value.
	 * @param {*} value - Row value.
	 * @returns {*} The value.
	 */
	chipKey(value) {
		return value;
	}
	/**
	 * Chip state for one picked value. The chip names the remove from its words.
	 * @param {*} value - Row value.
	 * @returns {object} ui-chip state.
	 */
	chipState(value) {
		const item = this.itemsForValues([value])[0];
		let label = String(value ?? '');
		if (item?.label) {
			label = item.label;
		}
		const blocked = this.controlDisabled();
		return {
			text: label,
			value,
			size: 'sm',
			removable: blocked !== true,
			disabled: blocked,
		};
	}
	/**
	 * Drop the chip the remove control named. A remove that held focus hands
	 * it to the chip now in its place. Arm first: the chip leaves the row as
	 * the picks change.
	 * @param {CustomEvent} domEvent - chip:remove.
	 * @returns {void}
	 */
	handleChipRemove(domEvent) {
		const value = domEvent.detail?.data?.value;
		if (value === undefined) {
			return;
		}
		if (this.controlDisabled()) {
			return;
		}
		this.focusAfterRemove.arm(domEvent.target, value);
		this.removeValues([value]);
		this.focusAfterRemove.decide(this.valueSelected(value));
	}
	/**
	 * The chips in the order they show, for the remove follow.
	 * @returns {Array<HTMLElement>} The drawn chips.
	 */
	focusHeirs() {
		return this.list('liveValues')?.rows() ?? [];
	}
	/**
	 * With no chip left, the trigger takes focus: the host hands focus to its face.
	 * @returns {Array<HTMLElement>} The node to try.
	 */
	focusFallbacks() {
		return [this];
	}
	/**
	 * A click on the row itself opens the panel. A chip and its remove
	 * control keep the event.
	 * @param {MouseEvent} domEvent - click on .menu-chips.
	 * @returns {void}
	 */
	handleChipSpace(domEvent) {
		if (domEvent.target !== domEvent.currentTarget) {
			return;
		}
		this.show();
	}
}
customElements.define('ui-multi-select', UIMultiSelect);
