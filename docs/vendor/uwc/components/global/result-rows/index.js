/**
 * <i0-component name="result-rows" tag="ui-result-rows" version="1.0.3">
 *
 * NAME: result-rows
 * TAG: ui-result-rows
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-result-rows — Benchmark results compared one per line, each bar
 * scaled to the largest result. Each line is one ui-result-row per
 * item, like the jsperf results list. Each item is { id, label, value,
 * tone, verdict }; every bar scales to the largest value in the list.
 * Tone success (fastest) / danger (slowest) / neutral. Assign a new
 * items array to update live: rows are keyed by id and reused, so bars
 * animate and figures roll, and a row whose item did not change still
 * rescales when a new fastest arrives.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-result-rows .state.items=${[
 *     { id: 'for', label: 'for-loop', value: 9410, tone: 'success', verdict: 'fastest' },
 *     { id: 'map', label: 'map', value: 6120, verdict: '1.54× slower' },
 *     { id: 'forEach', label: 'forEach', value: 4100, tone: 'danger', verdict: '2.30× slower' },
 *   ]}></ui-result-rows>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIResultRows } from './index.js';
 *   const host = new UIResultRows({
 *     items: [
 *       { id: 'for', label: 'for-loop', value: 9410, tone: 'success', verdict: 'fastest' },
 *       { id: 'map', label: 'map', value: 6120, verdict: '1.54× slower' },
 *     ],
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-result-row
 * ui-result-card
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { isArray, WebComponent } from 'uwc';
import { UIResultRow } from 'uwc/result-row/index.js';
export class UIResultRows extends WebComponent {
	static url = import.meta.url;
	static styles = {
		resultRows: './index.css',
	};
	static state = {
		items: [],
		unit: 'ops/s',
	};
	onConnect() {
		this.observe([
			'items',
			'unit',
		], this.reapplyRows);
	}
	/*
	 * The list patches only the rows whose item changed, but a new fastest
	 * rescales every bar, and the unit belongs to the whole list.
	 */
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	/* Bars are group-relative: every row scales to the largest value. 0 when there is none. */
	barScale() {
		const items = this.state.items;
		let max = 0;
		if (isArray(items)) {
			const count = items.length;
			for (let index = 0; index < count; index += 1) {
				const value = Number(items[index]?.value);
				if (Number.isFinite(value) && value > max) {
					max = value;
				}
			}
		}
		return max;
	}
	rowState() {
		return {
			max: this.barScale(),
			unit: this.state.unit,
		};
	}
	render() {
		this.html`
			<div class="result-rows" data-direction="column" data-gap="sm">
				${this.list('items', UIResultRow, {
					rowState: this.rowState,
				})}
			</div>
		`;
	}
}
customElements.define('ui-result-rows', UIResultRows);
