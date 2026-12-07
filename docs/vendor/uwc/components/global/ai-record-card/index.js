/**
 * <i0-component name="ai-record-card" tag="ui-ai-record-card" version="1.5.7">
 *
 * NAME: ai-record-card
 * TAG: ui-ai-record-card
 * VERSION: 1.5.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The base for record cards that open in place: ui-ai-memory and
 * ui-ai-worker build on it. It is a ui-expandable-card, so the overlay,
 * the surface, its head (the window's own bar, with the close) and the
 * scrolling body are that card's. It adds the face a record draws (a
 * button inside #card beside the record's own action icons), the
 * disabled flag, and tags as chips. The module also exports pushDetail,
 * recordChipRow, recordChipKey and syncRecordFrame, and its sheet
 * styles record text and the frame; ui-ai-task, which opens as an
 * accordion or a modal instead, reads those. Not a custom element: each
 * record registers its own tag.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-memory .state.id=${this.state.id} .state.heading=${this.state.heading}></ui-ai-memory>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // AiRecordCard is not a tag. ui-ai-memory extends it and registers its own element.
 * static state = {
 *   id: 'p2xq7vbm',
 *   heading: 'Ship the row',
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-expandable-card
 * ui-ai-memory
 * ui-ai-task
 * ui-ai-worker
 * ui-chip
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/chip/index.js';
import { componentHTML } from 'uwc';
import { isString } from 'uwc/core/utilities.js';
import { UIExpandableCard } from 'uwc/expandable-card/index.js';
/**
 * Push one ui-detail-list row, only when the value has text.
 * @param {Array<object>} rows - The detail rows being built.
 * @param {string} label - Row label.
 * @param {string} value - Row value. '' adds nothing.
 * @param {boolean} [mono] - Monospace value, for ids, paths and hashes.
 * @param {boolean} [copy] - A copy button beside the value, for an id or a path a reader pastes elsewhere.
 */
export function pushDetail(rows, label, value, mono, copy) {
	if (value === '') {
		return;
	}
	rows.push({
		label,
		value,
		mono: mono === true,
		copy: copy === true,
	});
}
/**
 * List key for a tag chip: the tag itself, or its index for a blank one.
 * @param {*} chip - One tags entry.
 * @param {number} index - Its index.
 * @returns {string|number} The key.
 */
export function recordChipKey(chip, index) {
	if (isString(chip) && chip !== '') {
		return chip;
	}
	return index;
}
/**
 * A tag as a small chip. A list row for the record cards and ui-ai-task.
 * @param {*} chip - One tags entry. A non-string is a blank chip.
 * @returns {object} The chip row.
 */
export function recordChipRow(chip) {
	const label = isString(chip) ? chip : '';
	return componentHTML`<ui-chip .state.text=${label} .state.size=${'sm'}></ui-chip>`;
}
/**
 * The record sheet draws the frame (fill, border, corners), so the host
 * carries whether to: frame false marks it data-frameless. Every record that
 * wears the sheet, a card or a ui-ai-task row, calls this from its frame
 * observer.
 * @param {HTMLElement} host - The record, with state.frame.
 */
export function syncRecordFrame(host) {
	host.toggleAttribute('data-frameless', host.state.frame === false);
}
/*
 * A record's own open, close and cancel are presses on the record: ai-worker:open
 * opens the session, ai-worker:cancel halts its turn and ai-memory:open opens the
 * record. The window announces none of its own under those names.
 */
const RECORD_ACTIONS = new Set([
	'open',
	'close',
	'cancel',
]);
/*
 * A record card is a UIExpandableCard, so its window is that card's: the
 * dialog's bar with the close, the scrolling body and the frame. What this
 * class adds is what both records share. The face is a button (#trigger)
 * inside #card, beside the record's own action icons, and the window grows out
 * of the whole card. Its parts are built as it opens and let go once it has
 * closed (lazy): a record's detail is large and most cards on a page are never
 * opened. A record draws its face in triggerPart() and its detail in
 * bodyContent(). A disabled record does not open, and its tags render as small
 * chips. NOT a custom element: never customElements.define this.
 */
export class AiRecordCard extends UIExpandableCard {
	static url = import.meta.url;
	static styles = {
		aiRecordCard: './index.css',
	};
	static state = {
		id: '',
		body: '',
		tags: [],
		disabled: false,
		// False: the card draws no frame of its own (fill, border, corners), for a host that frames it, such as a Metro tile.
		frame: true,
		lazy: true,
		// The open record is a window: its bar moves it, its edges and corners resize it, and its maximize lays it over the view.
		movable: true,
		resizable: true,
		showMaximize: true,
	};
	onConnect() {
		super.onConnect();
		this.observe(['frame'], this.syncFrame, {
			immediate: true,
		});
	}
	// The frame is the shared sheet's, so the host carries whether to draw it.
	syncFrame() {
		syncRecordFrame(this);
	}
	// The window grows out of the whole card, its action icons included, while no other anchor is set (openFrom).
	anchorElement() {
		const card = this.refs.card;
		if (this.anchored() || !card) {
			return super.anchorElement();
		}
		return card;
	}
	// The card takes no focus, so focus goes back to the face button.
	openerElement() {
		if (this.anchored()) {
			return super.openerElement();
		}
		return this.refs.trigger ?? null;
	}
	emitOwn(action, data, init) {
		if (RECORD_ACTIONS.has(action)) {
			return true;
		}
		return super.emitOwn(action, data, init);
	}
	handleTriggerClick() {
		if (this.state.disabled === true) {
			return;
		}
		super.handleTriggerClick();
	}
	faceDisabled() {
		return this.state.disabled === true;
	}
	chipKey(chip, index) {
		return recordChipKey(chip, index);
	}
	chipRow(chip) {
		return recordChipRow(chip);
	}
}
