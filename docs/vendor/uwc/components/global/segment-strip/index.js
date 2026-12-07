/**
 * <i0-component name="segment-strip" tag="ui-segment-strip" version="1.4.0">
 *
 * NAME: segment-strip
 * TAG: ui-segment-strip
 * VERSION: 1.4.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-segment-strip — a row of equal-width data cells. Each cell is a
 * ui-segment-item from an item object: icon, label, value, description
 * and hint. variant is panel, rule, open or tiles; rule is a ruled box,
 * and ends open leaves its start and end open. layout is inline, split
 * or stacked, and a selectable strip keeps the pressed cell while a
 * pill in that cell's tone glides to it. The cells stack when the strip
 * is narrow. A selectable strip joins a form and submits the picked
 * item's value, or its id, and a written value matches as text.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-segment-strip .state.items=${this.state.items}></ui-segment-strip>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UISegmentStrip } from './index.js';
 *   const strip = new UISegmentStrip({
 *     items: [
 *       { id: 'tps', icon: 'activity', label: 'TPS', value: '9,410', hint: 'peak', description: '24h high watermark.' },
 *       { id: 'up', icon: 'shield-check', label: 'Uptime', value: '99.98%', tone: 'success', description: 'Rolling 30-day SLA.' },
 *     ],
 *   });
 *   document.body.append(strip);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * segment-strip:select
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-segment-item
 * ui-metric
 * ui-meta-list
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { FormControl, GlidePill } from 'uwc';
import { isArray, isString, noValue } from 'uwc/core/utilities.js';
import { UISegmentItem } from 'uwc/segment-item/index.js';
function isSelectedCell(cell) {
	return cell.state.selected === true;
}
/*
 * An item value or id counts when it is present. An empty string does not,
 * so a clear does not land on a cell whose value is blank.
 */
function hasToken(token) {
	if (noValue(token)) {
		return false;
	}
	return token !== '';
}
/* Compared as text, as a native select does, so a value attribute matches a numeric item value. */
function sameToken(field, next) {
	if (hasToken(field) !== true || hasToken(next) !== true) {
		return false;
	}
	return String(field) === String(next);
}
function itemIdFor(items, next) {
	if (isArray(items) !== true) {
		return '';
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (sameToken(item?.value, next) !== true && sameToken(item?.id, next) !== true) {
			continue;
		}
		if (hasToken(item.id)) {
			return item.id;
		}
		return '';
	}
	return '';
}
export class UISegmentStrip extends FormControl {
	static url = import.meta.url;
	static styles = {
		glidePill: '../../core/indicator/glide-pill.css',
		segmentStrip: './index.css',
	};
	static state = {
		items: [],
		dividers: true,
		equal: true,
		size: 'md',
		interactive: false,
		// panel | rule | open | tiles
		variant: 'panel',
		// rule only. closed rules the start and the end too; open leaves them open.
		ends: 'closed',
		// Every cell's structure: inline | split | stacked.
		layout: 'inline',
		// Every cell's icon: tile | circle | none.
		iconFrame: 'tile',
		// start | center. center centres stacked cells.
		align: 'start',
		// A press keeps its cell picked, and selectedId names that cell's item id.
		selectable: false,
		selectedId: '',
	};
	// The selection's glide pill. Not reactive: it moves by its own custom properties.
	pillGlide = new GlidePill();
	/**
	 * A strip submits only while a press keeps its cell.
	 * @returns {boolean} Whether this strip publishes.
	 */
	isFormControl() {
		return this.state.selectable === true && super.isFormControl();
	}
	/**
	 * The picked item's value, else its id, else nothing.
	 * @returns {string|number} The submitted value.
	 */
	readValue() {
		const item = this.pickedItem();
		if (!item) {
			return '';
		}
		if (hasToken(item.value)) {
			return item.value;
		}
		if (hasToken(item.id)) {
			return item.id;
		}
		return '';
	}
	/**
	 * Pick the cell whose value or id equals next. No match clears the pick.
	 * Nothing is emitted.
	 * @param {*} next - The submitted value or the cell id.
	 * @returns {void}
	 */
	writeValue(next) {
		this.state.selectedId = itemIdFor(this.state.items, next);
	}
	/**
	 * Reset keeps the picked cell's id, so a selectedId set before the items arrive is still the default.
	 * @returns {string} The picked id, or ''.
	 */
	formState() {
		return this.state.selectedId;
	}
	/**
	 * Put back a snapshot id, a platform restore, or a default value. A value or id that names
	 * an item picks that item; before the items arrive an id string is kept as it is. No events.
	 * @param {*} state - The id or value.
	 * @returns {void}
	 */
	restoreFormState(state) {
		const matched = itemIdFor(this.state.items, state);
		if (matched !== '') {
			this.state.selectedId = matched;
			return;
		}
		this.state.selectedId = isString(state) ? state : '';
	}
	/**
	 * The picked cell's button, or the first cell's when none is picked.
	 * @returns {HTMLButtonElement|null} The button, or null before the cells draw.
	 */
	validityAnchor() {
		const cells = this.findComponents('ui-segment-item');
		const count = cells.length;
		if (count === 0) {
			return null;
		}
		const selectedId = this.state.selectedId;
		if (selectedId !== '') {
			for (let index = 0; index < count; index += 1) {
				const cell = cells[index];
				if (cell.state?.id === selectedId) {
					return cell.refs?.button ?? cells[0].refs?.button ?? null;
				}
			}
		}
		return cells[0].refs?.button ?? null;
	}
	/**
	 * The cell named by selectedId.
	 * @returns {object|null} The item, or null when none is picked.
	 */
	pickedItem() {
		const selectedId = this.state.selectedId;
		if (selectedId === '') {
			return null;
		}
		const items = this.state.items;
		if (isArray(items) !== true) {
			return null;
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			if (item?.id === selectedId) {
				return item;
			}
		}
		return null;
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'items',
			'interactive',
			'layout',
			'iconFrame',
			'align',
			'selectable',
			'selectedId',
		], this.reapplyRows);
		this.observe([
			'disabled',
			'formDisabled',
		], this.reapplyRows);
		this.observe([
			'variant',
			'ends',
			'size',
			'equal',
		], this.placePill);
		this.observe([
			'items',
			'selectedId',
			'selectable',
		], this.syncFormControl);
	}
	onMount() {
		this.placePill();
	}
	onDisconnect() {
		super.onDisconnect();
		this.pillGlide.hide();
	}
	reapplyRows() {
		this.list('items')?.reapplyRowState();
		this.placePill();
	}
	/*
	 * Strip settings are paint on every kept row: the structure, the icon, the
	 * press and the pick. muted stays the caller's keep-test and is not paint.
	 */
	rowState(item) {
		const selectable = this.state.selectable === true;
		const selectedId = this.state.selectedId;
		return {
			interactive: this.state.interactive === true || selectable,
			layout: this.state.layout,
			iconFrame: this.state.iconFrame,
			align: this.state.align,
			selectable,
			selected: selectable && selectedId !== '' && item?.id === selectedId,
			disabled: this.controlDisabled(),
		};
	}
	/*
	 * The pill takes the picked item's tone, so a pick on a success cell glides
	 * in green.
	 */
	pillTone() {
		const items = this.state.items;
		const itemCount = items?.length ?? 0;
		for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
			if (items[itemIndex]?.id === this.state.selectedId) {
				return items[itemIndex].tone || 'accent';
			}
		}
		return 'accent';
	}
	/**
	 * Glide the pill onto the picked cell once the rows have taken their new
	 * flags. No pick, or a pick no cell shows, hides it. A resize of the strip
	 * (narrow enough to stack its cells) lands it on its cell again.
	 * @returns {Promise<void>} Settles after the frame.
	 */
	async placePill() {
		await this.nextFrame();
		if (this.state.selectable !== true || this.state.selectedId === '') {
			this.pillGlide.hide();
			return;
		}
		const cell = this.findComponent('ui-segment-item', isSelectedCell);
		if (!cell) {
			this.pillGlide.hide();
			return;
		}
		this.pillGlide.light(this.refs.pill, cell, [this.refs.strip]);
	}
	handleSelect(domEvent) {
		if (this.controlDisabled() === true) {
			return;
		}
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		if (this.state.selectable === true) {
			this.state.selectedId = data.id;
		}
		this.emit('segment-strip:select', {
			id: data.id,
			value: data.value,
			label: data.label,
		});
	}
	/* The pill stays a hidden attribute (keep:motion): GlidePill holds the element, and its light reads refs.pill. */
	render() {
		this.html`
			<div
				#strip
				class="segment-strip"
				role="list"
				data-size=${this.state.size || 'md'}
				data-variant=${this.state.variant || 'panel'}
				data-ends=${this.state.ends || 'closed'}
				?data-equal=${this.state.equal !== false}
				?data-flat=${!this.state.dividers}
				?data-disabled=${this.controlDisabled}
				@segment-item:select=${this.handleSelect}>
				<span #pill class="segment-strip-pill glide-pill" data-tone=${this.pillTone} ?hidden=${!this.state.selectable} aria-hidden="true"></span>
				${this.filter('items', UISegmentItem, 'muted', {
					rowState: this.rowState,
				})}
			</div>
		`;
	}
}
customElements.define('ui-segment-strip', UISegmentStrip);
