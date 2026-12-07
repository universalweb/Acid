/**
 * <i0-component name="spark-track" tag="ui-spark-track" version="1.1.3">
 *
 * NAME: spark-track
 * TAG: ui-spark-track
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-spark-track — A heat strip with one cell per timing sample,
 * coloured from slowest to fastest. It mirrors jsperf's
 * `.tp-spark-track`. Each cell is one timing sample in run order;
 * colour mixes danger→success by rank in the series. Not a polyline
 * (ui-sparkline) and not a tab strip (ui-tracker).
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-spark-track .state.label=${'Runs'} .state.scaleLabel=${'ms'}
 *     .state.values=${[12.4, 11.8, 13.1, 12.0, 11.6]}></ui-spark-track>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UISparkTrack } from './index.js';
 *   const host = new UISparkTrack({ label: 'Runs', values: [12.4, 11.8, 13.1] });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * spark-track:select { id:string (the sample's index), item:* (the caller's value), label:string (index + 1), value:number|null, index:number, mark:'cell', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	componentPartial,
	composeAria,
	isArray,
} from 'uwc';
import { UICrosshairChart } from 'uwc/charts/chartCrosshairBase.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
export class UISparkTrack extends UICrosshairChart {
	static url = import.meta.url;
	static styles = {
		chartSelect: '../charts/chart-select.css',
		sparkTrack: './index.css',
	};
	static selectEvent = 'spark-track:select';
	/* The samples are one run: Left and Right step through them, and each reads its place. */
	static keyWalk = 'series';
	static readPlace = true;
	static state = {
		aria: {},
		values: [],
		label: '',
		scaleLabel: '',
		/* The selected cell's key (`c<index>`), '' = none. */
		selectedId: '',
		/* One row per sample, rebuilt when the values or the selection change. */
		cells: [],
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'values',
			'selectedId',
			'cursorKey',
		], this.syncCells);
		this.syncCells();
	}
	get valueMin() {
		const values = this.state.values;
		if (!isArray(values) || values.length === 0) {
			return 0;
		}
		let min = Infinity;
		const count = values.length;
		for (let index = 0; index < count; index += 1) {
			const value = Number(values[index]);
			if (Number.isFinite(value) && value < min) {
				min = value;
			}
		}
		return Number.isFinite(min) ? min : 0;
	}
	get valueMax() {
		const values = this.state.values;
		if (!isArray(values) || values.length === 0) {
			return 1;
		}
		let max = -Infinity;
		const count = values.length;
		for (let index = 0; index < count; index += 1) {
			const value = Number(values[index]);
			if (Number.isFinite(value) && value > max) {
				max = value;
			}
		}
		return Number.isFinite(max) ? max : 1;
	}
	/* A cell's colour is its rank between the series min and max, found once per change. */
	syncCells() {
		const values = isArray(this.state.values) ? this.state.values : [];
		const min = this.valueMin;
		const span = (this.valueMax - min) || 1;
		const selectedId = this.state.selectedId;
		const cells = [];
		const count = values.length;
		for (let index = 0; index < count; index += 1) {
			const value = Number(values[index]);
			const finite = Number.isFinite(value);
			const id = `c${index}`;
			cells.push({
				id,
				key: id,
				index,
				value: finite ? value : null,
				fast: finite ? Math.round(Math.max(0, Math.min(1, (value - min) / span)) * 100) : 0,
				summary: finite ? `${value}` : '',
				tip: finite ? `${value}` : '',
				selected: id === selectedId,
				cursor: this.markCursor(id),
			});
		}
		this.state.cells = cells;
	}
	/*
	 * componentPartial, NOT componentHTML: the cell carries `tooltip=`, which is a
	 * BEHAVIOR. componentHTML rejects behaviors outright (assertLightTemplate), so
	 * the row factory threw on every cell, the list never materialised, and the
	 * component painted an empty shadow root. componentPartial is the light-row
	 * factory that permits behaviors — and `tooltip=` is the only one it allows,
	 * which is exactly what this needs.
	 */
	cellRow(cell) {
		return componentPartial`<span class="spark-track-cell" style=${`--spark-track-fast:${cell.fast}%`}
			data-mark="cell" ?data-selected=${cell.selected} ?data-cursor=${cell.cursor} @click=${this.handleCellClick}
			tooltip=${cell.tip}></span>`;
	}
	/* The samples in run order, keyed by their place. */
	markRows() {
		return this.state.cells;
	}
	selectMark(domEvent, row) {
		this.handleCellClick(domEvent, row);
	}
	/* A bare number has no id, so the sample is named by its position, as a chart names a number row. */
	handleCellClick(domEvent, cell) {
		toggleChartSelection(this, cell.id, {
			id: String(cell.index),
			item: this.state.values[cell.index],
			label: String(cell.index + 1),
			value: cell.value,
			index: cell.index,
			mark: 'cell',
		});
	}
	/**
	 * The track name is the painted caption, or sample track.
	 * @returns {object} Normalized aria suffix map.
	 */
	trackAria() {
		return composeAria({
			label: this.state.label || 'sample track',
		}, this.state.aria, null);
	}
	hideLabel() {
		return !this.state.label;
	}
	hideScale() {
		return !this.state.scaleLabel;
	}
	labelPart() {
		if (this.hideLabel()) {
			return '';
		}
		return this.htmlElement`<span class="spark-track-label">${this.state.label}</span>`;
	}
	scalePart() {
		if (this.hideScale()) {
			return '';
		}
		return this.htmlElement`<span class="spark-track-scale">${this.state.scaleLabel}</span>`;
	}
	render() {
		this.html`
			<div class="spark-track chart-select-scope" data-direction="row" data-align="center" data-gap="md" role=${this.plotRole} tabindex=${this.plotTabIndex}
				aria-roledescription=${this.plotRoleDescription} aria-describedby=${this.plotKeyHint} aria=${this.trackAria}
				@keydown=${this.handlePlotKeydown} @focusout=${this.handlePlotFocusOut}>
				${this.labelPart}
				<span class="spark-track-track" data-direction="row">${this.list('cells', this.cellRow)}</span>
				${this.scalePart}
				${this.renderKeyStatus()}
			</div>
		`;
	}
}
customElements.define('ui-spark-track', UISparkTrack);
