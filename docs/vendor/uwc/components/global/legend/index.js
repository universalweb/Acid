/**
 * <i0-component name="legend" tag="ui-legend" version="2.0.4">
 *
 * NAME: legend
 * TAG: ui-legend
 * CATEGORY: base>charts
 * TAGS: legend, key, series, select, filter, highlight, toolbar, chart
 * VERSION: 2.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Legend: colour keys for a chart, horizontal or vertical. Interactive,
 * it is a toolbar of chips that select series: the first press picks
 * one series and steps the rest back, further presses add or remove
 * series, and a Clear button after the chips empties the selection. An
 * actions slot takes more buttons. An item marker of line draws a
 * stroke for line series.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-legend .state.items=${this.state.series}></ui-legend>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   series: [
 *     {
 *       id: 'in',
 *       label: 'In',
 *       color: 'var(--teal)',
 *     },
 *     {
 *       id: 'out',
 *       label: 'Out',
 *       color: 'var(--cyan)',
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * legend:change { id:string ('' for Clear), label:string, active:boolean (the press selected the row), selected:string[], muted:string[] (labels) }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-line-chart
 * ui-bar-chart
 * ui-combo-chart
 * ui-pie-chart
 * ui-scatter-chart
 * ui-toggle-group
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import { isSlotFilled, WebComponent } from 'uwc';
import {
	isArray,
	isObject,
} from 'uwc/core/utilities.js';
/* An item's id: item.id, else its label. */
function legendId(item) {
	return String(item?.id ?? item?.label ?? '');
}
export class UILegend extends WebComponent {
	static url = import.meta.url;
	static styles = {
		legend: './index.css',
	};
	static state = {
		items: [],
		/* Rows are buttons that select series, and the bar becomes a toolbar with a Clear button. */
		interactive: false,
		/* The selected item ids. [] = none: every row reads normally. A press writes it. */
		selected: [],
		// horizontal | vertical
		orientation: 'horizontal',
		// start | center | end
		align: 'start',
		/* The Clear button's words. */
		clearLabel: 'Clear',
		/* The toolbar's accessible name. */
		label: 'Legend',
		/* True while the actions slot holds a control. The slot writes it; not a caller flag. */
		hasActions: false,
		/* The rows drawn: each item with its id, tip and flags. The legend writes it; not a caller key. */
		rows: [],
	};
	onConnect() {
		/*
		 * Row flags (button vs span, selected, muted) are folded into fresh row
		 * objects whenever an input changes, never written onto the caller's
		 * items: two legends may share one items array, and a chart rebuilds its
		 * items on every repaint. A light row patches when its key gets a new
		 * object, so a flag change reaches the row it belongs to.
		 */
		this.observe([
			'items',
			'interactive',
			'selected',
		], this.syncRows);
		this.syncRows();
	}
	selectedIds() {
		const selected = this.state.selected;
		if (!isArray(selected)) {
			return [];
		}
		return selected.map(String);
	}
	hasSelection() {
		return this.selectedIds().length > 0;
	}
	syncRows() {
		const series = this.state.items;
		const rows = [];
		if (isArray(series)) {
			const interactive = this.state.interactive === true;
			const selection = this.selectedIds();
			const anySelected = selection.length > 0;
			const count = series.length;
			for (let index = 0; index < count; index += 1) {
				const item = series[index];
				if (!isObject(item)) {
					continue;
				}
				const id = legendId(item);
				const selected = anySelected && selection.includes(id);
				rows.push({
					...item,
					id,
					// Prefer explicit tip; fall back to label so hover always has something.
					tip: item.tip || String(item.label ?? ''),
					interactive,
					selected,
					muted: anySelected && !selected,
				});
			}
		}
		this.state.rows = rows;
	}
	/*
	 * Feature-light row: tooltip= + @click when interactive, no per-row CE.
	 * The row colour rides --legend-color, which the swatch and the selected
	 * pill both read. The detail stays a hidden attribute (keep:light): a row
	 * function takes no part, and the flag is the row's own item.
	 */
	legendItemRow(item) {
		if (item?.interactive === true) {
			return this.partial`
				<button type="button" class="legend-item"
					aria-pressed=${item?.selected === true ? 'true' : 'false'}
					?data-muted=${item?.muted === true}
					style=${`--legend-color:${item?.color || 'currentColor'}`}
					tooltip=${item?.tip || ''}
					@click=${this.handleItemClick}>
					<span class="legend-swatch" data-marker=${item?.marker || 'swatch'}></span>
					<span class="legend-label">${item?.label || ''}</span>
					<span class="legend-detail" ?hidden=${!item?.detail}>${item?.detail || ''}</span>
				</button>`;
		}
		return this.partial`
			<span class="legend-item" role="listitem" ?data-muted=${item?.muted === true}
				style=${`--legend-color:${item?.color || 'currentColor'}`}
				tooltip=${item?.tip || ''}>
				<span class="legend-swatch" data-marker=${item?.marker || 'swatch'}></span>
				<span class="legend-label">${item?.label || ''}</span>
				<span class="legend-detail" ?hidden=${!item?.detail}>${item?.detail || ''}</span>
			</span>`;
	}
	/* A press adds the row to the selection, or takes it out when it is already in. */
	handleItemClick(domEvent, item) {
		if (item?.interactive !== true) {
			return;
		}
		const id = String(item.id);
		const selection = this.selectedIds();
		const position = selection.indexOf(id);
		if (position === -1) {
			selection.push(id);
		} else {
			selection.splice(position, 1);
		}
		this.state.selected = selection;
		this.emitChange(selection, id, String(item.label ?? ''), position === -1);
	}
	handleClear() {
		if (!this.hasSelection()) {
			return;
		}
		this.state.selected = [];
		this.emitChange([], '', '', false);
	}
	/* muted is the labels that step back: every row outside a non-empty selection. */
	emitChange(selection, id, label, active) {
		const muted = [];
		const series = this.state.items;
		if (selection.length > 0 && isArray(series)) {
			const count = series.length;
			for (let index = 0; index < count; index += 1) {
				const entry = series[index];
				if (isObject(entry) && !selection.includes(legendId(entry))) {
					muted.push(String(entry.label ?? ''));
				}
			}
		}
		this.emit('legend:change', {
			id,
			label,
			active,
			selected: [...selection],
			muted,
		});
	}
	handleActionsSlot(domEvent, slot) {
		const filled = isSlotFilled(slot);
		if (this.state.hasActions !== filled) {
			this.state.hasActions = filled;
		}
	}
	legendOrientation() {
		return this.state.orientation === 'vertical' ? 'vertical' : 'horizontal';
	}
	legendAlign() {
		const align = String(this.state.align || 'start');
		if (align === 'center' || align === 'end') {
			return align;
		}
		return 'start';
	}
	legendDirection() {
		return this.state.orientation === 'vertical' ? 'column' : 'row';
	}
	legendJustify() {
		return this.legendAlign();
	}
	legendCrossAlign() {
		if (this.state.orientation === 'vertical') {
			const align = this.legendAlign();
			if (align === 'center' || align === 'end') {
				return align;
			}
			return 'stretch';
		}
		return 'center';
	}
	legendWrap() {
		return this.state.orientation !== 'vertical';
	}
	isInteractive() {
		return this.state.interactive === true;
	}
	/* Interactive rows are toggle buttons in a toolbar; a static key is a list. */
	barRole() {
		return this.isInteractive() ? 'toolbar' : '';
	}
	barLabel() {
		return this.isInteractive() ? String(this.state.label || 'Legend') : '';
	}
	listRole() {
		return this.isInteractive() ? 'group' : 'list';
	}
	/* A row bar keeps the rows and the actions on one centre line; a column bar stretches both. */
	barAlign() {
		return this.state.orientation === 'vertical' ? 'stretch' : 'center';
	}
	/* The actions box stays a hidden attribute (keep:slot): it holds the actions slot whose slotchange writes hasActions, the flag this condition reads. */
	hideActions() {
		return !this.isInteractive() && this.state.hasActions !== true;
	}
	/* The Clear button keeps its room while nothing is selected, so the rows never shift when it shows. */
	hideClear() {
		return !this.isInteractive();
	}
	render() {
		this.html`
			<div class="legend-bar" role=${this.barRole} aria-label=${this.barLabel}
				data-orientation=${this.legendOrientation}
				data-direction=${this.legendDirection}
				data-align=${this.barAlign}
				data-gap="sm">
				<div class="legend" role=${this.listRole} data-flex="1"
					?data-interactive=${this.isInteractive}
					data-orientation=${this.legendOrientation}
					data-direction=${this.legendDirection}
					data-justify=${this.legendJustify}
					data-align=${this.legendCrossAlign}
					?data-wrap=${this.legendWrap}>
					${this.list('rows', this.legendItemRow)}
				</div>
				<div class="legend-actions" data-direction="row" data-wrap data-align="center" data-gap="xs" ?hidden=${this.hideActions}>
					${this.clearPart}
					<slot name="actions" @slotchange=${this.handleActionsSlot}></slot>
				</div>
			</div>
		`;
	}
	// The Clear button is in the DOM only in the interactive legend; its slide-in stays on the button, which keeps its place there.
	clearPart() {
		if (this.hideClear()) {
			return '';
		}
		return this.htmlElement`
			<ui-button class="legend-clear" ?data-shown=${this.hasSelection}
				.state.text=${this.state.clearLabel}
				.state.leadicon=${'x'}
				.state.variant=${'ghost'}
				.state.tone=${'muted'}
				.state.size=${'xs'}
				@button:click=${this.handleClear}></ui-button>
		`;
	}
}
customElements.define('ui-legend', UILegend);
