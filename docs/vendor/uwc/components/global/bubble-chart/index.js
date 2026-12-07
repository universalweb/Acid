/**
 * <i0-component name="bubble-chart" tag="ui-bubble-chart" version="1.2.1">
 *
 * NAME: bubble-chart
 * TAG: ui-bubble-chart
 * VERSION: 1.2.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A bubble chart: points on two measures, with a third measure in each
 * bubble's size. It builds on ui-scatter-chart points: bubble area
 * follows size (square-root radius), with see-through fills and labels
 * inside bubbles that fit them. Hover shows X and Y guide lines snapped
 * to the nearest point, with its tooltip; a click anywhere in the plot
 * selects that point. The guides glide from one key to the next, and
 * the layer fades in and out.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-bubble-chart .state.series=${[
 *     { label: 'Asia', points: [{ label: 'India', x: 2.5, y: 70, size: 1430 }, { label: 'Japan', x: 34, y: 84, size: 124 }] },
 *   ]} .state.sizeLabel=${'population (M)'}></ui-bubble-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIBubbleChart } from './index.js';
 *   const host = new UIBubbleChart({ series, sizeLabel: 'population (M)' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * bubble-chart:select { id:string (the point's id, else seriesId:index), item:object, seriesId:string, series:string, label:string, x:number, y:number, size:number|null, index:number, mark:'point', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-scatter-chart
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIScatterChart } from 'uwc/scatter-chart/index.js';
/*
 * A scatter chart whose points carry a third measure in `size`. The scatter
 * already maps size to area; this preset gives bubbles their room, labels and
 * see-through fills.
 */
export class UIBubbleChart extends UIScatterChart {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartMarks: '../charts/chart-marks.css',
		chartSelect: '../charts/chart-select.css',
		scatterChart: '../scatter-chart/index.css',
		bubbleChart: './index.css',
	};
	static selectEvent = 'bubble-chart:select';
	static state = {
		minBubbleRadius: 5,
		maxBubbleRadius: 28,
		showLabels: true,
	};
	chartAriaLabel() {
		return this.state.label || 'Bubble chart';
	}
}
customElements.define('ui-bubble-chart', UIBubbleChart);
