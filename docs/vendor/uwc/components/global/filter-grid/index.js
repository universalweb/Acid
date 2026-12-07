/**
 * <i0-component name="filter-grid" tag="ui-filter-grid" version="1.1.1">
 *
 * NAME: filter-grid
 * TAG: ui-filter-grid
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-filter-grid — ui-filter-bar laid out as a grid. Every filter is a
 * cell of equal width, filled by its control, so a line of filters ends
 * on one edge. A wide filter takes its own line. The descriptors, the
 * value and the events are the bar's. It joins forms like
 * ui-filter-bar.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-filter-grid
 *   .state.minimumColumnWidth=${this.state.minimumColumnWidth}
 *   .state.columns=${this.state.columns}
 *   .state.filters=${this.state.filters}
 *   @filter-bar:change=${this.handleFilters}></ui-filter-grid>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // filter-bar:change detail.data is value, the criteria keyed by each filter.
 * static state = {
 *   minimumColumnWidth: '12rem',
 *   columns: 0,
 *   filters: [
 *     {
 *       key: 'q',
 *       type: 'search',
 *       label: 'Search',
 *       wide: true,
 *     },
 *     {
 *       key: 'status',
 *       type: 'select',
 *       label: 'Status',
 *     },
 *   ],
 * };
 * handleFilters(domEvent) {
 *   this.state.value = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * filter-bar:change { value:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-filter-bar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { isArray, isPlainObject } from 'uwc';
import { UIFilterBar } from 'uwc/filter-bar/index.js';
/*
 * ui-filter-bar laid out as a grid: every filter is a cell of equal width,
 * filled by its control, so a line of filters ends on one edge. A wide filter
 * takes its own line. The descriptors, the value and the events are the bar's.
 */
export class UIFilterGrid extends UIFilterBar {
	static url = import.meta.url;
	static styles = {
		filterGrid: './index.css',
	};
	static state = {
		/* The narrowest a column may be. Filters that do not fit go to the next line. */
		minimumColumnWidth: '12rem',
		/* 0 fits as many columns as the width holds. A number caps them. */
		columns: 0,
	};
	rowDirection() {
		return null;
	}
	rowAlign() {
		return null;
	}
	isFlow() {
		return false;
	}
	isGrid() {
		return true;
	}
	/* A cell is filled by its control. */
	rowState(item, index) {
		return {
			...super.rowState(item, index),
			fill: true,
		};
	}
	isCell(item) {
		return isPlainObject(item) && item.wide !== true;
	}
	/*
	 * The grid reads how many cells it holds, so it never makes more columns
	 * than that, and columns caps the count.
	 */
	rowStyle() {
		const series = this.state.filters;
		const cells = isArray(series) ? series.filter(this.isCell).length : 0;
		const cap = this.state.columns > 0 ? Math.min(this.state.columns, cells) : cells;
		return `--filter-bar-cells:${Math.max(1, cap)};--filter-bar-column:${this.state.minimumColumnWidth || '12rem'}`;
	}
}
customElements.define('ui-filter-grid', UIFilterGrid);
