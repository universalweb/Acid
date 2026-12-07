/**
 * <i0-component name="area-chart" tag="ui-area-chart" version="1.2.1">
 *
 * NAME: area-chart
 * TAG: ui-area-chart
 * VERSION: 1.2.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Area chart: ui-line-chart preset to filled areas on smooth curves —
 * overlaid, stacked, or 100% stacked. Every line-chart option applies.
 * Hover shows X and Y guide lines snapped to the nearest point, with
 * its tooltip; a click anywhere in the plot selects that point. The
 * guides glide from one key to the next, and the layer fades in and
 * out.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-area-chart .state.categories=${['Q1', 'Q2', 'Q3']}
 *     .state.series=${[{ label: 'Web', values: [4, 6, 5] }, { label: 'App', values: [2, 3, 5] }]}
 *     .state.stacked=${true} .state.stackMode=${'percent'}></ui-area-chart>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAreaChart } from './index.js';
 *   const host = new UIAreaChart({ series, categories, stacked: true });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * area-chart:select { id:string (seriesId:index), item:object|null (the series), label:string, value:number, seriesId:string, series:string, index:number, mark:'point', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-line-chart
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UILineChart } from 'uwc/line-chart/index.js';
/*
 * Area preset of ui-line-chart: filled bands on smooth curves by default. Every
 * line-chart option applies (stacked + stackMode percent, curve, xPlacement,
 * axes, legend, tips); the geometry is the line chart's, not a copy.
 */
export class UIAreaChart extends UILineChart {
	static url = import.meta.url;
	/* Same keys as the parent so each entry resolves from this folder. */
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartMarks: '../charts/chart-marks.css',
		chartLayerLight: '../charts/chart-layer-light.css',
		chartSelect: '../charts/chart-select.css',
		lineChart: '../line-chart/index.css',
		areaChart: './index.css',
	};
	static selectEvent = 'area-chart:select';
	static state = {
		variant: 'area',
		curve: 'smooth',
	};
	chartAriaLabel() {
		return this.state.label || 'Area chart';
	}
}
customElements.define('ui-area-chart', UIAreaChart);
